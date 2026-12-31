import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspaces/server";
import {
  AuthorizationError,
  assertPermission,
} from "@/lib/auth/rbac";
import { createBotSchema, generateSlug } from "@/lib/validations/bot";

export async function GET() {
  try {
    const context = await getActiveWorkspaceContext();
    if (!context) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    assertPermission(context.role, "bots:read");

    const admin = createAdminClient();
    const { data, error } = await admin
      .from("bots")
      .select("*")
      .eq("workspace_id", context.activeWorkspace.id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ bots: data ?? [] });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    const message = err instanceof Error ? err.message : "Failed to load bots";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const context = await getActiveWorkspaceContext();
    if (!context) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    assertPermission(context.role, "bots:create");

    const body = await request.json();
    const parsed = createBotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid bot payload",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const baseSlug = parsed.data.slug
      ? parsed.data.slug
      : generateSlug(parsed.data.name, "bot");

    // Guarantee global slug uniqueness
    let candidateSlug = baseSlug;
    const { data: existingSlug } = await admin
      .from("bots")
      .select("id")
      .eq("slug", candidateSlug)
      .maybeSingle();

    if (existingSlug) {
      const randomSuffix = Math.random().toString(36).slice(2, 6);
      candidateSlug = `${baseSlug}-${randomSuffix}`;
    }

    const { data: created, error } = await admin
      .from("bots")
      .insert({
        workspace_id: context.activeWorkspace.id,
        name: parsed.data.name,
        slug: candidateSlug,
        website_url: parsed.data.website_url,
        brand_color: parsed.data.brand_color,
        welcome_message: parsed.data.welcome_message,
        system_prompt: parsed.data.system_prompt,
        lead_capture_enabled: parsed.data.lead_capture_enabled,
        booking_enabled: parsed.data.booking_enabled,
        handoff_enabled: parsed.data.handoff_enabled,
        widget_position: parsed.data.widget_position,
        status: parsed.data.status,
      })
      .select("*")
      .single();

    if (error || !created) {
      return NextResponse.json(
        { error: error?.message ?? "Failed to create bot" },
        { status: 500 }
      );
    }

    return NextResponse.json({ bot: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    const message = err instanceof Error ? err.message : "Failed to create bot";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
