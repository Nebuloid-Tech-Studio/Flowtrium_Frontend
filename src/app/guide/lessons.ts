export const roles = ["Everyone", "Owner", "Admin", "Manager", "Employee", "Freelancer"] as const;
export type GuideRole = (typeof roles)[number];

export type Lesson = {
  id: string;
  title: string;
  summary: string;
  category: string;
  minutes: number;
  path: string;
  href: string;
  roles: readonly GuideRole[];
  steps: { title: string; text: string }[];
  tip: string;
};

export const roleGuidance: Record<GuideRole, string> = {
  Everyone: "Follow the journey from your first sign-in to a finished project. Choose your role for a more focused reading list.",
  Owner: "Start with workspace setup and invitations, then explore project management and approvals. Organization settings and the Drive connection are managed by the Owner.",
  Admin: "Learn project workflows and workspace administration. Project settings are available to Admins. Actions throughout the app follow your assigned permissions.",
  Manager: "Set up the projects you manage, invite the people your role permits, assign work, and keep the review queue moving.",
  Employee: "Start with your assigned tasks. Learn to start work, share files, submit for review, and follow feedback. Project and Reports access follows your permissions.",
  Freelancer: "Focus on tasks assigned to you and projects shared with you. Freelancer and custom roles enter through the Employee-level experience with their configured permissions.",
};

export const lessons: Lesson[] = [
  {
    id: "getting-started", title: "Find your feet", category: "Getting started", minutes: 3,
    summary: "Sign in, find your dashboard, and make the workspace yours.",
    path: "Sign in → Dashboard → Settings", href: "/dashboard", roles,
    steps: [
      { title: "Activate your account", text: "New companies request access from the sign-up page. After approval, use the password-setup email. If you were invited to an existing workspace, use your invitation email to set up your account." },
      { title: "Sign in and look around", text: "Sign in with your email and password. Your role determines your dashboard and visible menus. Review assigned work, deadlines, project health, and pending approvals shown for your role." },
      { title: "Personalize your workspace", text: "Open Settings → General Settings to update your profile or change your password. Use Preferences for your personal options and Notification Settings to choose which notification types you receive." },
      { title: "Find something quickly", text: "Use global search in the top bar to find work you can access. The quick + Project and + Task actions appear when your permissions allow them." },
    ],
    tip: "Forgot your password? Use Forgot password? on the sign-in screen and follow the reset email.",
  },
  {
    id: "people", title: "Bring your team together", category: "Workspace setup", minutes: 4,
    summary: "Invite colleagues, choose roles, and understand team capacity.",
    path: "User Management → Users / Departments", href: "/user-management/users", roles: ["Owner", "Admin", "Manager"],
    steps: [
      { title: "Send an invitation", text: "Open User Management → Users and choose Invite Member. Enter an email and select one of the roles offered to you. The available roles reflect the server's rules for your account." },
      { title: "Check access deliberately", text: "Filter the Users list by role to find colleagues. Use Settings → Users & Permissions to manage the roles and permissions available to you. Custom roles can have different access to Projects and Reports." },
      { title: "Organize departments", text: "Open User Management → Departments to manage departments, their heads, and members as your permissions allow. Check team capacity to compare each person's hours against assigned work." },
      { title: "Add people to a project", text: "Open a project → Team. The Owner and that project's manager can add members as Member or Viewer and remove members. A task assignment can also give someone access to that task, including a Freelancer." },
    ],
    tip: "Organization settings belong to the Owner. Project settings are available to Owner and Admin. Users & Permissions is available to Owner, Admin, and Manager.",
  },
  {
    id: "projects", title: "Give your work a home", category: "Projects", minutes: 4,
    summary: "Create a project, build its team, and track the bigger picture.",
    path: "Projects → Project name", href: "/projects", roles: ["Owner", "Admin", "Manager"],
    steps: [
      { title: "Create your project", text: "Choose + Project when available. Enter the project details, priority, dates, and manager. The creating Manager, your chosen manager, or the organization's default provides the project's manager." },
      { title: "Explore the seven tabs", text: "Click the project name in the Projects table. Overview summarizes the work. Tasks, Files, Timeline, Activity, Team, and Approvals bring the project's day-to-day work into one place." },
      { title: "Plan and monitor", text: "Use Timeline to see deadlines and milestones. Check progress on Overview, use Activity for the project's history, and filter the Projects list by priority when you need to focus." },
      { title: "Keep the project current", text: "Use Edit project to update details. The Owner or the project's manager can change its status to Draft, Active, On hold, Delayed, Completed, or Archived. Include archived projects in the list to find and restore one." },
    ],
    tip: "Employees and Freelancers can explore projects shared with them when their role permits Projects access. Ask the project's manager for membership if work is missing.",
  },
  {
    id: "tasks", title: "Take a task to done", category: "Tasks", minutes: 5,
    summary: "Assign clear work, start it, and send the result for review.",
    path: "Tasks → Task name → Progress / Review Actions", href: "/tasks", roles,
    steps: [
      { title: "Create and assign", text: "If your permissions allow, choose + Task. Add a name, project, assignee, priority, and deadline, then create the task. New tasks and subtasks require a deadline. An existing deadline can be changed." },
      { title: "Start the work", text: "Open a task assigned to you. In the Progress card, choose Start work to move it to In Progress. Add subtasks if you need smaller steps. Assignees can add subtasks to their work." },
      { title: "Keep the context together", text: "Add attachments or live links to the task. Use comments for updates and @mention a colleague when you need their attention. They receive a mentioned-you notification." },
      { title: "Submit your result", text: "When ready, choose Submit For Review in Review Actions. The task moves to Under Review while the project's manager or Owner reviews it. Follow the review timeline and activity list for the decision." },
      { title: "Respond to feedback", text: "If a revision is requested, read the review comment, make the changes, choose Resume work when offered, and submit again. Approval completes the task. The Owner can reopen completed work with a comment." },
    ],
    tip: "Progress follows workflow stages. Starting work shows 40%, Under Review shows 80%, and completion shows 100%.",
  },
  {
    id: "approvals", title: "Review with clarity", category: "Approvals", minutes: 3,
    summary: "Find submissions, review designs, and give actionable feedback.",
    path: "Approvals or Project → Approvals", href: "/approvals", roles: ["Owner", "Admin", "Manager"],
    steps: [
      { title: "Open the review queue", text: "Use Approvals for work available to you, or open a project's Approvals tab for its pending tasks. The project's manager or Owner reviews submitted tasks. The actions offered follow the server's permission checks." },
      { title: "Inspect the submission", text: "Open the task and review its description, comments, attachments, and history. Design review supports image and PDF previews. Other file types have file-type icons and can be downloaded for inspection." },
      { title: "Make a decision", text: "Choose Approve to complete a task, or Request Revision and explain what the assignee should change. Follow the review history to see submissions and decisions in order." },
    ],
    tip: "People cannot approve their own tasks, with an exception for the Owner. Admin actions depend on the permissions offered for the specific work.",
  },
  {
    id: "files", title: "Keep every file in reach", category: "Files & Assets", minutes: 4,
    summary: "Upload, organize, find, and version the files behind your work.",
    path: "Files & Assets → Project", href: "/files-assets", roles,
    steps: [
      { title: "Open the right project", text: "Open Files & Assets, then a project. Project-level files appear above task folders. Upload a file here to share it with the project team, or attach it directly to a task. Preview and download files as needed." },
      { title: "Organize in folders", text: "Create a folder inside a project and move files into it. Folders are one level deep. Deleting a folder moves its files back to the project's top level." },
      { title: "Upload a new version", text: "Choose Upload new version on a file to keep its earlier versions. Lists show the newest version. Open version history to download any older version." },
      { title: "Search across work", text: "Use the Files & Assets search box to find file names across projects and tasks you can access. Open the matching result to continue working with the file." },
    ],
    tip: "Project members can upload and create folders. The Owner, project's manager, or original uploader or creator can rename, move, version, or delete their items. Folder and version features are recorded as local work awaiting deployment in WORK_COMPLETED.md.",
  },
  {
    id: "collaboration", title: "Stay in the loop", category: "Communication", minutes: 4,
    summary: "Use the calendar, Google Chat, and notifications to coordinate.",
    path: "Calendar · Messages · Notifications", href: "/calendar", roles,
    steps: [
      { title: "Plan from the calendar", text: "Open Calendar to see task and project deadlines, milestones, holidays, and connected Google Calendar events. Use event invitations when coordinating with others. On smaller screens, scroll sideways across the week." },
      { title: "Connect your Google services", text: "Open Settings → Integrations to check Calendar and Chat connections. If a card says needs attention, choose Reconnect. The Owner manages the organization's Drive connection. Other staff see its connection status." },
      { title: "Have the conversation", text: "Messages uses Google Chat for direct, group, and project conversations. Share files, images, and meeting links. If a personal chat requires a request, accept it in Google Chat before replying from Flowtrium." },
      { title: "Tune your notifications", text: "Use the bell or Notifications page for assignments, deadlines, mentions, review results, shared files, and project updates. Mute individual notification types in Settings → Notification Settings." },
    ],
    tip: "Messages needs the Google Chat app configured for the deployment and loads the latest 50 messages. Drive connection on the live site is awaiting Google's app verification according to the handover notes.",
  },
  {
    id: "reports", title: "See how work is moving", category: "Reports & activity", minutes: 3,
    summary: "Understand progress, catch delays, and export the current report.",
    path: "Reports · Activity Logs", href: "/reports", roles: ["Owner", "Admin", "Manager"],
    steps: [
      { title: "Read the reports", text: "Open Reports if your permissions allow. Review project progress, completed work, delayed projects, pending approvals, and team productivity over the last 30 days." },
      { title: "Export the view", text: "Choose Export CSV to save every section displayed on the Reports page. This export is part of the latest local handover work described in WORK_COMPLETED.md." },
      { title: "Trace a change", text: "Use Activity Logs to review sign-ins and changes to projects, tasks, files, approvals, and users. For context on one project, use that project's Activity tab." },
    ],
    tip: "Reports access follows role permissions. Employees or custom-role users with Reports permission can also use the report workflow.",
  },
  {
    id: "settings", title: "Set up a smoother workday", category: "Settings", minutes: 3,
    summary: "Configure personal preferences and your organization's defaults.",
    path: "Settings", href: "/settings", roles,
    steps: [
      { title: "Update personal settings", text: "Use General Settings for your profile and password, Preferences for personal options, and Notification Settings for notification types. Integrations holds your Google connection cards." },
      { title: "Configure the organization", text: "The Owner can open Organization Settings for company details, working schedules, holidays, timezone, date and time formats, and currency. Deadline calculations use the organization's timezone." },
      { title: "Check project defaults", text: "Owners and Admins can open Project settings for templates, statuses, defaults, and the Approval Workflow description. That page explains the enforced review process." },
      { title: "Get help", text: "Open Help & Support for FAQs and the configured support contact. When a support email is available, include your organization name and the action you were trying to complete." },
    ],
    tip: "A missing menu can reflect your role or permissions. Your workspace Owner can help confirm the access your work needs.",
  },
];

export const faqs = [
  { question: "Why is a project or task missing?", answer: "Check that you are signed into the correct workspace. Managers see projects they manage. Employees and Freelancers work with assigned tasks and projects shared with them, subject to role permissions. Ask the project's manager or Owner to check your membership or assignment." },
  { question: "Why can't I approve a submission?", answer: "The project's manager or Owner reviews submitted tasks. A task must be ready for review, and you need permission for that specific task. Self-approval is restricted to the Owner. Assignees can follow the result on their task page." },
  { question: "What happens when I delete a file folder?", answer: "The folder's files move to the project's top level. Use Upload new version to preserve a file's earlier revisions, and version history to download them. These features are in the latest local Files & Assets work." },
  { question: "Where are our files stored?", answer: "When the Owner has connected Google Drive, files use the organization's connected Drive. Otherwise Flowtrium stores them on the server. The handover notes record live Drive connection as awaiting Google verification. An expired connection may require the Owner to reconnect." },
  { question: "Why can't I send a Google Chat message?", answer: "Check Chat in Settings → Integrations and reconnect if prompted. For a personal conversation, open Google Chat and accept the request. In a space, check your permission to post. The deployment also needs its Google Chat app configured." },
  { question: "Will every feature in this guide be on the live site?", answer: "This guide follows WORK_COMPLETED.md through November 17, 2026, including local changes in sections 18 and 19. The document records the live deployment through October 28. Files, folders, versions, recent handover fixes, and browser-QA fixes require the corresponding deployment. Your workspace's availability depends on its deployed version." },
];
