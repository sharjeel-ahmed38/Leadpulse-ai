import React from "react";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspaces/server";
import { ModulePlaceholder } from "@/components/dashboard/module-placeholder";
import type { AvailabilityRule, Booking } from "@/types/database";

export const dynamic = "force-dynamic";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function BookingsPage() {
  const context = await getActiveWorkspaceContext();
  if (!context) redirect("/login");

  const admin = createAdminClient();
  const [bookingsRes, rulesRes] = await Promise.all([
    admin
      .from("bookings")
      .select("*")
      .eq("workspace_id", context.activeWorkspace.id)
      .order("scheduled_start", { ascending: true })
      .limit(20),
    admin
      .from("availability_rules")
      .select("*")
      .eq("workspace_id", context.activeWorkspace.id)
      .order("day_of_week", { ascending: true }),
  ]);

  const bookings = (bookingsRes.data ?? []) as Booking[];
  const rules = (rulesRes.data ?? []) as AvailabilityRule[];

  return (
    <ModulePlaceholder
      title="Bookings & Availability"
      phaseLabel="Phase 3 Ready"
      description="Manage workspace meeting hours and review appointments scheduled directly inside bot conversations."
      connections={[
        {
          title: "availability_rules",
          detail:
            "Per-workspace weekly schedule windows, timezone, and slot_duration_minutes.",
        },
        {
          title: "bookings",
          detail:
            "Links confirmed appointments directly to the originating bot, conversation, and CRM lead record.",
        },
        {
          title: "Calendar Webhooks",
          detail:
            "Triggers booking.created payloads to downstream calendar or CRM integrations.",
        },
      ]}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 lg:col-span-5 dark:border-[#27272A] dark:bg-[#111113]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
            Configured Availability ({rules.length} days)
          </h2>
          {rules.length === 0 ? (
            <p className="mt-3 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              No availability rules configured yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {rules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between rounded border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs dark:border-[#27272A] dark:bg-[#09090B]"
                >
                  <span className="font-medium text-[#09090B] dark:text-[#FAFAFA]">
                    {DAY_NAMES[rule.day_of_week] ?? `Day ${rule.day_of_week}`}
                  </span>
                  <span className="font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                    {rule.start_time.slice(0, 5)} – {rule.end_time.slice(0, 5)} ({rule.slot_duration_minutes}m)
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4 lg:col-span-7 dark:border-[#27272A] dark:bg-[#111113]">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
            Scheduled Meetings ({bookings.length})
          </h2>
          {bookings.length === 0 ? (
            <p className="mt-3 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              No appointments booked yet.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-medium text-[#09090B] dark:text-[#FAFAFA]">
                      {booking.attendee_name}
                    </p>
                    <p className="font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                      {booking.attendee_email}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[11px] tabular-nums text-[#09090B] dark:text-[#FAFAFA]">
                      {new Date(booking.scheduled_start).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <span className="font-mono text-[11px] text-[#059669]">
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ModulePlaceholder>
  );
}
