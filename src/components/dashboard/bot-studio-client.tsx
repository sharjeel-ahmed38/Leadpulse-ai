"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck2,
  Database,
  Loader2,
  MessageSquare,
  Palette,
  Save,
  Send,
  Settings2,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  BOT_BRAND_COLOR_PRESETS,
  updateBotSchema,
} from "@/lib/validations/bot";
import { useToast } from "@/components/providers/toast-provider";
import type { Bot } from "@/types/database";

type StudioTab = "general" | "behavior" | "knowledge" | "appearance";

interface BotStudioClientProps {
  initialBot: Bot;
  canEdit: boolean;
  canDelete: boolean;
  initialTab?: string;
}

export function BotStudioClient({
  initialBot,
  canEdit,
  canDelete,
  initialTab,
}: BotStudioClientProps) {
  const router = useRouter();
  const { toast } = useToast();

  const resolvedTab: StudioTab =
    initialTab === "behavior" ||
    initialTab === "knowledge" ||
    initialTab === "appearance"
      ? initialTab
      : "general";

  const [tab, setTab] = useState<StudioTab>(resolvedTab);
  const [name, setName] = useState(initialBot.name);
  const [slug, setSlug] = useState(initialBot.slug);
  const [websiteUrl, setWebsiteUrl] = useState(initialBot.website_url ?? "");
  const [status, setStatus] = useState<Bot["status"]>(initialBot.status);
  const [brandColor, setBrandColor] = useState(initialBot.brand_color);
  const [welcomeMessage, setWelcomeMessage] = useState(
    initialBot.welcome_message
  );
  const [systemPrompt, setSystemPrompt] = useState(initialBot.system_prompt);
  const [leadCaptureEnabled, setLeadCaptureEnabled] = useState(
    initialBot.lead_capture_enabled
  );
  const [bookingEnabled, setBookingEnabled] = useState(
    initialBot.booking_enabled
  );
  const [handoffEnabled, setHandoffEnabled] = useState(
    initialBot.handoff_enabled
  );
  const [widgetPosition, setWidgetPosition] = useState<Bot["widget_position"]>(
    initialBot.widget_position
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Interactive preview chat state
  const [previewInput, setPreviewInput] = useState("");
  const [previewMessages, setPreviewMessages] = useState<
    Array<{ role: "visitor" | "bot"; text: string }>
  >([]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit || saving) return;

    const payload = {
      name,
      slug,
      website_url: websiteUrl,
      status,
      brand_color: brandColor,
      welcome_message: welcomeMessage,
      system_prompt: systemPrompt,
      lead_capture_enabled: leadCaptureEnabled,
      booking_enabled: bookingEnabled,
      handoff_enabled: handoffEnabled,
      widget_position: widgetPosition,
    };

    const parsed = updateBotSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      toast({
        type: "error",
        title: "Validation failed",
        description: "Check highlighted fields before saving.",
      });
      return;
    }

    setErrors({});
    setSaving(true);

    try {
      const res = await fetch(`/api/bots/${initialBot.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = await res.json();
      if (!res.ok) {
        toast({
          type: "error",
          title: "Save failed",
          description: data.error ?? "Unable to update bot settings.",
        });
        setSaving(false);
        return;
      }

      toast({
        type: "success",
        title: "Changes saved",
        description: `${data.bot.name} configuration updated.`,
      });
      router.refresh();
    } catch {
      toast({
        type: "error",
        title: "Network error",
        description: "Failed to save changes.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!canDelete || deleting) return;
    setDeleting(true);

    try {
      const res = await fetch(`/api/bots/${initialBot.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        toast({
          type: "error",
          title: "Delete failed",
          description: data.error ?? "Unable to delete bot.",
        });
        setDeleting(false);
        return;
      }

      toast({
        type: "success",
        title: "Bot deleted",
        description: "Returning to Bots & Knowledge.",
      });
      router.push("/dashboard/bots");
      router.refresh();
    } catch {
      toast({
        type: "error",
        title: "Network error",
        description: "Unable to delete bot.",
      });
      setDeleting(false);
    }
  }

  function handlePreviewSend(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = previewInput.trim();
    if (!trimmed) return;
    setPreviewMessages((prev) => [
      ...prev,
      { role: "visitor", text: trimmed },
      {
        role: "bot",
        text: bookingEnabled
          ? `Thanks for reaching out to ${name || "our team"}. I can answer from verified knowledge or help schedule a 30-minute consultation.`
          : `Thanks for reaching out to ${name || "our team"}. Let me check our verified workspace documentation for you.`,
      },
    ]);
    setPreviewInput("");
  }

  const tabs: Array<{ id: StudioTab; label: string; icon: React.ElementType }> = [
    { id: "general", label: "General", icon: Settings2 },
    { id: "behavior", label: "Behavior & Prompts", icon: Sparkles },
    { id: "knowledge", label: "Knowledge Sources", icon: Database },
    { id: "appearance", label: "Appearance", icon: Palette },
  ];

  const safeColor = /^#([0-9a-fA-F]{6})$/.test(brandColor)
    ? brandColor
    : "#0F172A";

  return (
    <div className="space-y-6">
      {/* Studio Top Bar */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#E4E4E7] pb-4 sm:flex-row sm:items-center dark:border-[#27272A]">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/bots"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#71717A] transition-colors duration-150 hover:text-[#09090B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]"
            aria-label="Back to bots"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                {name || "Untitled Bot"}
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                  status === "active"
                    ? "border-[#059669]/25 bg-[#059669]/10 text-[#059669]"
                    : "border-[#E4E4E7] bg-[#FAFAFA] text-[#71717A] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    status === "active" ? "bg-[#059669]" : "bg-[#71717A]"
                  }`}
                />
                {status}
              </span>
            </div>
            <p className="font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
              /w/{slug || initialBot.slug}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canDelete && (
            <>
              {confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-red-600 px-3 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    {deleting ? "Deleting..." : "Confirm Delete"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="inline-flex h-8 items-center rounded-md border border-[#E4E4E7] bg-white px-2.5 text-xs text-[#71717A] dark:border-[#27272A] dark:bg-[#111113]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#71717A] transition-colors duration-150 hover:border-red-300 hover:text-red-600 dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Delete</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Two-Column Studio Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Tabbed Settings Form */}
        <div className="lg:col-span-7">
          <div className="rounded-lg border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]">
            {/* Tabs */}
            <div className="flex flex-wrap gap-1 border-b border-[#E4E4E7] px-3 pt-2.5 dark:border-[#27272A]">
              {tabs.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition-colors duration-150 ${
                      active
                        ? "border-[#0F172A] text-[#09090B] dark:border-[#FAFAFA] dark:text-[#FAFAFA]"
                        : "border-transparent text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSave} noValidate className="p-6">
              {tab === "general" && (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="studio-name"
                      className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
                    >
                      Bot Name
                    </label>
                    <input
                      id="studio-name"
                      type="text"
                      disabled={!canEdit}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] disabled:opacity-60 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="studio-slug"
                      className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
                    >
                      Public Demo Slug
                    </label>
                    <input
                      id="studio-slug"
                      type="text"
                      disabled={!canEdit}
                      value={slug}
                      onChange={(e) => setSlug(e.target.value.toLowerCase())}
                      className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 font-mono text-xs text-[#09090B] disabled:opacity-60 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
                    />
                    {errors.slug && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {errors.slug}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="studio-url"
                      className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
                    >
                      Target Website URL
                    </label>
                    <input
                      id="studio-url"
                      type="url"
                      disabled={!canEdit}
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] disabled:opacity-60 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
                    />
                    {errors.website_url && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {errors.website_url}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="studio-status"
                      className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
                    >
                      Deployment Status
                    </label>
                    <select
                      id="studio-status"
                      disabled={!canEdit}
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as Bot["status"])
                      }
                      className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-xs text-[#09090B] disabled:opacity-60 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
                    >
                      <option value="active">Active (Live)</option>
                      <option value="paused">Paused</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
              )}

              {tab === "behavior" && (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="studio-welcome"
                      className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
                    >
                      Welcome Message
                    </label>
                    <textarea
                      id="studio-welcome"
                      rows={2}
                      disabled={!canEdit}
                      value={welcomeMessage}
                      onChange={(e) => setWelcomeMessage(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#E4E4E7] bg-white p-2.5 text-sm text-[#09090B] disabled:opacity-60 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
                    />
                    {errors.welcome_message && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {errors.welcome_message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="studio-prompt"
                      className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
                    >
                      System Prompt
                    </label>
                    <textarea
                      id="studio-prompt"
                      rows={5}
                      disabled={!canEdit}
                      value={systemPrompt}
                      onChange={(e) => setSystemPrompt(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#E4E4E7] bg-white p-2.5 text-xs leading-relaxed text-[#09090B] disabled:opacity-60 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
                    />
                    {errors.system_prompt && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {errors.system_prompt}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-4 dark:border-[#27272A] dark:bg-[#09090B]">
                    <label className="flex cursor-pointer items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
                          Lead Capture & Scoring
                        </p>
                        <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                          Collect email and compute intent score during chat.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        disabled={!canEdit}
                        checked={leadCaptureEnabled}
                        onChange={(e) => setLeadCaptureEnabled(e.target.checked)}
                        className="h-4 w-4 accent-[#059669]"
                      />
                    </label>

                    <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
                      <div>
                        <p className="text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
                          In-Chat Appointment Booking
                        </p>
                        <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                          Expose open slots from workspace availability rules.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        disabled={!canEdit}
                        checked={bookingEnabled}
                        onChange={(e) => setBookingEnabled(e.target.checked)}
                        className="h-4 w-4 accent-[#059669]"
                      />
                    </label>

                    <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
                      <div>
                        <p className="text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
                          Live Human Handoff
                        </p>
                        <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                          Route escalated conversations to Live Inbox agents.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        disabled={!canEdit}
                        checked={handoffEnabled}
                        onChange={(e) => setHandoffEnabled(e.target.checked)}
                        className="h-4 w-4 accent-[#059669]"
                      />
                    </label>
                  </div>
                </div>
              )}

              {tab === "knowledge" && (
                <div className="space-y-4">
                  <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-4 dark:border-[#27272A] dark:bg-[#09090B]">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">
                        Knowledge Engine Pipeline (Phase 2 Ready)
                      </p>
                      <span className="rounded border border-[#059669]/25 bg-[#059669]/10 px-2 py-0.5 font-mono text-[11px] text-[#059669]">
                        vector(768)
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                      Your schema already includes <code className="font-mono">documents</code>,{" "}
                      <code className="font-mono">ingestion_jobs</code>,{" "}
                      <code className="font-mono">document_chunks</code>, and the{" "}
                      <code className="font-mono">match_document_chunks</code> RPC. Automated website crawling and Gemini embedding ingestion connect directly here.
                    </p>
                  </div>

                  <div className="rounded-md border border-[#E4E4E7] p-4 dark:border-[#27272A]">
                    <p className="text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
                      Configured Crawl Target
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#71717A] dark:text-[#A1A1AA]">
                      {websiteUrl || "No website URL configured in General tab"}
                    </p>
                  </div>
                </div>
              )}

              {tab === "appearance" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
                      Brand Accent Color
                    </label>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {BOT_BRAND_COLOR_PRESETS.map((preset) => (
                        <button
                          key={preset.hex}
                          type="button"
                          disabled={!canEdit}
                          onClick={() => setBrandColor(preset.hex)}
                          className={`flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors duration-150 ${
                            brandColor.toUpperCase() === preset.hex.toUpperCase()
                              ? "border-[#09090B] bg-[#F4F4F5] text-[#09090B] dark:border-[#FAFAFA] dark:bg-[#18181B] dark:text-[#FAFAFA]"
                              : "border-[#E4E4E7] bg-white text-[#71717A] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]"
                          }`}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-black/10"
                            style={{ backgroundColor: preset.hex }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="studio-hex"
                      className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
                    >
                      Custom Hex Value
                    </label>
                    <input
                      id="studio-hex"
                      type="text"
                      disabled={!canEdit}
                      value={brandColor}
                      onChange={(e) => setBrandColor(e.target.value)}
                      className="mt-1.5 h-9 w-36 rounded-md border border-[#E4E4E7] bg-white px-3 font-mono text-xs text-[#09090B] disabled:opacity-60 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
                    />
                    {errors.brand_color && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {errors.brand_color}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="studio-position"
                      className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
                    >
                      Widget Launcher Position
                    </label>
                    <select
                      id="studio-position"
                      disabled={!canEdit}
                      value={widgetPosition}
                      onChange={(e) =>
                        setWidgetPosition(
                          e.target.value as Bot["widget_position"]
                        )
                      }
                      className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-xs text-[#09090B] disabled:opacity-60 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
                    >
                      <option value="bottom-right">Bottom Right</option>
                      <option value="bottom-left">Bottom Left</option>
                    </select>
                  </div>
                </div>
              )}

              {canEdit && tab !== "knowledge" && (
                <div className="mt-6 flex items-center justify-end border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex h-9 items-center gap-2 rounded-md bg-[#0F172A] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1E293B] disabled:opacity-60 dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
                  >
                    {saving ? (
                      <>
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          strokeWidth={1.5}
                        />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Right: Live Interactive Widget Preview */}
        <div className="lg:col-span-5">
          <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-4 dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                Live Widget Preview
              </span>
              <span className="font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                {widgetPosition}
              </span>
            </div>

            {/* Floating Chat Bubble Mockup */}
            <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-sm dark:border-[#27272A] dark:bg-[#111113]">
              {/* Widget Header */}
              <div
                className="flex items-center justify-between px-4 py-3 text-white"
                style={{ backgroundColor: safeColor }}
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-white/15 text-xs font-semibold">
                    {(name || "LP").slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-xs font-semibold leading-tight">
                      {name || "LeadPulse Bot"}
                    </p>
                    <p className="text-[10px] text-white/80">
                      Typically replies in seconds
                    </p>
                  </div>
                </div>
                <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              </div>

              {/* Widget Body */}
              <div className="space-y-3 p-4 text-xs">
                <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-[#09090B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]">
                  {welcomeMessage || "Hello! How can I help you today?"}
                </div>

                {previewMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={
                      msg.role === "visitor"
                        ? "flex justify-end"
                        : "flex justify-start"
                    }
                  >
                    <div
                      className={`max-w-[85%] rounded-lg px-3 py-2 leading-relaxed ${
                        msg.role === "visitor"
                          ? "text-white"
                          : "border border-[#E4E4E7] bg-[#FAFAFA] text-[#09090B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
                      }`}
                      style={
                        msg.role === "visitor"
                          ? { backgroundColor: safeColor }
                          : undefined
                      }
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {/* Feature Chips reflecting real-time toggles */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {bookingEnabled && (
                    <span className="inline-flex items-center gap-1 rounded border border-[#059669]/25 bg-[#059669]/10 px-2 py-1 text-[11px] font-medium text-[#059669]">
                      <CalendarCheck2 className="h-3 w-3" strokeWidth={1.5} />
                      Book a consultation
                    </span>
                  )}
                  {leadCaptureEnabled && (
                    <span className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-1 text-[11px] text-[#71717A] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                      Lead capture active
                    </span>
                  )}
                </div>
              </div>

              {/* Widget Composer */}
              <form
                onSubmit={handlePreviewSend}
                className="flex items-center gap-2 border-t border-[#E4E4E7] px-3 py-2.5 dark:border-[#27272A]"
              >
                <input
                  type="text"
                  value={previewInput}
                  onChange={(e) => setPreviewInput(e.target.value)}
                  placeholder="Type a message to test preview..."
                  aria-label="Test preview message"
                  className="w-full bg-transparent text-xs text-[#09090B] placeholder:text-[#71717A] focus:outline-none dark:text-[#FAFAFA]"
                />
                <button
                  type="submit"
                  aria-label="Send preview message"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: safeColor }}
                >
                  <Send className="h-3 w-3" strokeWidth={1.5} />
                </button>
              </form>
            </div>

            {/* Launcher Pill Preview */}
            <div
              className={`mt-3 flex ${
                widgetPosition === "bottom-left"
                  ? "justify-start"
                  : "justify-end"
              }`}
            >
              <div
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white shadow-sm"
                style={{ backgroundColor: safeColor }}
              >
                <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
