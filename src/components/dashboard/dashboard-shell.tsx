"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bot as BotIcon,
  CalendarDays,
  Check,
  ChevronsUpDown,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { ThemeToggle } from "@/components/providers/theme-provider";
import { useToast } from "@/components/providers/toast-provider";
import { createClient } from "@/lib/supabase/client";
import type { WorkspaceRole } from "@/lib/auth/rbac";
import type { Workspace } from "@/types/database";

interface DashboardShellProps {
  userEmail: string;
  userName: string;
  workspaces: Array<Workspace & { role: WorkspaceRole }>;
  activeWorkspace: Workspace;
  role: WorkspaceRole;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Bots & Knowledge", href: "/dashboard/bots", icon: BotIcon },
  { label: "Live Inbox", href: "/dashboard/inbox", icon: Inbox },
  { label: "Leads CRM", href: "/dashboard/leads", icon: Users },
  { label: "Bookings", href: "/dashboard/bookings", icon: CalendarDays },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Webhooks & Settings", href: "/dashboard/settings", icon: Settings },
];

const PLAN_LABELS: Record<string, string> = {
  starter: "Starter",
  pro: "Pro",
  agency: "Agency",
};

const ROLE_LABELS: Record<WorkspaceRole, string> = {
  owner: "Owner",
  agent: "Agent",
  viewer: "Viewer",
};

export function DashboardShell({
  userEmail,
  userName,
  workspaces,
  activeWorkspace,
  role,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSwitchWorkspace(workspaceId: string) {
    if (workspaceId === activeWorkspace.id || switchingId) {
      setSwitcherOpen(false);
      return;
    }

    setSwitchingId(workspaceId);
    try {
      const res = await fetch("/api/workspaces/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId }),
      });

      if (!res.ok) {
        const data = await res.json();
        toast({
          type: "error",
          title: "Switch failed",
          description: data.error ?? "Could not switch workspace.",
        });
        setSwitchingId(null);
        return;
      }

      setSwitcherOpen(false);
      router.refresh();
      toast({
        type: "success",
        title: "Workspace switched",
        description: "Loaded active tenant data.",
      });
    } catch {
      toast({
        type: "error",
        title: "Network error",
        description: "Failed to switch workspace.",
      });
    } finally {
      setSwitchingId(null);
    }
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      toast({
        type: "error",
        title: "Sign out failed",
        description: "Please try again.",
      });
      setSigningOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white dark:bg-[#111113]">
      <div>
        {/* Brand Header */}
        <div className="flex h-14 items-center justify-between border-b border-[#E4E4E7] px-4 dark:border-[#27272A]">
          <Link href="/dashboard" className="focus-visible:outline-none">
            <BrandMark size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-md p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] lg:hidden dark:text-[#A1A1AA] dark:hover:bg-[#18181B]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Workspace Switcher */}
        <div className="relative border-b border-[#E4E4E7] p-3 dark:border-[#27272A]">
          <button
            type="button"
            onClick={() => setSwitcherOpen((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-2 text-left transition-colors duration-150 hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#09090B] dark:hover:bg-[#18181B]"
          >
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">
                {activeWorkspace.name}
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="rounded border border-[#E4E4E7] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#09090B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA]">
                  {PLAN_LABELS[activeWorkspace.plan] ?? activeWorkspace.plan}
                </span>
                <span className="rounded border border-[#059669]/25 bg-[#059669]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#059669]">
                  {ROLE_LABELS[role]}
                </span>
              </div>
            </div>
            <ChevronsUpDown
              className="ml-2 h-3.5 w-3.5 shrink-0 text-[#71717A]"
              strokeWidth={1.5}
            />
          </button>

          {switcherOpen && (
            <div className="absolute right-3 left-3 z-30 mt-1.5 rounded-md border border-[#E4E4E7] bg-white p-1 shadow-md dark:border-[#27272A] dark:bg-[#111113]">
              <p className="px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                Workspaces
              </p>
              {workspaces.map((ws) => {
                const isSelected = ws.id === activeWorkspace.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => handleSwitchWorkspace(ws.id)}
                    className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs transition-colors duration-150 hover:bg-[#F4F4F5] dark:hover:bg-[#18181B]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#09090B] dark:text-[#FAFAFA]">
                        {ws.name}
                      </p>
                      <p className="font-mono text-[10px] text-[#71717A] dark:text-[#A1A1AA]">
                        {PLAN_LABELS[ws.plan] ?? ws.plan} • {ROLE_LABELS[ws.role]}
                      </p>
                    </div>
                    {isSelected && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[#059669]"
                        strokeWidth={1.5}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-0.5 p-3" aria-label="Dashboard navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium transition-colors duration-150 ${
                  isActive
                    ? "bg-[#F4F4F5] text-[#09090B] dark:bg-[#18181B] dark:text-[#FAFAFA]"
                    : "text-[#71717A] hover:bg-[#F4F4F5]/60 hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B]/60 dark:hover:text-[#FAFAFA]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? "text-[#0F172A] dark:text-[#FAFAFA]"
                      : "text-[#71717A] dark:text-[#A1A1AA]"
                  }`}
                  strokeWidth={1.5}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User & Sign Out Footer */}
      <div className="border-t border-[#E4E4E7] p-3 dark:border-[#27272A]">
        <div className="mb-2 flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
              {userName}
            </p>
            <p className="truncate font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
              {userEmail}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#71717A] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA]"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{signingOut ? "Signing out..." : "Sign out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA]">
      {/* Desktop Fixed 240px Sidebar */}
      <aside className="hidden w-[240px] shrink-0 border-r border-[#E4E4E7] lg:block dark:border-[#27272A]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[240px] border-r border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#E4E4E7] bg-[#FAFAFA]/95 px-4 backdrop-blur-xs sm:px-6 dark:border-[#27272A] dark:bg-[#09090B]/95">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#71717A] hover:text-[#09090B] lg:hidden dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]"
            >
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              <span className="font-mono text-[#09090B] dark:text-[#FAFAFA]">
                {activeWorkspace.slug}
              </span>
              <span>/</span>
              <span>Workspace Console</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {role === "viewer" && (
              <span className="rounded border border-[#E4E4E7] bg-white px-2 py-0.5 text-[11px] font-medium text-[#71717A] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
                Read-only access
              </span>
            )}
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
