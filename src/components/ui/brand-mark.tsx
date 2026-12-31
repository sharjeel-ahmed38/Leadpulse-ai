import React from "react";

interface BrandMarkProps {
  showWordmark?: boolean;
  size?: "sm" | "md";
}

export function BrandMark({ showWordmark = true, size = "md" }: BrandMarkProps) {
  const iconBox = size === "sm" ? "h-6 w-6" : "h-7 w-7";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`relative inline-flex ${iconBox} items-center justify-center rounded-md border border-[#E4E4E7] bg-[#0F172A] text-white dark:border-[#27272A] dark:bg-[#FAFAFA] dark:text-[#09090B]`}
      >
        <svg
          viewBox="0 0 20 20"
          fill="none"
          className="h-3.5 w-3.5"
          aria-hidden="true"
        >
          <path
            d="M3 10.5H6.5L8.5 5.5L11.5 14.5L13.5 10.5H17"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full border border-white bg-[#059669] dark:border-[#09090B]" />
      </span>
      {showWordmark && (
        <span className="text-[15px] font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
          LeadPulse
        </span>
      )}
    </span>
  );
}
