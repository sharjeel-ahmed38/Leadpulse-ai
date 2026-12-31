import "server-only";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { generateSlug } from "@/lib/validations/bot";
import type { WorkspaceRole } from "@/lib/auth/rbac";
import type {
  Bot,
  Booking,
  Conversation,
  Lead,
  Workspace,
  WorkspaceMembership,
} from "@/types/database";

export const ACTIVE_WORKSPACE_COOKIE = "lp_active_workspace";

export interface AuthenticatedUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}

export interface ActiveWorkspaceContext {
  user: AuthenticatedUser;
  workspaces: Array<Workspace & { role: WorkspaceRole }>;
  activeWorkspace: Workspace;
  role: WorkspaceRole;
}

/**
 * Ensures an authenticated user belongs to at least one workspace.
 * If the user has no memberships yet, provisions a default workspace and owner role.
 */
export async function ensureUserWorkspace(
  user: AuthenticatedUser,
  preferredWorkspaceName?: string
): Promise<WorkspaceMembership[]> {
  const admin = createAdminClient();

  const { data: existingMemberships, error: membershipError } = await admin
    .from("workspace_members")
    .select("id, workspace_id, user_id, role, created_at, workspace:workspaces(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (membershipError) {
    throw new Error(`Failed to load workspace memberships: ${membershipError.message}`);
  }

  if (existingMemberships && existingMemberships.length > 0) {
    return existingMemberships as unknown as WorkspaceMembership[];
  }

  const metadataName =
    typeof user.user_metadata?.workspace_name === "string"
      ? user.user_metadata.workspace_name
      : undefined;
  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : user.email?.split("@")[0] ?? "My";

  const workspaceName =
    preferredWorkspaceName?.trim() ||
    metadataName?.trim() ||
    `${fullName}'s Workspace`;

  const baseSlug = generateSlug(workspaceName, "workspace");
  const uniqueSuffix = user.id.replace(/-/g, "").slice(0, 6);
  const slug = `${baseSlug}-${uniqueSuffix}`;

  const { data: createdWorkspace, error: workspaceError } = await admin
    .from("workspaces")
    .insert({
      name: workspaceName,
      slug,
      plan: "starter",
      created_by: user.id,
    })
    .select("*")
    .single();

  if (workspaceError || !createdWorkspace) {
    throw new Error(
      `Failed to provision workspace: ${workspaceError?.message ?? "Unknown error"}`
    );
  }

  const { data: createdMembership, error: insertMemberError } = await admin
    .from("workspace_members")
    .insert({
      workspace_id: createdWorkspace.id,
      user_id: user.id,
      role: "owner",
    })
    .select("id, workspace_id, user_id, role, created_at")
    .single();

  if (insertMemberError || !createdMembership) {
    throw new Error(
      `Failed to assign owner membership: ${insertMemberError?.message ?? "Unknown error"}`
    );
  }

  return [
    {
      ...createdMembership,
      role: createdMembership.role as WorkspaceRole,
      workspace: createdWorkspace as Workspace,
    },
  ];
}

/**
 * Resolves the current authenticated user, their workspaces, active workspace, and role.
 */
export async function getActiveWorkspaceContext(): Promise<ActiveWorkspaceContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const memberships = await ensureUserWorkspace(user);
  const workspaces = memberships
    .filter((m) => Boolean(m.workspace))
    .map((m) => ({
      ...(m.workspace as Workspace),
      role: m.role,
    }));

  if (workspaces.length === 0) {
    return null;
  }

  const cookieStore = await cookies();
  const preferredWorkspaceId = cookieStore.get(ACTIVE_WORKSPACE_COOKIE)?.value;

  const activeEntry =
    workspaces.find((w) => w.id === preferredWorkspaceId) ?? workspaces[0];

  return {
    user,
    workspaces,
    activeWorkspace: activeEntry,
    role: activeEntry.role,
  };
}

export interface DashboardOverviewData {
  stats: {
    activeBots: number;
    totalBots: number;
    conversations: number;
    qualifiedLeads: number;
    bookedMeetings: number;
  };
  bots: Bot[];
  recentLeads: Lead[];
  recentBookings: Booking[];
  recentConversations: Conversation[];
}

export async function getWorkspaceOverviewData(
  workspaceId: string
): Promise<DashboardOverviewData> {
  const admin = createAdminClient();

  const [botsRes, conversationsRes, leadsRes, bookingsRes] = await Promise.all([
    admin
      .from("bots")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false }),
    admin
      .from("conversations")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("last_message_at", { ascending: false })
      .limit(10),
    admin
      .from("leads")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false })
      .limit(10),
    admin
      .from("bookings")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("scheduled_start", { ascending: true })
      .limit(10),
  ]);

  const bots = (botsRes.data ?? []) as Bot[];
  const recentConversations = (conversationsRes.data ?? []) as Conversation[];
  const recentLeads = (leadsRes.data ?? []) as Lead[];
  const recentBookings = (bookingsRes.data ?? []) as Booking[];

  const [convCountRes, qualLeadCountRes, bookingCountRes] = await Promise.all([
    admin
      .from("conversations")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", workspaceId),
    admin
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", workspaceId)
      .gte("score", 60),
    admin
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", workspaceId)
      .in("status", ["confirmed", "completed"]),
  ]);

  return {
    stats: {
      activeBots: bots.filter((b) => b.status === "active").length,
      totalBots: bots.length,
      conversations: convCountRes.count ?? recentConversations.length,
      qualifiedLeads: qualLeadCountRes.count ?? recentLeads.length,
      bookedMeetings: bookingCountRes.count ?? recentBookings.length,
    },
    bots,
    recentLeads,
    recentBookings,
    recentConversations,
  };
}
