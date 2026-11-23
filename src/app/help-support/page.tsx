"use client";

import { ChevronDown, LifeBuoy, Mail } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import PageHeader from "@/components/navigation/PageHeader";
import MySupportTickets from "@/components/support/MySupportTickets";
import { SUPPORT_TICKETS_ENABLED } from "@/lib/support-activation";
import { decodeAccessToken } from "@/lib/utils";

// The address people should write to for help, set as NEXT_PUBLIC_SUPPORT_EMAIL in the
// frontend environment. Until it is set, people are pointed to their workspace Owner instead.
const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() ?? "";

const FAQS: { question: string; answer: string }[] = [
  {
    question: "How do I add people to my organization?",
    answer:
      "Go to User Management, then Users, and click Invite Member. Owners can invite Managers and Employees; Managers can invite Employees. The person gets an email with a link to set their name and password.",
  },
  {
    question: "How does a task get approved?",
    answer:
      "The person assigned to the task clicks Submit For Review. The project's Manager or the Owner then approves or rejects it. An approval completes the task. The Owner can reopen a completed task with a comment, which sends it back for changes.",
  },
  {
    question: "Where are uploaded files stored?",
    answer:
      "If the Owner has connected Google Drive in Settings, Integrations, files go to that Drive, in a folder for each project and task. Otherwise they are stored by Flowtrium. Either way, files stay with the organization when someone leaves.",
  },
  {
    question: "Why can't I see a project or a task?",
    answer:
      "Managers see the projects they manage, and Employees see the tasks assigned to them and the projects they are a member of. Ask your Manager or Owner to add you to the project.",
  },
  {
    question: "How do I set my company's holidays and working days?",
    answer:
      "The Owner can set these in Settings, Organization Settings, under Working Schedule and Holidays.",
  },
  {
    question: "I can't reply in Messages. What should I do?",
    answer:
      "Messages uses Google Chat. If a colleague started the chat, open Google Chat once and accept their request; after that you can reply from Flowtrium.",
  },
  {
    question: "How do I change my name, email or phone number?",
    answer: "Go to Settings, General Settings, Personal Profile.",
  },
];

export default function HelpSupportPage() {
  // The Owner is the one others are pointed to, so they get a different line.
  const [isOwner, setIsOwner] = useState(false);
  useEffect(() => {
    setIsOwner(decodeAccessToken()?.role === "OWNER");
  }, []);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Help & Support"
        subtitle="Answers to common questions, and how to reach us."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
          <h3 className="mb-4 text-[16px] font-semibold text-[#111827]">
            Frequently asked questions
          </h3>
          <div className="divide-y divide-[#E5E7EB]">
            {FAQS.map((faq, index) => {
              const open = openIndex === index;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(open ? null : index)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left"
                  >
                    <span className="text-[14px] font-medium text-[#111827]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6B7280] transition-transform ${open ? "rotate-180" : ""}`}
                    />
                  </button>
                  {open && (
                    <p className="pb-4 text-[13px] leading-relaxed text-[#6B7280]">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#EEF2FF]">
              <LifeBuoy className="h-5 w-5 text-[#4F46E5]" />
            </div>
            <h3 className="text-[15px] font-semibold text-[#111827]">
              Still need help?
            </h3>
            <p className="mt-1 text-[13px] leading-relaxed text-[#6B7280]">
              Write to us and include your organization name and what you were
              trying to do.
            </p>
            {SUPPORT_EMAIL ? (
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#030526] px-4 text-[13px] font-medium text-white hover:bg-[#0a0f3a]"
              >
                <Mail className="h-4 w-4" />
                {SUPPORT_EMAIL}
              </a>
            ) : (
              <p className="mt-4 text-[13px] text-[#6B7280]">
                {isOwner
                  ? "A support address has not been set up yet. Contact your Flowtrium provider."
                  : "Contact your workspace Owner for help."}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
            <h3 className="text-[15px] font-semibold text-[#111827]">
              Policies
            </h3>
            <div className="mt-3 flex flex-col gap-2 text-[13px]">
              <Link
                href="/privacy-policy"
                className="font-medium text-[#5665F8] hover:underline"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-and-conditions"
                className="font-medium text-[#5665F8] hover:underline"
              >
                Terms and Conditions
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Support tickets. Rendered (and its requests made) only once SUPPORT_TICKETS_ENABLED is switched on after
          the backend is activated; until then nothing here exists and no /support endpoint is called. */}
      {SUPPORT_TICKETS_ENABLED && <MySupportTickets />}
    </div>
  );
}
