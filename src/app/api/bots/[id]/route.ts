import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspaces/server";
import {
  AuthorizationError,
  assertPermission,
} from "@/lib/auth/rbac";
import { updateBotSchema } from "@/lib/validations/bot";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const context = await getActiveWorkspaceContext();
    if (!context) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    assertPermission(context.role, "bots:read");

    const admin = createAdminClient();
    const { data: bot, error } = await admin
      .from("bots")
      .select("*")
      .eq("id", id)
      .eq("workspace_id", context.activeWorkspace.id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!bot) {
      return NextResponse.json({ error: "Bot not found" }, { status: 404 });
    }

    return NextResponse.json({ bot });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    const message = err instanceof Error ? err.message : "Failed to fetch bot";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const context = await getActiveWorkspaceContext();
    if (!context) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    assertPermission(context.role, "bots:update");

    const body = await request.json();
    const parsed = updateBotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid bot update payload",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    if (parsed.data.slug) {
      const { data: conflicting } = await admin
        .from("bots")
        .select("id")
        .eq("slug", parsed.data.slug)
        .neq("id", id)
        .maybeSingle();

      if (conflicting) {
        return NextResponse.json(
          { error: "That bot slug is already in use. Choose another slug." },
          { status: 409 }
        );
      }
    }

    const { data: updated, error } = await admin
      .from("bots")
      .update(parsed.data)
      .eq("id", id)
      .eq("workspace_id", context.activeWorkspace.id)
      .select("*")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!updated) {
      return NextResponse.json({ error: "Bot not found" }, { status: 404 });
    }

    return NextResponse.json({ bot: updated });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    const message = err instanceof Error ? err.message : "Failed to update bot";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const context = await getActiveWorkspaceContext();
    if (!context) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    assertPermission(context.role, "bots:delete");

    const admin = createAdminClient();
    const { data: deleted, error } = await admin
      .from("bots")
      .delete()
      .eq("id", id)
      .eq("workspace_id", context.activeWorkspace.id)
      .select("id")
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!deleted) {
      return NextResponse.json({ error: "Bot not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (err) {
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    const message = err instanceof Error ? err.message : "Failed to delete bot";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
