"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bot as BotIcon, Globe, Plus } from "lucide-react";
import { CreateBotDrawer } from "@/components/dashboard/create-bot-drawer";
import type { Bot } from "@/types/database";

interface BotsListClientProps {
  initialBots: Bot[];
  canManage: boolean;
}

export function BotsListClient({
  initialBots,
  canManage,
}: BotsListClientProps) {
  const [bots, setBots] = useState<Bot[]>(initialBots);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function handleCreated(newBot: Bot) {
    setBots((prev) => [newBot, ...prev]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#09090B] sm:text-2xl dark:text-[#FAFAFA]">
            Bots & Knowledge
          </h1>
          <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
            Configure AI concierges, system prompts, and widget appearance per channel.
          </p>
        </div>

        {canManage ? (
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-[#0F172A] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1E293B] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Create Bot</span>
          </button>
        ) : (
          <span className="rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs text-[#71717A] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
            Viewer role (read-only)
          </span>
        )}
      </div>

      {bots.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#E4E4E7] bg-white p-12 text-center dark:border-[#27272A] dark:bg-[#111113]">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] text-[#0F172A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
            <BotIcon className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <h2 className="mt-4 text-sm font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
            No bots configured in this workspace
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-xs text-[#71717A] dark:text-[#A1A1AA]">
            Create your first bot to generate a shareable widget link and configure lead capture and booking rules.
          </p>
          {canManage && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="mt-5 inline-flex h-9 items-center gap-2 rounded-md bg-[#0F172A] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1E293B] dark:bg-[#FAFAFA] dark:text-[#09090B]"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Create First Bot</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {bots.map((bot) => (
            <div
              key={bot.id}
              className="flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-5 transition-colors duration-150 hover:border-[#0F172A]/30 dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#FAFAFA]/30"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-semibold text-white"
                      style={{ backgroundColor: bot.brand_color }}
                    >
                      {bot.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                        {bot.name}
                      </h2>
                      <p className="truncate font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                        /w/{bot.slug}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                      bot.status === "active"
                        ? "border-[#059669]/25 bg-[#059669]/10 text-[#059669]"
                        : "border-[#E4E4E7] bg-[#FAFAFA] text-[#71717A] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        bot.status === "active" ? "bg-[#059669]" : "bg-[#71717A]"
                      }`}
                    />
                    {bot.status}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                  <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">
                    {bot.website_url ?? "No target URL set"}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-[11px] text-[#71717A] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                    {bot.lead_capture_enabled ? "Lead capture on" : "Lead capture off"}
                  </span>
                  <span className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 text-[11px] text-[#71717A] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                    {bot.booking_enabled ? "Booking on" : "Booking off"}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E4E4E7] pt-3.5 dark:border-[#27272A]">
                <span className="font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                  {bot.widget_position}
                </span>
                <Link
                  href={`/dashboard/bots/${bot.id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0F172A] transition-colors duration-150 hover:text-[#059669] dark:text-[#FAFAFA]"
                >
                  <span>Open Studio</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateBotDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
