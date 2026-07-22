export interface ProjectStatus {
  id: string;
  name: string;
  description: string | null;
  color: string;
  sortOrder: number;
  isDefault: boolean;
  isCompleted: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectStatusOption {
  id: string;
  name: string;
  color: string;
  isCompleted: boolean;
}

export interface UpdateStatusPayload {
  name?: string;
  description?: string | null;
  color?: string;
  sortOrder?: number;
  isDefault?: boolean;
  isCompleted?: boolean;
}

export interface ReorderStatusPayload {
  statuses: Array<{ id: string; sortOrder: number }>;
}
