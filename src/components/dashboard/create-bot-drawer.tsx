"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, X } from "lucide-react";
import {
  BOT_BRAND_COLOR_PRESETS,
  createBotSchema,
  generateSlug,
} from "@/lib/validations/bot";
import { useToast } from "@/components/providers/toast-provider";
import type { Bot } from "@/types/database";

interface CreateBotDrawerProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (bot: Bot) => void;
}

export function CreateBotDrawer({
  open,
  onClose,
  onCreated,
}: CreateBotDrawerProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [brandColor, setBrandColor] = useState("#0F172A");
  const [welcomeMessage, setWelcomeMessage] = useState(
    "Hello! Ask about our services, pricing, or book a call directly here."
  );
  const [systemPrompt, setSystemPrompt] = useState(
    "You are a helpful AI concierge. Answer questions concisely using verified workspace knowledge, qualify leads naturally, and assist with scheduling appointments."
  );
  const [leadCaptureEnabled, setLeadCaptureEnabled] = useState(true);
  const [bookingEnabled, setBookingEnabled] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) {
      setSlug(generateSlug(value, ""));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const payload = {
      name,
      slug: slug.trim() ? slug.trim() : undefined,
      website_url: websiteUrl,
      brand_color: brandColor,
      welcome_message: welcomeMessage,
      system_prompt: systemPrompt,
      lead_capture_enabled: leadCaptureEnabled,
      booking_enabled: bookingEnabled,
    };

    const parsed = createBotSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/bots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = await res.json();
      if (!res.ok) {
        toast({
          type: "error",
          title: "Could not create bot",
          description: data.error ?? "Please verify your inputs.",
        });
        setSubmitting(false);
        return;
      }

      toast({
        type: "success",
        title: "Bot created",
        description: `${data.bot.name} is live in Bot Studio.`,
      });

      setName("");
      setSlug("");
      setSlugTouched(false);
      setWebsiteUrl("");
      setSubmitting(false);
      onClose();
      onCreated?.(data.bot);
      router.push(`/dashboard/bots/${data.bot.id}`);
      router.refresh();
    } catch {
      toast({
        type: "error",
        title: "Network error",
        description: "Unable to create bot right now.",
      });
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 transition-opacity"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-bot-title"
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#E4E4E7] bg-white shadow-xl dark:border-[#27272A] dark:bg-[#111113]"
      >
        <div className="flex items-center justify-between border-b border-[#E4E4E7] px-6 py-4 dark:border-[#27272A]">
          <div>
            <h2
              id="create-bot-title"
              className="text-base font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]"
            >
              Create New Bot
            </h2>
            <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
              Configure identity, behavior, and lead conversion toggles.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-md p-1.5 text-[#71717A] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B]"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 space-y-5 overflow-y-auto px-6 py-5"
        >
          <div>
            <label
              htmlFor="bot-name"
              className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
            >
              Bot Name
            </label>
            <input
              id="bot-name"
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Acme Sales Concierge"
              className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bot-slug"
              className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
            >
              Unique URL Slug
            </label>
            <div className="mt-1.5 flex items-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B]">
              <span className="border-r border-[#E4E4E7] px-2.5 font-mono text-xs text-[#71717A] dark:border-[#27272A] dark:text-[#A1A1AA]">
                /w/
              </span>
              <input
                id="bot-slug"
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                placeholder="acme-sales-concierge"
                className="h-9 w-full bg-transparent px-3 font-mono text-xs text-[#09090B] focus:outline-none dark:text-[#FAFAFA]"
              />
            </div>
            {errors.slug && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.slug}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bot-website"
              className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
            >
              Target Website URL
            </label>
            <input
              id="bot-website"
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.com"
              className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
            />
            {errors.website_url && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.website_url}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
              Brand Accent Color
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {BOT_BRAND_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => setBrandColor(preset.hex)}
                  title={preset.label}
                  className={`flex h-7 items-center gap-1.5 rounded-md border px-2 text-[11px] font-medium transition-colors duration-150 ${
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
              <input
                type="text"
                aria-label="Custom hex color"
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
                className="h-7 w-24 rounded-md border border-[#E4E4E7] bg-white px-2 font-mono text-xs text-[#09090B] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
              />
            </div>
            {errors.brand_color && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.brand_color}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bot-welcome"
              className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
            >
              Welcome Message
            </label>
            <textarea
              id="bot-welcome"
              rows={2}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E4E4E7] bg-white p-2.5 text-sm text-[#09090B] focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
            />
            {errors.welcome_message && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.welcome_message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bot-prompt"
              className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
            >
              System Prompt
            </label>
            <textarea
              id="bot-prompt"
              rows={3}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E4E4E7] bg-white p-2.5 text-xs leading-relaxed text-[#09090B] focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
            />
            {errors.system_prompt && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.system_prompt}
              </p>
            )}
          </div>

          <div className="space-y-3 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-4 dark:border-[#27272A] dark:bg-[#09090B]">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
                  Lead Capture & Scoring
                </p>
                <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                  Prompt visitors for work email & score qualification intent.
                </p>
              </div>
              <input
                type="checkbox"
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
                  Allow qualified prospects to reserve open calendar slots.
                </p>
              </div>
              <input
                type="checkbox"
                checked={bookingEnabled}
                onChange={(e) => setBookingEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#059669]"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-md border border-[#E4E4E7] bg-white px-4 text-xs font-medium text-[#09090B] transition-colors duration-150 hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:hover:bg-[#18181B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-[#0F172A] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1E293B] disabled:opacity-60 dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                  <span>Creating...</span>
                </>
              ) : (
                <span>Create Bot</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
