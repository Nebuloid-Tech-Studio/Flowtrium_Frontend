// UNTESTED. The one switch for the Help & Support ticket interface (customer page and Super Admin tab).
//
// OFF by default. It turns on only when NEXT_PUBLIC_SUPPORT_TICKETS_ENABLED is exactly "true" at build time.
// While it is off, the Help & Support page shows only the FAQs, contact card and policies, the Super Admin
// Help & Support tab and its sidebar entry are absent, and nothing here calls the /support or /admin/support
// endpoints. Turn it on only after the backend activation steps in D:/Flowtrium/guide/help-support-tickets-ui.md
// are complete, because those endpoints do not exist until then.
export const SUPPORT_TICKETS_ENABLED = process.env.NEXT_PUBLIC_SUPPORT_TICKETS_ENABLED === "true";
