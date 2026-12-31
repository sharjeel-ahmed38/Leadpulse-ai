import React from "react";

export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-6 w-48 rounded bg-[#E4E4E7] dark:bg-[#27272A]" />
        <div className="h-4 w-80 rounded bg-[#E4E4E7] dark:bg-[#27272A]" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-24 rounded-lg border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#111113]"
          >
            <div className="h-3 w-24 rounded bg-[#E4E4E7] dark:bg-[#27272A]" />
            <div className="mt-4 h-7 w-16 rounded bg-[#E4E4E7] dark:bg-[#27272A]" />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-lg border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111113]" />
    </div>
  );
}
