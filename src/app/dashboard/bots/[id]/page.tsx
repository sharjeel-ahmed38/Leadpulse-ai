import React from "react";
import { notFound, redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveWorkspaceContext } from "@/lib/workspaces/server";
import { canDeleteBot, canManageBots } from "@/lib/auth/rbac";
import { BotStudioClient } from "@/components/dashboard/bot-studio-client";
import type { Bot } from "@/types/database";

export const dynamic = "force-dynamic";

interface BotDetailPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}

export default async function BotDetailPage({
  params,
  searchParams,
}: BotDetailPageProps) {
  const { id } = await params;
  const { tab } = await searchParams;

  const context = await getActiveWorkspaceContext();
  if (!context) {
    redirect("/login");
  }

  const admin = createAdminClient();
  const { data: bot } = await admin
    .from("bots")
    .select("*")
    .eq("id", id)
    .eq("workspace_id", context.activeWorkspace.id)
    .maybeSingle();

  if (!bot) {
    notFound();
  }

  return (
    <BotStudioClient
      initialBot={bot as Bot}
      canEdit={canManageBots(context.role)}
      canDelete={canDeleteBot(context.role)}
      initialTab={tab}
    />
  );
}
