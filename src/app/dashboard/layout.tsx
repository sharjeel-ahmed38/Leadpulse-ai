import React from "react";
import { redirect } from "next/navigation";
import { getActiveWorkspaceContext } from "@/lib/workspaces/server";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const context = await getActiveWorkspaceContext();

  if (!context) {
    redirect("/login");
  }

  const userName =
    (typeof context.user.user_metadata?.full_name === "string" &&
      context.user.user_metadata.full_name) ||
    context.user.email?.split("@")[0] ||
    "Workspace Member";

  return (
    <DashboardShell
      userEmail={context.user.email ?? ""}
      userName={userName}
      workspaces={context.workspaces}
      activeWorkspace={context.activeWorkspace}
      role={context.role}
    >
      {children}
    </DashboardShell>
  );
}
