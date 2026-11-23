// UNTESTED and NOT ACTIVE (Step 9). These WorkZen questions are NOT on the Help & Support page yet. The live page
// keeps its own seven questions. When the support activation is approved, the page appends these after them.

export interface HelpFaq {
  question: string;
  answer: string;
}

export const WORKZEN_FAQS: HelpFaq[] = [
  {
    question: "What does WorkZen + Attendance include?",
    answer:
      "WorkZen + Attendance is a paid add-on for your organization. It adds attendance tracking from WorkZen, leave management, holiday calendars, attendance corrections, and team attendance reports. Flowtrium enables it for each organization.",
  },
  {
    question: "How do I request WorkZen access?",
    answer:
      "The organization Owner can request WorkZen + Attendance from the Work & Time area or from the WorkZen card in Settings > Integrations. Flowtrium reviews each request, and nothing is enabled until it is approved.",
  },
  {
    question: "Why don't I see Work & Time in the sidebar?",
    answer:
      "Work & Time appears only when WorkZen + Attendance is enabled for your organization. If your organization does not have it, the section is hidden. Ask your organization Owner to request access.",
  },
];
