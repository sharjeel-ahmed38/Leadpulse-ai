import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureUserWorkspace } from "@/lib/workspaces/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let workspaceName: string | undefined;
    try {
      const body = await request.json();
      if (body && typeof body.workspaceName === "string") {
        workspaceName = body.workspaceName;
      }
    } catch {
      // Optional body
    }

    const memberships = await ensureUserWorkspace(user, workspaceName);
    const primary = memberships[0];

    return NextResponse.json({
      ok: true,
      workspace: primary?.workspace ?? null,
      role: primary?.role ?? "owner",
      memberships,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to bootstrap workspace";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
