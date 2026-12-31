import React from "react";
import { redirect } from "next/navigation";
import { getActiveWorkspaceContext } from "@/lib/workspaces/server";
import { ModulePlaceholder } from "@/components/dashboard/module-placeholder";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const context = await getActiveWorkspaceContext();
  if (!context) redirect("/login");

  return (
    <ModulePlaceholder
      title="Webhooks & Settings"
      phaseLabel="Phase 4 Ready"
      description="Manage tenant identity, workspace role assignments, and signed outbound webhook endpoints."
      connections={[
        {
          title: "webhooks & webhook_deliveries",
          detail:
            "Owner-restricted endpoints supporting HMAC signing secrets, event filters, and delivery retry audit logs.",
        },
        {
          title: "workspace_members RBAC",
          detail:
            "Enforces Owner, Agent, and Viewer permissions across both Postgres RLS policies and Next.js API routes.",
        },
        {
          title: "Plan & Quotas",
          detail:
            "Tracks Starter, Pro, and Agency workspace tiers and active bot limits.",
        },
      ]}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5 dark:border-[#27272A] dark:bg-[#111113]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
            Active Workspace
          </h2>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-[#71717A] dark:text-[#A1A1AA]">Name</dt>
              <dd className="font-medium text-[#09090B] dark:text-[#FAFAFA]">
                {context.activeWorkspace.name}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#71717A] dark:text-[#A1A1AA]">Slug</dt>
              <dd className="font-mono text-[#09090B] dark:text-[#FAFAFA]">
                {context.activeWorkspace.slug}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#71717A] dark:text-[#A1A1AA]">Plan</dt>
              <dd className="font-mono uppercase text-[#059669]">
                {context.activeWorkspace.plan}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5 dark:border-[#27272A] dark:bg-[#111113]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
            Your Access Control
          </h2>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-[#71717A] dark:text-[#A1A1AA]">Account</dt>
              <dd className="font-mono text-[#09090B] dark:text-[#FAFAFA]">
                {context.user.email}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#71717A] dark:text-[#A1A1AA]">Role</dt>
              <dd className="font-mono uppercase text-[#059669]">
                {context.role}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#71717A] dark:text-[#A1A1AA]">
                Webhook Management
              </dt>
              <dd className="text-[#09090B] dark:text-[#FAFAFA]">
                {context.role === "owner" ? "Permitted (Owner)" : "Owner only"}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </ModulePlaceholder>
  );
}
