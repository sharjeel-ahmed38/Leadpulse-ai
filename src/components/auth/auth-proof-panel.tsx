import React from "react";
import { Check, FileText, CalendarCheck2, ShieldCheck } from "lucide-react";

export function AuthProofPanel() {
  return (
    <div className="hidden flex-col justify-between border-l border-[#E4E4E7] bg-[#F4F4F5]/60 p-10 lg:flex dark:border-[#27272A] dark:bg-[#111113]">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-wider text-[#71717A] dark:text-[#A1A1AA]">
          Live Workflow Proof
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-2.5 py-0.5 text-xs font-medium text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#FAFAFA]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
          Verified Citation Mode
        </span>
      </div>

      <div className="mx-auto my-auto w-full max-w-md space-y-4">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5 shadow-xs dark:border-[#27272A] dark:bg-[#09090B]">
          <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
            <div>
              <p className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                Conversation #LP-4092
              </p>
              <p className="text-sm font-semibold tracking-tight text-[#09090B] dark:text-[#FAFAFA]">
                Apex Dental Concierge
              </p>
            </div>
            <span className="rounded border border-[#059669]/25 bg-[#059669]/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#059669]">
              score: 94
            </span>
          </div>

          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-md bg-[#F4F4F5] px-3 py-2 text-[#09090B] dark:bg-[#18181B] dark:text-[#FAFAFA]">
              Do you accept Delta Dental PPO for Invisalign consultations?
            </div>

            <div className="rounded-md border border-[#E4E4E7] bg-white p-3 dark:border-[#27272A] dark:bg-[#111113]">
              <p className="leading-relaxed text-[#09090B] dark:text-[#FAFAFA]">
                Yes. Apex Dental accepts Delta Dental PPO and includes a
                complimentary 3D iTero scan during your initial consultation.
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] text-[#71717A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
                  <FileText className="h-3 w-3" strokeWidth={1.5} />
                  insurance-policy.html
                </span>
                <span className="inline-flex items-center gap-1 rounded border border-[#059669]/25 bg-[#059669]/10 px-2 py-0.5 text-[11px] font-medium text-[#059669]">
                  <CalendarCheck2 className="h-3 w-3" strokeWidth={1.5} />
                  Thu 14:00 Confirmed
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
            <div>
              <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                Stage
              </p>
              <p className="text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
                Booked
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                Intent
              </p>
              <p className="text-xs font-medium text-[#09090B] dark:text-[#FAFAFA]">
                Invisalign
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                Webhook
              </p>
              <p className="font-mono text-xs font-medium text-[#059669]">
                200 OK
              </p>
            </div>
          </div>
        </div>

        <ul className="space-y-2 text-xs text-[#71717A] dark:text-[#A1A1AA]">
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-[#059669]" strokeWidth={1.5} />
            <span>Tenant-isolated PostgreSQL + pgvector knowledge retrieval</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-[#059669]" strokeWidth={1.5} />
            <span>Role-based access control for Owners, Agents, and Viewers</span>
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" strokeWidth={1.5} />
            <span>Deterministic slot validation with real-time team handoff</span>
          </li>
        </ul>
      </div>

      <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
        LeadPulse Multi-Tenant SaaS Platform
      </p>
    </div>
  );
}
