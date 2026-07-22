export interface ApprovalWorkflow {
  id: string;
  organizationId: string;
  approvalRequiredBeforeCompletion: boolean;
  multiLevelApproval: boolean;
  managerApprovalRequired: boolean;
  ownerApprovalRequired: boolean;
  autoNotifyManager: boolean;
  autoNotifyAdmin: boolean;
  createdBy: number | null;
  updatedBy: number | null;
  createdAt: string;
  updatedAt: string;
}

export type ApprovalWorkflowField =
  | "approvalRequiredBeforeCompletion"
  | "multiLevelApproval"
  | "autoNotifyManager"
  | "autoNotifyAdmin";
