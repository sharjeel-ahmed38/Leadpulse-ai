import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Bot,
  CalendarCheck2,
  MessageSquare,
  UserCheck,
} from "lucide-react";
import {
  getActiveWorkspaceContext,
  getWorkspaceOverviewData,
} from "@/lib/workspaces/server";
import { canManageBots } from "@/lib/auth/rbac";
import { OverviewQuickActions } from "@/components/dashboard/overview-quick-actions";

export const dynamic = "force-dynamic";

function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function DashboardOverviewPage() {
  const context = await getActiveWorkspaceContext();
  if (!context) {
    redirect("/login");
  }

  const overview = await getWorkspaceOverviewData(context.activeWorkspace.id);
  const primaryBot = overview.bots[0] ?? null;

  const kpis = [
    {
      label: "Active Bots",
      value: overview.stats.activeBots,
      sub: `${overview.stats.totalBots} configured`,
      icon: Bot,
      accent: "emerald",
    },
    {
      label: "Conversations",
      value: overview.stats.conversations,
      sub: "Total visitor threads",
      icon: MessageSquare,
      accent: "slate",
    },
    {
      label: "Qualified Leads",
      value: overview.stats.qualifiedLeads,
      sub: "Score >= 60 threshold",
      icon: UserCheck,
      accent: "emerald",
    },
    {
      label: "Booked Meetings",
      value: overview.stats.bookedMeetings,
      sub: "Confirmed calendar slots",
      icon: CalendarCheck2,
      accent: "emerald",
    },
  ];

  const activityRows = [
    ...overview.recentLeads.map((lead) => ({
      id: `lead-${lead.id}`,
      type: "Lead",
      subject: lead.name ?? lead.email ?? "Anonymous visitor",
      detail: lead.intent ?? "Inbound inquiry",
      status: lead.stage,
      metric: `Score ${lead.score}`,
      timestamp: lead.created_at,
      href: "/dashboard/leads",
    })),
    ...overview.recentBookings.map((booking) => ({
      id: `booking-${booking.id}`,
      type: "Booking",
      subject: booking.attendee_name,
      detail: booking.attendee_notes ?? booking.attendee_email,
      status: booking.status,
      metric: formatShortDate(booking.scheduled_start),
      timestamp: booking.created_at,
      href: "/dashboard/bookings",
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    .slice(0, 8);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#09090B] sm:text-2xl dark:text-[#FAFAFA]">
            Overview
          </h1>
          <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
            Real-time operational snapshot for{" "}
            <span className="font-medium text-[#09090B] dark:text-[#FAFAFA]">
              {context.activeWorkspace.name}
            </span>
            .
          </p>
        </div>

        <Link
          href="/dashboard/bots"
          className="inline-flex h-8 items-center rounded-md border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#09090B] transition-colors duration-150 hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:hover:bg-[#18181B]"
        >
          Manage Bots
        </Link>
      </div>

      {/* Compact KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-lg border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#111113]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  {kpi.label}
                </span>
                <Icon
                  className={`h-4 w-4 ${
                    kpi.accent === "emerald"
                      ? "text-[#059669]"
                      : "text-[#71717A] dark:text-[#A1A1AA]"
                  }`}
                  strokeWidth={1.5}
                />
              </div>
              <p className="mt-2.5 text-2xl font-semibold tracking-tight tabular-nums text-[#09090B] dark:text-[#FAFAFA]">
                {kpi.value}
              </p>
              <p className="mt-1 text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
          Quick Actions
        </h2>
        <OverviewQuickActions
          canCreateBot={canManageBots(context.role)}
          primaryBotId={primaryBot?.id ?? null}
          primaryBotName={primaryBot?.name ?? null}
        />
      </section>

      {/* Recent Activity Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
            Recent Activity
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
            {activityRows.length} events
          </span>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]">
          {activityRows.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-[#09090B] dark:text-[#FAFAFA]">
                No visitor activity recorded yet
              </p>
              <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                Create your first bot in Bot Studio or launch the live demo to see lead qualifications and bookings here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-[#71717A] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                    <th className="px-4 py-2.5 font-medium">Type</th>
                    <th className="px-4 py-2.5 font-medium">Contact</th>
                    <th className="px-4 py-2.5 font-medium">Intent / Notes</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Detail</th>
                    <th className="px-4 py-2.5 text-right font-medium">Recorded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                  {activityRows.map((row) => (
                    <tr
                      key={row.id}
                      className="transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60"
                    >
                      <td className="px-4 py-3">
                        <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] text-[#09090B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]">
                          {row.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-[#09090B] dark:text-[#FAFAFA]">
                        <Link href={row.href} className="hover:underline">
                          {row.subject}
                        </Link>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-[#71717A] dark:text-[#A1A1AA]">
                        {row.detail}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#059669]/25 bg-[#059669]/10 px-2 py-0.5 font-mono text-[11px] text-[#059669]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] tabular-nums text-[#09090B] dark:text-[#FAFAFA]">
                        {row.metric}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[11px] tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                        {formatShortDate(row.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
