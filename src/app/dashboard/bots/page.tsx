import React from "react";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspaces/server";
import { canManageBots } from "@/lib/auth/rbac";
import { BotsListClient } from "@/components/dashboard/bots-list-client";
import type { Bot } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function BotsPage() {
  const context = await getActiveWorkspaceContext();
  if (!context) {
    redirect("/login");
  }

  const admin = createAdminClient();
  const { data: bots } = await admin
    .from("bots")
    .select("*")
    .eq("workspace_id", context.activeWorkspace.id)
    .order("created_at", { ascending: false });

  return (
    <BotsListClient
      initialBots={(bots ?? []) as Bot[]}
      canManage={canManageBots(context.role)}
    />
  );
}
