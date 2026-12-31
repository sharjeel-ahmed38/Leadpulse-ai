import React from "react";
import { redirect } from "next/navigation";
import {
  getActiveWorkspaceContext,
  getWorkspaceOverviewData,
} from "@/lib/workspaces/server";
import { ModulePlaceholder } from "@/components/dashboard/module-placeholder";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const context = await getActiveWorkspaceContext();
  if (!context) redirect("/login");

  const overview = await getWorkspaceOverviewData(context.activeWorkspace.id);
  const conversionRate =
    overview.stats.conversations > 0
      ? Math.round(
          (overview.stats.qualifiedLeads / overview.stats.conversations) * 100
        )
      : 0;

  return (
    <ModulePlaceholder
      title="Analytics"
      phaseLabel="Phase 4 Ready"
      description="Track containment rate, citation grounding coverage, lead conversion, and meeting attribution across bots."
      connections={[
        {
          title: "Funnel Attribution",
          detail:
            "Aggregates visitor sessions -> qualified leads -> confirmed bookings per bot slug.",
        },
        {
          title: "Knowledge Coverage",
          detail:
            "Measures similarity scores from match_document_chunks to flag unanswered visitor questions.",
        },
        {
          title: "Team SLA Metrics",
          detail:
            "Tracks median response time for human_requested handoff escalations.",
        },
      ]}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#111113]">
          <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
            Lead Qualification Rate
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#059669]">
            {conversionRate}%
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#111113]">
          <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
            Tracked Conversations
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#09090B] dark:text-[#FAFAFA]">
            {overview.stats.conversations}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#111113]">
          <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
            Confirmed Meetings
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#09090B] dark:text-[#FAFAFA]">
            {overview.stats.bookedMeetings}
          </p>
        </div>
      </div>
    </ModulePlaceholder>
  );
}
