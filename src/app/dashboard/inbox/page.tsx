import React from "react";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspaces/server";
import { ModulePlaceholder } from "@/components/dashboard/module-placeholder";
import type { Conversation } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function InboxPage() {
  const context = await getActiveWorkspaceContext();
  if (!context) redirect("/login");

  const admin = createAdminClient();
  const { data } = await admin
    .from("conversations")
    .select("*")
    .eq("workspace_id", context.activeWorkspace.id)
    .order("last_message_at", { ascending: false })
    .limit(10);

  const conversations = (data ?? []) as Conversation[];

  return (
    <ModulePlaceholder
      title="Live Inbox"
      phaseLabel="Phase 3 Ready"
      description="Monitor active visitor conversations, inspect cited bot responses, and take over threads in real time."
      connections={[
        {
          title: "conversations & messages",
          detail:
            "Tracks visitor_id, conversation state (bot, human_requested, human_active, resolved), and JSONB citations.",
        },
        {
          title: "Agent Takeover Control",
          detail:
            "Owners and Agents can pause AI replies and respond directly from this console while Viewers remain read-only.",
        },
        {
          title: "Public Widget Stream",
          detail:
            "Connects to the embeddable widget runtime configured in Bot Studio (/dashboard/bots).",
        },
      ]}
    >
      <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]">
        <div className="border-b border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2.5 text-xs font-medium text-[#71717A] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
          Workspace Threads ({conversations.length})
        </div>
        {conversations.length === 0 ? (
          <p className="p-6 text-xs text-[#71717A] dark:text-[#A1A1AA]">
            No conversations yet in this workspace.
          </p>
        ) : (
          <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-medium text-[#09090B] dark:text-[#FAFAFA]">
                    {conv.visitor_name ?? conv.visitor_id}
                  </p>
                  <p className="font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                    {conv.visitor_email ?? "Unidentified visitor"}
                  </p>
                </div>
                <span className="rounded-full border border-[#059669]/25 bg-[#059669]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#059669]">
                  {conv.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ModulePlaceholder>
  );
}
