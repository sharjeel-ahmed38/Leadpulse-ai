import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Check,
  Database,
  FileCheck2,
  GitBranch,
  Inbox,
  Link2,
  Webhook,
} from "lucide-react";
import { BrandMark } from "@/components/ui/brand-mark";
import { ThemeToggle } from "@/components/providers/theme-provider";
import { DemoButton } from "@/components/auth/demo-button";
import { HeroShowcase } from "@/components/landing/hero-showcase";

const PIPELINE_STEPS = [
  { number: "01", title: "Crawl Website", detail: "Ingest docs, URLs & FAQs" },
  { number: "02", title: "Train & Cite", detail: "768-dim pgvector grounding" },
  { number: "03", title: "Qualify Lead", detail: "Score intent & extract contact" },
  { number: "04", title: "Book Slot", detail: "Deterministic availability" },
  { number: "05", title: "Live Handoff & CRM", detail: "Inbox takeover & webhooks" },
];

const PRICING_TIERS = [
  {
    name: "Starter",
    price: "$29",
    cadence: "/month",
    description: "For growing teams launching their first verified AI concierge.",
    ctaLabel: "Create Free Workspace",
    ctaHref: "/signup",
    highlighted: false,
    features: [
      "1 active workspace bot",
      "50 crawled web pages & documents",
      "Lead capture & qualification scoring",
      "Mon–Fri booking availability rules",
      "CSV lead export",
    ],
  },
  {
    name: "Pro",
    price: "$79",
    cadence: "/month",
    badge: "Most Popular",
    description: "For revenue teams automating qualification, booking, and handoff.",
    ctaLabel: "Start Pro Workspace",
    ctaHref: "/signup",
    highlighted: true,
    features: [
      "5 active bots with custom brand themes",
      "1,000 indexed knowledge pages",
      "Live human inbox with agent takeover",
      "Signed HMAC webhooks & CRM sync",
      "60-second prospect demo links",
    ],
  },
  {
    name: "Agency",
    price: "$199",
    cadence: "/month",
    description: "For agencies managing isolated client workspaces at scale.",
    ctaLabel: "Launch Agency Tenant",
    ctaHref: "/signup",
    highlighted: false,
    features: [
      "Unlimited client workspaces & RBAC",
      "25 active bots across client domains",
      "Custom domain widget embeds",
      "Dedicated audit logs & delivery retries",
      "Priority onboarding support",
    ],
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA]">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E4E4E7] bg-[#FAFAFA]/95 backdrop-blur-xs dark:border-[#27272A] dark:bg-[#09090B]/95">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link href="/" className="focus-visible:outline-none">
              <BrandMark />
            </Link>
            <nav className="hidden items-center gap-6 text-sm text-[#71717A] md:flex dark:text-[#A1A1AA]">
              <a
                href="#platform"
                className="transition-colors duration-150 hover:text-[#09090B] dark:hover:text-[#FAFAFA]"
              >
                Platform
              </a>
              <a
                href="#workflow"
                className="transition-colors duration-150 hover:text-[#09090B] dark:hover:text-[#FAFAFA]"
              >
                Workflow
              </a>
              <a
                href="#pricing"
                className="transition-colors duration-150 hover:text-[#09090B] dark:hover:text-[#FAFAFA]"
              >
                Pricing
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/login"
              className="inline-flex h-8 items-center rounded-md px-3 text-xs font-medium text-[#71717A] transition-colors duration-150 hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            >
              Sign in
            </Link>
            <DemoButton label="Try Live Demo" size="sm" showArrow={false} />
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pt-16 pb-14 sm:px-6 sm:pt-24 sm:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-3 py-1 text-xs font-medium text-[#71717A] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
              Multi-Tenant AI Engagement & Appointment Infrastructure
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-[#09090B] sm:text-5xl sm:leading-[1.1] dark:text-[#FAFAFA]">
              Turn website traffic into qualified leads and booked calls — automatically.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#71717A] sm:text-lg dark:text-[#A1A1AA]">
              Crawl your documentation, answer visitors with cited facts, score leads in real time, book appointments directly inside the thread, and hand off seamlessly to your team.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <DemoButton label="Try Live Demo — No Signup" size="lg" />
              <Link
                href="/signup"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-[#E4E4E7] bg-white px-5 text-sm font-medium text-[#09090B] transition-colors duration-150 hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:hover:bg-[#18181B]"
              >
                <span>Create Free Workspace</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          {/* Interactive Hero Showcase */}
          <div className="mt-14">
            <HeroShowcase />
          </div>
        </section>

        {/* End-to-End Pipeline Strip */}
        <section
          id="workflow"
          className="border-y border-[#E4E4E7] bg-white py-12 dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                  End-to-End Pipeline
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                  One deterministic workflow from crawl to CRM sync
                </h2>
              </div>
              <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                Tenant-isolated per workspace with row-level security.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {PIPELINE_STEPS.map((step, index) => (
                <div
                  key={step.number}
                  className="relative flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-4 dark:border-[#27272A] dark:bg-[#09090B]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#059669]">
                      {step.number}
                    </span>
                    {index < PIPELINE_STEPS.length - 1 && (
                      <ArrowRight
                        className="hidden h-3.5 w-3.5 text-[#71717A] lg:block dark:text-[#A1A1AA]"
                        strokeWidth={1.5}
                      />
                    )}
                  </div>
                  <div className="mt-4">
                    <h3 className="text-sm font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                      {step.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Asymmetric Bento Grid */}
        <section id="platform" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#09090B] sm:text-3xl dark:text-[#FAFAFA]">
              Built like infrastructure, designed for conversion.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
              Every module shares a single multi-tenant Postgres schema so knowledge citations, lead scoring, scheduling, and team handoff stay strictly in sync.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-6">
            {/* Card 1: Knowledge Engine (wide) */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-6 md:col-span-3 dark:border-[#27272A] dark:bg-[#111113]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                    <Database className="h-4 w-4" strokeWidth={1.5} />
                    Knowledge Engine
                  </span>
                  <span className="font-mono text-[11px] text-[#059669]">
                    vector(768)
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                  Grounded answers with verifiable citations
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                  Crawl public URLs or upload policy PDFs. Chunks are embedded and matched per bot so replies cite exact source pages.
                </p>
              </div>

              <div className="mt-5 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[#09090B] dark:text-[#FAFAFA]">
                    <FileCheck2
                      className="h-3.5 w-3.5 text-[#059669]"
                      strokeWidth={1.5}
                    />
                    /docs/pricing-insurance
                  </span>
                  <span className="font-mono tabular-nums text-[#71717A] dark:text-[#A1A1AA]">
                    18 chunks • 0.91 sim
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: In-Chat Booking (wide) */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-6 md:col-span-3 dark:border-[#27272A] dark:bg-[#111113]">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                    <CalendarClock className="h-4 w-4" strokeWidth={1.5} />
                    In-Chat Booking
                  </span>
                  <span className="font-mono text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                    Mon–Fri 09:00–17:00
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                  Book qualified meetings inside the chat window
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                  Visitors pick real-time slots derived from your workspace availability rules without leaving your site.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2">
                {["Thu 14:00", "Thu 15:30", "Fri 10:00"].map((slot, idx) => (
                  <div
                    key={slot}
                    className={`rounded-md border px-2.5 py-2 text-center font-mono text-[11px] tabular-nums ${
                      idx === 0
                        ? "border-[#059669]/40 bg-[#059669]/10 font-medium text-[#059669]"
                        : "border-[#E4E4E7] bg-[#FAFAFA] text-[#71717A] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]"
                    }`}
                  >
                    {slot}
                  </div>
                ))}
              </div>
            </div>

            {/* Card 3: Live Human Inbox */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-6 md:col-span-2 dark:border-[#27272A] dark:bg-[#111113]">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  <Inbox className="h-4 w-4" strokeWidth={1.5} />
                  Live Human Inbox
                </span>
                <h3 className="mt-3 text-base font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                  Instant agent takeover
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                  Pause automation and step into active threads with full transcript context.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-[11px] dark:border-[#27272A] dark:bg-[#09090B]">
                <span className="text-[#09090B] dark:text-[#FAFAFA]">
                  Marcus Chen
                </span>
                <span className="rounded bg-[#059669]/10 px-1.5 py-0.5 font-mono text-[#059669]">
                  human_active
                </span>
              </div>
            </div>

            {/* Card 4: CRM Pipeline */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-6 md:col-span-2 dark:border-[#27272A] dark:bg-[#111113]">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  <GitBranch className="h-4 w-4" strokeWidth={1.5} />
                  CRM Pipeline
                </span>
                <h3 className="mt-3 text-base font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                  Intent-based lead scoring
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                  Automatically score buying intent from 0–100 and route prospects by stage.
                </p>
              </div>

              <div className="mt-5 space-y-2 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#71717A] dark:text-[#A1A1AA]">
                    Qualification Score
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#059669]">
                    94 / 100
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E4E4E7] dark:bg-[#27272A]">
                  <div className="h-1.5 w-[94%] rounded-full bg-[#059669]" />
                </div>
              </div>
            </div>

            {/* Card 5: Webhooks */}
            <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-6 md:col-span-2 dark:border-[#27272A] dark:bg-[#111113]">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  <Webhook className="h-4 w-4" strokeWidth={1.5} />
                  Webhooks & Delivery Log
                </span>
                <h3 className="mt-3 text-base font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                  Signed event streams
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                  Push qualified leads and confirmed bookings to HubSpot, Slack, or custom APIs.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 font-mono text-[11px] dark:border-[#27272A] dark:bg-[#09090B]">
                <span className="text-[#71717A] dark:text-[#A1A1AA]">
                  lead.qualified
                </span>
                <span className="text-[#059669]">200 OK • 42ms</span>
              </div>
            </div>

            {/* Card 6: 60-Second Prospect Demo Links (full width) */}
            <div className="flex flex-col justify-between gap-6 rounded-xl border border-[#E4E4E7] bg-white p-6 md:col-span-6 md:flex-row md:items-center dark:border-[#27272A] dark:bg-[#111113]">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                  <Link2 className="h-4 w-4" strokeWidth={1.5} />
                  60-Second Prospect Demo Links
                </span>
                <h3 className="mt-2 text-lg font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                  Ship a branded concierge preview in under a minute
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                  Configure brand colors, welcome prompts, and unique slugs inside Bot Studio with a live interactive widget preview before embedding on production.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <span className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 font-mono text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]">
                  leadpulse.ai/w/apex-dental
                </span>
                <DemoButton label="Open Demo Studio" size="md" />
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section
          id="pricing"
          className="border-t border-[#E4E4E7] bg-white py-20 dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-mono text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
                Pricing
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#09090B] sm:text-3xl dark:text-[#FAFAFA]">
                Predictable plans per workspace
              </h2>
              <p className="mt-2 text-sm text-[#71717A] dark:text-[#A1A1AA]">
                Start free in seconds or explore the live Apex Dental demo workspace.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {PRICING_TIERS.map((tier) => (
                <div
                  key={tier.name}
                  className={`flex flex-col justify-between rounded-xl border p-6 ${
                    tier.highlighted
                      ? "border-[#0F172A] bg-[#FAFAFA] dark:border-[#FAFAFA] dark:bg-[#09090B]"
                      : "border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                        {tier.name}
                      </h3>
                      {tier.badge && (
                        <span className="rounded-full border border-[#059669]/25 bg-[#059669]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#059669]">
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="text-3xl font-semibold tracking-tight tabular-nums text-[#09090B] dark:text-[#FAFAFA]">
                        {tier.price}
                      </span>
                      <span className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                        {tier.cadence}
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                      {tier.description}
                    </p>

                    <ul className="mt-6 space-y-2.5 border-t border-[#E4E4E7] pt-5 text-xs dark:border-[#27272A]">
                      {tier.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2 text-[#09090B] dark:text-[#FAFAFA]"
                        >
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]"
                            strokeWidth={1.5}
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={tier.ctaHref}
                    className={`mt-8 inline-flex h-9 w-full items-center justify-center rounded-md text-xs font-medium transition-colors duration-150 ${
                      tier.highlighted
                        ? "bg-[#0F172A] text-white hover:bg-[#1E293B] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
                        : "border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA] dark:hover:bg-[#27272A]"
                    }`}
                  >
                    {tier.ctaLabel}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA] py-8 dark:border-[#27272A] dark:bg-[#09090B]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark size="sm" />
            <span className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
              Multi-Tenant AI Customer Engagement Platform
            </span>
          </div>
          <div className="flex items-center gap-5 text-xs text-[#71717A] dark:text-[#A1A1AA]">
            <Link
              href="/login"
              className="transition-colors duration-150 hover:text-[#09090B] dark:hover:text-[#FAFAFA]"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="transition-colors duration-150 hover:text-[#09090B] dark:hover:text-[#FAFAFA]"
            >
              Create Workspace
            </Link>
            <span className="font-mono text-[11px]">© 2026 LeadPulse</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
