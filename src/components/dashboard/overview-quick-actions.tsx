"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bot, Database, Plus } from "lucide-react";
import { CreateBotDrawer } from "@/components/dashboard/create-bot-drawer";

interface OverviewQuickActionsProps {
  canCreateBot: boolean;
  primaryBotId: string | null;
  primaryBotName: string | null;
}

export function OverviewQuickActions({
  canCreateBot,
  primaryBotId,
  primaryBotName,
}: OverviewQuickActionsProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => canCreateBot && setDrawerOpen(true)}
          disabled={!canCreateBot}
          className="group flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-4 text-left transition-colors duration-150 hover:border-[#0F172A]/40 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#FAFAFA]/40"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] text-[#0F172A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
              <Plus className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <ArrowUpRight
              className="h-4 w-4 text-[#71717A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.5}
            />
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
              Create a Bot
            </p>
            <p className="mt-0.5 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              {canCreateBot
                ? "Launch a new AI concierge with custom branding and prompts."
                : "Viewer role: ask an Owner or Agent to create bots."}
            </p>
          </div>
        </button>

        <Link
          href={primaryBotId ? `/dashboard/bots/${primaryBotId}?tab=knowledge` : "/dashboard/bots"}
          className="group flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-4 transition-colors duration-150 hover:border-[#0F172A]/40 dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#FAFAFA]/40"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] text-[#0F172A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
              <Database className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <ArrowUpRight
              className="h-4 w-4 text-[#71717A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.5}
            />
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
              Configure Knowledge Base
            </p>
            <p className="mt-0.5 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              Manage crawled URLs, policy documents, and vector grounding.
            </p>
          </div>
        </Link>

        <Link
          href={primaryBotId ? `/dashboard/bots/${primaryBotId}` : "/dashboard/bots"}
          className="group flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-4 transition-colors duration-150 hover:border-[#0F172A]/40 dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#FAFAFA]/40"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] text-[#059669] dark:border-[#27272A] dark:bg-[#18181B]">
              <Bot className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <ArrowUpRight
              className="h-4 w-4 text-[#71717A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.5}
            />
          </div>
          <div className="mt-4">
            <p className="text-sm font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
              {primaryBotName ? `View ${primaryBotName}` : "View Demo Bot"}
            </p>
            <p className="mt-0.5 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              Open Bot Studio to inspect live widget preview and settings.
            </p>
          </div>
        </Link>
      </div>

      <CreateBotDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
