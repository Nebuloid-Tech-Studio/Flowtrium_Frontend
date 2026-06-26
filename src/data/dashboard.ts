export interface Project {
  id: number;
  name: string;
  manager: string;
  team: string;
  status: "on-track" | "at-risk" | "delayed" | "on-hold";
  progress: number;
  deadline: string;
  priority: "high" | "medium" | "low";
  files: number;
}

export interface OperationalItem {
  id: number;
  date: string;
  projectName: string;
  category: string;
  daysLeft: number;
}

export interface Approval {
  id: number;
  project: string;
  requester: string;
  type: string;
  date: string;
}

export interface Activity {
  id: number;
  user: string;
  initials: string;
  action: string;
  target: string;
  time: string;
}

export const projects: Project[] = [
  {
    id: 1,
    name: "Project Alpha",
    manager: "Akshay Kharbanda",
    team: "Design Team",
    status: "on-track",
    progress: 75,
    deadline: "2026-07-15",
    priority: "high",
    files: 12,
  },
  {
    id: 2,
    name: "Retail UI",
    manager: "Riya Sharma",
    team: "UI/UX Team",
    status: "delayed",
    progress: 45,
    deadline: "2026-06-30",
    priority: "high",
    files: 8,
  },
  {
    id: 3,
    name: "Mobile App v2",
    manager: "Vikram Singh",
    team: "Mobile Team",
    status: "at-risk",
    progress: 60,
    deadline: "2026-08-01",
    priority: "medium",
    files: 15,
  },
  {
    id: 4,
    name: "Admin Portal",
    manager: "Priya Patel",
    team: "Backend Team",
    status: "on-track",
    progress: 90,
    deadline: "2026-06-20",
    priority: "low",
    files: 6,
  },
  {
    id: 5,
    name: "Customer Dashboard",
    manager: "Arjun Mehta",
    team: "Frontend Team",
    status: "on-hold",
    progress: 30,
    deadline: "2026-09-10",
    priority: "medium",
    files: 4,
  },
  {
    id: 6,
    name: "Payment Integration",
    manager: "Neha Gupta",
    team: "Fintech Team",
    status: "at-risk",
    progress: 55,
    deadline: "2026-07-05",
    priority: "high",
    files: 9,
  },
  {
    id: 7,
    name: "Analytics Engine",
    manager: "Rahul Verma",
    team: "Data Team",
    status: "on-track",
    progress: 80,
    deadline: "2026-07-25",
    priority: "medium",
    files: 11,
  },
  {
    id: 8,
    name: "Notification System",
    manager: "Sneha Kapoor",
    team: "Backend Team",
    status: "delayed",
    progress: 35,
    deadline: "2026-06-25",
    priority: "high",
    files: 5,
  },
  {
    id: 9,
    name: "Landing Page Redesign",
    manager: "Ankit Joshi",
    team: "Design Team",
    status: "on-track",
    progress: 95,
    deadline: "2026-06-18",
    priority: "low",
    files: 7,
  },
  {
    id: 10,
    name: "API Gateway",
    manager: "Deepak Yadav",
    team: "Infra Team",
    status: "on-hold",
    progress: 20,
    deadline: "2026-10-01",
    priority: "medium",
    files: 3,
  },
];

export const operationalItems: OperationalItem[] = [
  {
    id: 1,
    date: "2026-06-18",
    projectName: "Project Alpha",
    category: "Milestone",
    daysLeft: 0,
  },
  {
    id: 2,
    date: "2026-06-20",
    projectName: "Admin Portal",
    category: "Delivery",
    daysLeft: 2,
  },
  {
    id: 3,
    date: "2026-06-25",
    projectName: "Notification System",
    category: "Review",
    daysLeft: 7,
  },
  {
    id: 4,
    date: "2026-06-30",
    projectName: "Retail UI",
    category: "Deadline",
    daysLeft: 12,
  },
];

export const pendingApprovals: Approval[] = [
  {
    id: 1,
    project: "Mobile App v2",
    requester: "Vikram Singh",
    type: "Budget Approval",
    date: "2 hours ago",
  },
  {
    id: 2,
    project: "Payment Integration",
    requester: "Neha Gupta",
    type: "Design Sign-off",
    date: "5 hours ago",
  },
  {
    id: 3,
    project: "Analytics Engine",
    requester: "Rahul Verma",
    type: "Scope Change",
    date: "1 day ago",
  },
  {
    id: 4,
    project: "Project Alpha",
    requester: "Riya Sharma",
    type: "Resource Request",
    date: "2 days ago",
  },
  {
    id: 5,
    project: "API Gateway",
    requester: "Deepak Yadav",
    type: "Architecture Review",
    date: "3 days ago",
  },
];

export const recentActivities: Activity[] = [
  {
    id: 1,
    user: "Riya Sharma",
    initials: "RS",
    action: "uploaded a file",
    target: "Retail UI",
    time: "10 min ago",
  },
  {
    id: 2,
    user: "Vikram Singh",
    initials: "VS",
    action: "updated task status",
    target: "Mobile App v2",
    time: "25 min ago",
  },
  {
    id: 3,
    user: "Priya Patel",
    initials: "PP",
    action: "commented on",
    target: "Admin Portal",
    time: "1 hour ago",
  },
  {
    id: 4,
    user: "Arjun Mehta",
    initials: "AM",
    action: "created a new task",
    target: "Customer Dashboard",
    time: "2 hours ago",
  },
  {
    id: 5,
    user: "Neha Gupta",
    initials: "NG",
    action: "approved",
    target: "Payment Integration",
    time: "3 hours ago",
  },
  {
    id: 6,
    user: "Rahul Verma",
    initials: "RV",
    action: "submitted a report",
    target: "Analytics Engine",
    time: "5 hours ago",
  },
  {
    id: 7,
    user: "Sneha Kapoor",
    initials: "SK",
    action: "joined",
    target: "Notification System",
    time: "1 day ago",
  },
];
