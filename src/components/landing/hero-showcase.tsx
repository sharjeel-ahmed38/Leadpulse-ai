"use client";

import React, { useState } from "react";
import {
  CalendarCheck2,
  CheckCircle2,
  FileText,
  Mail,
  Send,
  UserCheck,
} from "lucide-react";

interface Scenario {
  id: string;
  label: string;
  visitorMessage: string;
  botReply: string;
  citation: string;
  appointmentChip?: string;
  lead: {
    name: string;
    email: string;
    company: string;
    score: number;
    statusLabel: string;
    intent: string;
    stage: string;
    webhookStatus: string;
  };
}

const SCENARIOS: Scenario[] = [
  {
    id: "booking",
    label: "Book Consultation",
    visitorMessage:
      "We need SOC-2 compliant onboarding for 25 seats. Can we book a technical call Thursday at 2pm?",
    botReply:
      "Yes — our Pro and Agency plans include tenant isolation and SAML/SSO. I have reserved Thursday at 14:00 EST with our solutions engineer.",
    citation: "Source: Security & Enterprise FAQ",
    appointmentChip: "Thu, 14:00 EST • Confirmed",
    lead: {
      name: "Claire Bennett",
      email: "claire@meridianops.io",
      company: "Meridian Ops (25 seats)",
      score: 94,
      statusLabel: "Qualified Lead • Hot",
      intent: "Enterprise Onboarding",
      stage: "Booked",
      webhookStatus: "booking.created • 200 OK",
    },
  },
  {
    id: "pricing",
    label: "Pricing & Insurance",
    visitorMessage:
      "Do you offer Invisalign 3D scans and accept Delta Dental PPO?",
    botReply:
      "Yes, we include a complimentary 3D iTero scan with every Invisalign consultation and accept Delta Dental PPO directly.",
    citation: "Source: Services & Insurance Guide",
    appointmentChip: "Fri, 10:30 EST • Slot Available",
    lead: {
      name: "Marcus Chen",
      email: "m.chen@northstar.co",
      company: "Delta Dental PPO",
      score: 86,
      statusLabel: "Qualified Lead • Hot",
      intent: "Invisalign Consultation",
      stage: "Qualified",
      webhookStatus: "lead.qualified • 200 OK",
    },
  },
  {
    id: "handoff",
    label: "Human Handoff",
    visitorMessage:
      "Can I speak directly with an account manager about multi-location pricing?",
    botReply:
      "Connecting you to Sarah in Solutions now. Your conversation history and lead profile are attached so you won't need to repeat anything.",
    citation: "Source: Agency Multi-Tenant Docs",
    lead: {
      name: "Hannah Patel",
      email: "hannah@vergeagency.com",
      company: "Verge Digital (8 clients)",
      score: 91,
      statusLabel: "Qualified Lead • Hot",
      intent: "Agency Multi-Workspace",
      stage: "Human Active",
      webhookStatus: "handoff.triggered • 200 OK",
    },
  },
];

export function HeroShowcase() {
  const [activeId, setActiveId] = useState<string>("booking");
  const [customInput, setCustomInput] = useState("");
  const [customReply, setCustomReply] = useState<string | null>(null);

  const active = SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0];

  function handleSelectScenario(id: string) {
    setActiveId(id);
    setCustomReply(null);
    setCustomInput("");
  }

  function handleTryMessage(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed) return;
    setCustomReply(trimmed);
    setCustomInput("");
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-sm dark:border-[#27272A] dark:bg-[#111113]">
      {/* Browser Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2.5 dark:border-[#27272A] dark:bg-[#09090B]">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#18181B]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#18181B]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#18181B]" />
          </div>
          <span className="ml-2 rounded border border-[#E4E4E7] bg-white px-2.5 py-0.5 font-mono text-[11px] text-[#71717A] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
            app.leadpulse.ai/studio/apex-dental
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {SCENARIOS.map((scenario) => {
            const selected = scenario.id === active.id;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleSelectScenario(scenario.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                  selected
                    ? "bg-[#0F172A] text-white dark:bg-[#FAFAFA] dark:text-[#09090B]"
                    : "text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#FAFAFA]"
                }`}
              >
                {scenario.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Split UI Preview */}
      <div className="grid divide-y divide-[#E4E4E7] lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-[#27272A]">
        {/* Left: Live Mini Chat Thread */}
        <div className="flex flex-col justify-between p-5 lg:col-span-7">
          <div>
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#0F172A] text-xs font-semibold text-white dark:bg-[#FAFAFA] dark:text-[#09090B]">
                  LP
                </span>
                <div>
                  <p className="text-sm font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                    Website Visitor Thread
                  </p>
                  <p className="font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                    bot_slug: apex-dental
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#059669]/25 bg-[#059669]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#059669]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                Live Widget
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {/* Visitor Message */}
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-lg bg-[#0F172A] px-3.5 py-2.5 text-xs leading-relaxed text-white dark:bg-[#27272A] dark:text-[#FAFAFA]">
                  {customReply ?? active.visitorMessage}
                </div>
              </div>

              {/* Bot Cited Reply */}
              <div className="flex justify-start">
                <div className="max-w-[90%] rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 dark:border-[#27272A] dark:bg-[#09090B]">
                  <p className="text-xs leading-relaxed text-[#09090B] dark:text-[#FAFAFA]">
                    {customReply
                      ? "Thanks for your question. Based on our verified workspace knowledge base, our team can walk you through plans and availability right away."
                      : active.botReply}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-white px-2 py-0.5 font-mono text-[11px] text-[#71717A] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
                      <FileText className="h-3 w-3" strokeWidth={1.5} />
                      {active.citation}
                    </span>

                    {active.appointmentChip && (
                      <span className="inline-flex items-center gap-1.5 rounded border border-[#059669]/25 bg-[#059669]/10 px-2 py-0.5 text-[11px] font-medium text-[#059669]">
                        <CalendarCheck2 className="h-3 w-3" strokeWidth={1.5} />
                        {active.appointmentChip}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Mini Input */}
          <form
            onSubmit={handleTryMessage}
            className="mt-5 flex items-center gap-2 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 dark:border-[#27272A] dark:bg-[#09090B]"
          >
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Test a visitor question in the preview..."
              aria-label="Test a visitor question"
              className="w-full bg-transparent text-xs text-[#09090B] placeholder:text-[#71717A] focus:outline-none dark:text-[#FAFAFA] dark:placeholder:text-[#A1A1AA]"
            />
            <button
              type="submit"
              aria-label="Send test message"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded bg-[#0F172A] text-white transition-colors duration-150 hover:bg-[#1E293B] dark:bg-[#FAFAFA] dark:text-[#09090B]"
            >
              <Send className="h-3 w-3" strokeWidth={1.5} />
            </button>
          </form>
        </div>

        {/* Right: Synced CRM Lead Card */}
        <div className="bg-[#FAFAFA]/60 p-5 lg:col-span-5 dark:bg-[#09090B]/60">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
              Synced CRM Record
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#059669]/25 bg-[#059669]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#059669]">
              <UserCheck className="h-3 w-3" strokeWidth={1.5} />
              {active.lead.statusLabel}
            </span>
          </div>

          <div className="mt-4 rounded-lg border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#111113]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                  {active.lead.name}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                  <Mail className="h-3 w-3" strokeWidth={1.5} />
                  {active.lead.email}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                  Lead Score
                </p>
                <p className="font-mono text-base font-semibold tabular-nums text-[#059669]">
                  {active.lead.score}/100
                </p>
              </div>
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#F4F4F5] dark:bg-[#27272A]">
              <div
                className="h-full rounded-full bg-[#059669] transition-all duration-300"
                style={{ width: `${active.lead.score}%` }}
              />
            </div>

            <dl className="mt-4 space-y-2.5 border-t border-[#E4E4E7] pt-3 text-xs dark:border-[#27272A]">
              <div className="flex items-center justify-between">
                <dt className="text-[#71717A] dark:text-[#A1A1AA]">Account</dt>
                <dd className="font-medium text-[#09090B] dark:text-[#FAFAFA]">
                  {active.lead.company}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#71717A] dark:text-[#A1A1AA]">
                  Detected Intent
                </dt>
                <dd className="font-medium text-[#09090B] dark:text-[#FAFAFA]">
                  {active.lead.intent}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#71717A] dark:text-[#A1A1AA]">
                  Pipeline Stage
                </dt>
                <dd className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-medium text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
                  <CheckCircle2
                    className="h-3 w-3 text-[#059669]"
                    strokeWidth={1.5}
                  />
                  {active.lead.stage}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-3 flex items-center justify-between rounded-md border border-[#E4E4E7] bg-white px-3 py-2 font-mono text-[11px] dark:border-[#27272A] dark:bg-[#111113]">
            <span className="text-[#71717A] dark:text-[#A1A1AA]">
              Event Dispatch
            </span>
            <span className="text-[#059669]">{active.lead.webhookStatus}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
