"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";

interface DemoButtonProps {
  label?: string;
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  className?: string;
  showArrow?: boolean;
}

export function DemoButton({
  label = "Try Live Demo",
  variant = "primary",
  size = "md",
  className = "",
  showArrow = true,
}: DemoButtonProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleStartDemo() {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        toast({
          type: "error",
          title: "Demo workspace unavailable",
          description: data.error ?? "Please verify Supabase configuration.",
        });
        setLoading(false);
        return;
      }

      toast({
        type: "success",
        title: "Demo workspace ready",
        description: "Signed into Apex Dental & Aesthetics.",
      });
      router.push(data.redirectTo ?? "/dashboard");
      router.refresh();
    } catch {
      toast({
        type: "error",
        title: "Connection error",
        description: "Could not start the demo session. Please try again.",
      });
      setLoading(false);
    }
  }

  const sizeStyles =
    size === "sm"
      ? "h-8 px-3 text-xs"
      : size === "lg"
      ? "h-11 px-5 text-sm"
      : "h-9 px-4 text-sm";

  const variantStyles =
    variant === "primary"
      ? "bg-[#0F172A] text-white hover:bg-[#1E293B] dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
      : "border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:hover:bg-[#18181B]";

  return (
    <button
      type="button"
      onClick={handleStartDemo}
      disabled={loading}
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A]/25 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-[#FAFAFA]/25 ${sizeStyles} ${variantStyles} ${className}`}
    >
      {loading ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
          <span>Provisioning Demo...</span>
        </>
      ) : (
        <>
          <span>{label}</span>
          {showArrow && <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />}
        </>
      )}
    </button>
  );
}
