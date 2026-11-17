export type WorkMode = "WFO" | "WFH" | "ON_SITE";
export type DeviceType = "DESKTOP" | "MOBILE" | "KIOSK";

export interface AttendanceSession {
  id: string;
  employeeId: number;
  employee: { id: number; name: string; email: string };
  agent: { id: string; name: string; deviceType: DeviceType } | null;
  workMode: WorkMode;
  startedAt: string;
  endedAt: string | null;
  notes: string | null;
  status: "WORKING" | "ON_BREAK" | "CHECKED_OUT";
  breaks: {
    id: string;
    startedAt: string;
    endedAt: string | null;
    reason: string | null;
  }[];
  workedSeconds: number;
  breakSeconds: number;
  elapsedSeconds: number;
}

export interface AttendanceHistory {
  sessions: AttendanceSession[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface AttendanceSummary {
  employees: {
    employeeId: number;
    name: string;
    sessionCount: number;
    workedSeconds: number;
    breakSeconds: number;
    activeSessions: number;
  }[];
}

export interface DeviceAgent {
  id: string;
  name: string;
  agentKey: string;
  deviceType: DeviceType;
  isActive: boolean;
  revokedAt: string | null;
  lastSeenAt: string | null;
  lastIp: string | null;
  createdAt: string;
}

export interface AttendanceFilters {
  from: string;
  to: string;
  page: number;
  limit: number;
  employeeId?: number;
}
