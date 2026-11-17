/**
 * What each page of Flowtrium is for, and what its parts do. Read by the onboarding tour
 * (Settings > Guide > Start tour) and by the PDF guide, so the two always say the same thing.
 * Plain ASCII only: the PDF's built-in font has no curly quotes or arrows.
 */

export interface GuidePart {
  name: string;
  text: string;
}

export interface GuidePage {
  /** The page the tour opens for this step. */
  path: string;
  /** The menu entry it belongs to; the tour highlights it in the sidebar. */
  menuHref: string;
  title: string;
  intro: string;
  parts: GuidePart[];
}

export const GUIDE_PAGES: GuidePage[] = [
  {
    path: "/dashboard",
    menuHref: "/dashboard",
    title: "Dashboard",
    intro: "Your starting point: what needs your attention today.",
    parts: [
      { name: "Operational summary", text: "Today's counts at a glance: tasks due, overdue and under review, with project health and on-time delivery." },
      { name: "Stat cards", text: "Active projects, delayed projects and pending approvals for the work you can see." },
      { name: "Projects table", text: "Each project with its status, progress and deadline. Click a name to open the project." },
      { name: "Right-hand panels", text: "Upcoming deadlines, approvals waiting for a decision (with a Review button) and recent activity." },
      { name: "Top bar", text: "Search anything you can open (Ctrl+K), create a task with + Task, and open the bell for notifications. Projects are added from the Projects page." },
    ],
  },
  {
    path: "/projects",
    menuHref: "/projects",
    title: "Projects",
    intro: "Every project you can open, and the full picture of each one.",
    parts: [
      { name: "Project list", text: "Filter by priority, or show archived projects to find and restore one. Click a project name to open it." },
      { name: "Overview tab", text: "Description, status, manager, dates and progress: the share of the project's work that is finished." },
      { name: "Tasks, Files and Timeline tabs", text: "The project's tasks, its files, and its deadlines and milestones on a timeline." },
      { name: "Activity, Team and Approvals tabs", text: "What changed and who did it, the people on the project, and tasks waiting for review." },
      { name: "Status and edit", text: "The Owner or the project's manager can change the status (Draft, Active, On hold, Delayed, Completed, Archived) and edit details." },
    ],
  },
  {
    path: "/tasks",
    menuHref: "/tasks",
    title: "Tasks",
    intro: "All the work you can see, and where each task stands.",
    parts: [
      { name: "Task list", text: "Status, priority, deadline, assignee and progress for each task. Click a task to open it." },
      { name: "Add New Task", text: "Owners and Managers create tasks. Every new task needs a deadline; the person assigned joins the project's team." },
      { name: "Progress card", text: "On a task's page: how far along it is. The assignee clicks Start work to begin, or Resume work after a revision." },
      { name: "Submit for review", text: "When the work is done, the assignee submits it. The project's manager or the Owner approves it or requests a revision." },
      { name: "Comments, files and subtasks", text: "Type @ and a name to mention someone, attach files or live links, upload designs, and split the work into subtasks." },
    ],
  },
  {
    path: "/approvals",
    menuHref: "/approvals",
    title: "Approvals",
    intro: "Designs and deliverables waiting for a decision.",
    parts: [
      { name: "Counts and filters", text: "How many items are pending, approved or rejected, and which are due today or overdue." },
      { name: "Review a design", text: "Open an item to see it full size, pin comments on the image, then approve it or request changes." },
      { name: "For employees", text: "You see the designs you submitted and the decision on each one." },
    ],
  },
  {
    path: "/user-management/users",
    menuHref: "/user-management/users",
    title: "User Management",
    intro: "The people in your workspace and how they are organised.",
    parts: [
      { name: "Users", text: "Everyone in the workspace with their role and status. Filter by role, or invite a new member by email." },
      { name: "Roles", text: "Owners invite Managers and Employees; Managers invite Employees. Each role decides what a person can open." },
      { name: "Departments", text: "Group people into departments with a head, and check team capacity: each person's weekly hours against their work." },
    ],
  },
  {
    path: "/calendar",
    menuHref: "/calendar",
    title: "Calendar",
    intro: "Every date that matters in one place.",
    parts: [
      { name: "Deadlines and milestones", text: "Task deadlines, project deadlines and milestones you can see, always shown." },
      { name: "Holidays", text: "Company holidays set by the Owner appear on everyone's calendar." },
      { name: "Meetings", text: "Connect Google Calendar to see your meetings and create events that invite people." },
    ],
  },
  {
    path: "/messages",
    menuHref: "/messages",
    title: "Messages",
    intro: "Team conversations, through Google Chat.",
    parts: [
      { name: "Connect", text: "Connect your Google account once, ticking every permission Google asks for." },
      { name: "Chats and spaces", text: "Message one person or a group space, and share files in the conversation." },
      { name: "Unread messages", text: "A red count on Message in the menu, and a pop-up for new messages on other pages." },
    ],
  },
  {
    path: "/files-assets",
    menuHref: "/files-assets",
    title: "Files & Assets",
    intro: "Every file, organised by project and task.",
    parts: [
      { name: "Project folders", text: "Open a project to see its own files above its task folders, then open a task to see its files." },
      { name: "Project files", text: "Upload files, create folders, move files between them and upload a new version; older versions stay in the history." },
      { name: "Search", text: "Type part of a file name to find it across every project and task you can open." },
      { name: "Preview and download", text: "Click a file to preview images and PDFs, or download it." },
    ],
  },
  {
    path: "/activity-logs",
    menuHref: "/activity-logs",
    title: "Activity Logs",
    intro: "A record of who did what, and when.",
    parts: [
      { name: "Tabs", text: "All activity, task changes, project and team changes, or sign-ins." },
      { name: "Entries", text: "Each entry names the person, the action, the project or task, and the time." },
    ],
  },
  {
    path: "/reports",
    menuHref: "/reports",
    title: "Reports",
    intro: "How the work is going, in numbers.",
    parts: [
      { name: "Totals", text: "All tasks, completed, open and overdue, with the completion rate." },
      { name: "Breakdowns", text: "Tasks by status and priority, progress per project, and each person's workload." },
      { name: "Productivity and delays", text: "Tasks finished in the last 30 days and how many were on time, delayed projects, delayed tasks and pending approvals." },
      { name: "Export CSV", text: "Download every section of the report as a spreadsheet file." },
    ],
  },
  {
    path: "/notifications",
    menuHref: "/notifications",
    title: "Notifications",
    intro: "Everything that happened that concerns you.",
    parts: [
      { name: "List", text: "Assignments, mentions, review requests and decisions, deadline reminders, project updates and shared files." },
      { name: "Open and mark read", text: "Click a notification to open its task or project. Mark one or all as read." },
      { name: "Choose what you get", text: "Settings > Notification Settings switches each type on or off." },
    ],
  },
  {
    path: "/settings",
    menuHref: "/settings",
    title: "Settings",
    intro: "Your profile and how your workspace works.",
    parts: [
      { name: "General Settings", text: "Your profile and password." },
      { name: "Preferences and Notification Settings", text: "Your start page, calendar view, and which notifications you receive." },
      { name: "Integrations", text: "Google Drive, Calendar and Chat connections." },
      { name: "Guide", text: "Start this tour again or download the PDF guide." },
      { name: "Workspace settings", text: "The Owner manages the organization; the Owner and Admins manage project settings; Owners, Admins and Managers manage users and permissions." },
    ],
  },
  {
    path: "/help-support",
    menuHref: "/help-support",
    title: "Help & Support",
    intro: "Answers when you are stuck.",
    parts: [
      { name: "Common questions", text: "How invitations, approvals, files and notifications work." },
      { name: "Contact", text: "Who to write to when you need more help." },
    ],
  },
];

/** The task lifecycle, shown at the start of the PDF. */
export const WORKFLOW_STEPS: GuidePart[] = [
  { name: "Created and assigned", text: "An Owner or Manager creates the task with a deadline and assigns it." },
  { name: "In progress", text: "The assignee clicks Start work and adds files, links and comments." },
  { name: "Under review", text: "The assignee clicks Submit for review." },
  { name: "Approved or revision", text: "The project's manager or the Owner approves it, or requests a revision with a comment." },
  { name: "Completed", text: "An approved task is complete. A revised task goes back to the assignee to resume." },
];

/**
 * The pages this person can open, judged from their own menu: a page is included when the
 * sidebar has a link to it. The Dashboard and Settings are always included.
 */
export function pagesForCurrentUser(): GuidePage[] {
  if (typeof document === "undefined") return GUIDE_PAGES;
  const menu = document.querySelector("aside");
  if (!menu) return GUIDE_PAGES;
  return GUIDE_PAGES.filter((page) => {
    if (page.path === "/dashboard" || page.path === "/settings") return true;
    if (menu.querySelector(`a[href="${page.menuHref}"]`)) return true;
    // User Management sits in a fold-out group; its button carries the group's name.
    if (page.menuHref.startsWith("/user-management")) {
      return Array.from(menu.querySelectorAll("button")).some((b) => /user management/i.test(b.textContent ?? ""));
    }
    return false;
  });
}
