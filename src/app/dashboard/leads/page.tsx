import React from "react";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspaces/server";
import { ModulePlaceholder } from "@/components/dashboard/module-placeholder";
import type { Lead } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function LeadsPage() {
  const context = await getActiveWorkspaceContext();
  if (!context) redirect("/login");

  const admin = createAdminClient();
  const { data } = await admin
    .from("leads")
    .select("*")
    .eq("workspace_id", context.activeWorkspace.id)
    .order("score", { ascending: false })
    .limit(20);

  const leads = (data ?? []) as Lead[];

  return (
    <ModulePlaceholder
      title="Leads CRM"
      phaseLabel="Phase 3 Ready"
      description="Inspect automatically captured leads, qualification scores, intent summaries, and pipeline stages."
      connections={[
        {
          title: "leads table",
          detail:
            "Stores contact fields, detected intent, 0–100 qualification score, and stage (new, qualified, contacted, booked, won, lost).",
        },
        {
          title: "Bot Studio Capture Toggle",
          detail:
            "Controlled per bot via lead_capture_enabled in Bot Studio Behavior settings.",
        },
        {
          title: "Webhook Dispatch",
          detail:
            "Emits lead.qualified events whenever a lead crosses the qualification threshold.",
        },
      ]}
    >
      <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]">
        <div className="border-b border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2.5 text-xs font-medium text-[#71717A] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
          Captured Leads ({leads.length})
        </div>
        {leads.length === 0 ? (
          <p className="p-6 text-xs text-[#71717A] dark:text-[#A1A1AA]">
            No leads captured yet in this workspace.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E4E4E7] text-[#71717A] dark:border-[#27272A] dark:text-[#A1A1AA]">
                  <th className="px-4 py-2.5 font-medium">Lead</th>
                  <th className="px-4 py-2.5 font-medium">Intent</th>
                  <th className="px-4 py-2.5 font-medium">Stage</th>
                  <th className="px-4 py-2.5 text-right font-medium">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#09090B] dark:text-[#FAFAFA]">
                        {lead.name ?? "Unnamed visitor"}
                      </p>
                      <p className="font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                        {lead.email ?? "No email"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[#71717A] dark:text-[#A1A1AA]">
                      {lead.intent ?? "General inquiry"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] dark:border-[#27272A] dark:bg-[#09090B]">
                        {lead.stage}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums text-[#059669]">
                      {lead.score}/100
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ModulePlaceholder>
  );
}
