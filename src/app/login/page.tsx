"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validations/auth";
import { BrandMark } from "@/components/ui/brand-mark";
import { ThemeToggle } from "@/components/providers/theme-provider";
import { useToast } from "@/components/providers/toast-provider";
import { DemoButton } from "@/components/auth/demo-button";
import { AuthProofPanel } from "@/components/auth/auth-proof-panel";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      });
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error) {
        setFormError(error.message);
        toast({
          type: "error",
          title: "Sign in failed",
          description: error.message,
        });
        setSubmitting(false);
        return;
      }

      // Ensure default workspace exists if user didn't have one yet
      await fetch("/api/workspaces/bootstrap", { method: "POST" });

      toast({
        type: "success",
        title: "Signed in",
        description: "Redirecting to your workspace...",
      });
      router.push("/dashboard");
      router.refresh();
    } catch {
      setFormError("Unable to complete sign in. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-between bg-[#FAFAFA] px-6 py-8 sm:px-12 dark:bg-[#09090B]">
        <div className="flex items-center justify-between">
          <Link href="/" className="focus-visible:outline-none">
            <BrandMark />
          </Link>
          <ThemeToggle />
        </div>

        <div className="mx-auto w-full max-w-sm py-12">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
              Sign in to LeadPulse
            </h1>
            <p className="mt-1.5 text-sm text-[#71717A] dark:text-[#A1A1AA]">
              Access your bots, lead pipeline, and live customer inbox.
            </p>
          </div>

          <div className="mb-6 rounded-lg border border-[#E4E4E7] bg-white p-4 dark:border-[#27272A] dark:bg-[#111113]">
            <p className="text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
              Evaluating LeadPulse?
            </p>
            <p className="mt-0.5 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              Launch a pre-seeded clinic workspace with one click.
            </p>
            <DemoButton
              label="Try Live Demo"
              size="sm"
              className="mt-3 w-full"
            />
          </div>

          <div className="relative mb-6 flex items-center">
            <div className="grow border-t border-[#E4E4E7] dark:border-[#27272A]" />
            <span className="mx-3 shrink font-mono text-[11px] uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
              or sign in with email
            </span>
            <div className="grow border-t border-[#E4E4E7] dark:border-[#27272A]" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
              >
                {formError}
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
              >
                Work email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@company.com"
                className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#71717A]/70 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15 dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:focus:border-[#FAFAFA] dark:focus:ring-[#FAFAFA]/15"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#71717A]/70 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15 dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:focus:border-[#FAFAFA] dark:focus:ring-[#FAFAFA]/15"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-[#0F172A] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1E293B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A]/25 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#FAFAFA] dark:text-[#09090B] dark:hover:bg-[#E4E4E7]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign in</span>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#71717A] dark:text-[#A1A1AA]">
            Need a new workspace?{" "}
            <Link
              href="/signup"
              className="font-medium text-[#09090B] underline underline-offset-4 hover:text-[#0F172A] dark:text-[#FAFAFA]"
            >
              Create free workspace
            </Link>
          </p>
        </div>

        <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
          Protected by Supabase Auth & row-level tenant isolation.
        </div>
      </div>

      <AuthProofPanel />
    </div>
  );
}
