"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { signupSchema } from "@/lib/validations/auth";
import { BrandMark } from "@/components/ui/brand-mark";
import { ThemeToggle } from "@/components/providers/theme-provider";
import { useToast } from "@/components/providers/toast-provider";
import { AuthProofPanel } from "@/components/auth/auth-proof-panel";

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [fullName, setFullName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{
    fullName?: string;
    workspaceName?: string;
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const parsed = signupSchema.safeParse({
      fullName,
      workspaceName,
      email,
      password,
    });

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        fullName: fieldErrors.fullName?.[0],
        workspaceName: fieldErrors.workspaceName?.[0],
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      });
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            full_name: parsed.data.fullName,
            workspace_name: parsed.data.workspaceName,
          },
        },
      });

      if (error) {
        setFormError(error.message);
        toast({
          type: "error",
          title: "Registration failed",
          description: error.message,
        });
        setSubmitting(false);
        return;
      }

      if (data.session) {
        await fetch("/api/workspaces/bootstrap", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ workspaceName: parsed.data.workspaceName }),
        });

        toast({
          type: "success",
          title: "Workspace created",
          description: `${parsed.data.workspaceName} is ready.`,
        });
        router.push("/dashboard");
        router.refresh();
      } else {
        toast({
          type: "info",
          title: "Check your email",
          description: "Confirm your address to finish creating your workspace.",
        });
        router.push("/login");
      }
    } catch {
      setFormError("Unable to create workspace. Please try again.");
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

        <div className="mx-auto w-full max-w-sm py-10">
          <div className="mb-7">
            <h1 className="text-2xl font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
              Create your workspace
            </h1>
            <p className="mt-1.5 text-sm text-[#71717A] dark:text-[#A1A1AA]">
              Provision an isolated tenant with your first AI concierge bot.
            </p>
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
                htmlFor="fullName"
                className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
              >
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jordan Taylor"
                className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#71717A]/70 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15 dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:focus:border-[#FAFAFA] dark:focus:ring-[#FAFAFA]/15"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="workspaceName"
                className="block text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]"
              >
                Workspace / Company name
              </label>
              <input
                id="workspaceName"
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                placeholder="Northstar Clinic"
                className="mt-1.5 h-9 w-full rounded-md border border-[#E4E4E7] bg-white px-3 text-sm text-[#09090B] placeholder:text-[#71717A]/70 focus:border-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#0F172A]/15 dark:border-[#27272A] dark:bg-[#111113] dark:text-[#FAFAFA] dark:focus:border-[#FAFAFA] dark:focus:ring-[#FAFAFA]/15"
              />
              {errors.workspaceName && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.workspaceName}
                </p>
              )}
            </div>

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
                placeholder="jordan@northstar.com"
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
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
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
                  <span>Creating workspace...</span>
                </>
              ) : (
                <span>Create Free Workspace</span>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#71717A] dark:text-[#A1A1AA]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[#09090B] underline underline-offset-4 hover:text-[#0F172A] dark:text-[#FAFAFA]"
            >
              Sign in
            </Link>
          </p>
        </div>

        <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
          Starter plan includes 1 active bot, 50 indexed pages, and CRM sync.
        </div>
      </div>

      <AuthProofPanel />
    </div>
  );
}
