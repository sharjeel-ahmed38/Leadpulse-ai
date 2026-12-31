import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ModulePlaceholderProps {
  title: string;
  phaseLabel: string;
  description: string;
  connections: Array<{ title: string; detail: string }>;
  ctaHref?: string;
  ctaLabel?: string;
  children?: React.ReactNode;
}

export function ModulePlaceholder({
  title,
  phaseLabel,
  description,
  connections,
  ctaHref = "/dashboard/bots",
  ctaLabel = "Open Bot Studio",
  children,
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-[#09090B] sm:text-2xl dark:text-[#FAFAFA]">
              {title}
            </h1>
            <span className="rounded-full border border-[#E4E4E7] bg-white px-2.5 py-0.5 font-mono text-[11px] text-[#71717A] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA]">
              {phaseLabel}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
            {description}
          </p>
        </div>

        <Link
          href={ctaHref}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#09090B] transition-colors duration-150 hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:hover:bg-[#18181B]"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Link>
      </div>

      {children}

      <div className="rounded-lg border border-[#E4E4E7] bg-white p-5 dark:border-[#27272A] dark:bg-[#111113]">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
          Connected Schema & Next-Phase Capabilities
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {connections.map((item) => (
            <div
              key={item.title}
              className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-4 dark:border-[#27272A] dark:bg-[#09090B]"
            >
              <p className="text-xs font-semibold text-[#09090B] dark:text-[#FAFAFA]">
                {item.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
