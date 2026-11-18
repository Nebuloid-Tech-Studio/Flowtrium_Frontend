export interface ActivityLike {
  source?: "TASK" | "EVENT";
  action: string;
  details: Record<string, unknown> | null;
  subject?: string | null;
}

const TASK_ACTIONS: Record<string, string> = {
  CREATED: "Created the task",
  UPDATED: "Updated the task",
  STATUS_CHANGED: "Changed the status",
  ASSIGNED: "Assigned the task",
  COMMENT_ADDED: "Added a comment",
  ATTACHMENT_UPLOADED: "Uploaded a file",
  SUBTASK_CREATED: "Created a subtask",
  SUBTASK_COMPLETED: "Completed a subtask",
  OWNER_CHANGED: "Changed the assignee",
  PRIORITY_CHANGED: "Changed the priority",
  COMPLETED: "Completed the task",
  DELIVERABLE_UPLOADED: "Uploaded a design",
  DELIVERABLE_SUBMITTED: "Submitted a design",
  DELIVERABLE_APPROVED: "Approved a design",
  DELIVERABLE_REJECTED: "Rejected a design",
  DELIVERABLE_CHANGES_REQUESTED: "Requested design changes",
  DELIVERABLE_ANNOTATION_CREATED: "Commented on a design",
};

const PROJECT_STATUS: Record<string, string> = {
  DRAFT: "Draft",
  ACTIVE: "Active",
  ON_HOLD: "On hold",
  DELAYED: "Delayed",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

const FIELD_NAMES: Record<string, string> = {
  name: "name",
  description: "description",
  priority: "priority",
  managerId: "manager",
  startDate: "start date",
  endDate: "end date",
  deadline: "deadline",
  departmentId: "department",
  projectType: "type",
  visibility: "visibility",
};

/** A plain-English line for one activity entry, task or organization. */
export function describeActivity(log: ActivityLike): string {
  const d = log.details ?? {};
  if (log.source === "EVENT") {
    const subject = log.subject ? `"${log.subject}"` : "";
    switch (log.action) {
      case "ATTENDANCE_CHECKED_IN": return "Checked in through a registered device";
      case "ATTENDANCE_CHECKED_OUT": return "Checked out";
      case "ATTENDANCE_AUTO_CLOSED": return "Automatically closed the previous attendance session";
      case "ATTENDANCE_BREAK_STARTED": return "Started an attendance break";
      case "ATTENDANCE_BREAK_ENDED": return "Ended an attendance break";
      case "ATTENDANCE_ENTRY_REQUESTED": return "Asked for a manual attendance entry";
      case "ATTENDANCE_ENTRY_APPROVED": return "Approved a manual attendance entry";
      case "ATTENDANCE_ENTRY_REJECTED": return "Rejected a manual attendance entry";
      case "DEVICE_REGISTERED": return `Registered attendance device ${subject}`;
      case "DEVICE_UPDATED": return `Updated attendance device ${subject}`;
      case "DEVICE_REVOKED": return `Revoked attendance device ${subject}`;
      case "SIGNED_IN":
        return "Signed in";
      case "PROJECT_CREATED":
        return `Created the project ${subject}`;
      case "PROJECT_UPDATED": {
        const fields = Array.isArray(d.fields)
          ? (d.fields as string[]).map((f) => FIELD_NAMES[f] ?? f)
          : [];
        return fields.length
          ? `Changed the project's ${fields.join(", ")}`
          : "Edited the project";
      }
      case "PROJECT_STATUS_CHANGED":
        return `Changed the project status to ${PROJECT_STATUS[String(d.to)] ?? d.to}`;
      case "PROJECT_ARCHIVED":
        return "Archived the project";
      case "PROJECT_RESTORED":
        return "Restored the project";
      case "PROJECT_DELETED":
        return `Deleted the project ${subject}`;
      case "TASK_DELETED":
        return `Deleted the task ${subject}`;
      case "PROJECT_MEMBER_ADDED":
        return `Added ${log.subject ?? "someone"} to the project`;
      case "PROJECT_MEMBER_REMOVED":
        return `Removed ${log.subject ?? "someone"} from the project`;
      case "CO_MANAGER_ADDED":
        return `Added ${log.subject ?? "someone"} as a co-manager`;
      case "CO_MANAGER_UPDATED":
        return "Changed a co-manager's permissions";
      case "CO_MANAGER_REMOVED":
        return "Removed a co-manager";
      case "PROJECT_DELETION_REQUESTED":
        return `Asked the Owner to delete ${subject}`;
      case "PROJECT_DELETION_APPROVED":
        return `The Owner approved deleting ${subject}`;
      case "PROJECT_DELETION_REJECTED":
        return `The Owner rejected deleting ${subject}`;
      case "MILESTONE_ADDED":
        return `Added the milestone ${subject}`;
      case "MILESTONE_COMPLETED":
        return `Completed the milestone ${subject}`;
      case "MILESTONE_REOPENED":
        return `Reopened the milestone ${subject}`;
      case "MILESTONE_REMOVED":
        return `Removed the milestone ${subject}`;
      case "PROJECT_FILE_UPLOADED":
        return `Uploaded the file ${subject}`;
      case "PROJECT_FILE_REMOVED":
        return `Removed the file ${subject}`;
      case "PROJECT_FILE_VERSION_UPLOADED":
        return `Uploaded a new version of ${subject}`;
      case "PROJECT_FOLDER_CREATED":
        return `Created the folder ${subject}`;
      case "PROJECT_FOLDER_RENAMED":
        return `Renamed a folder to ${subject}`;
      case "PROJECT_FOLDER_REMOVED":
        return `Deleted the folder ${subject}`;
      default:
        return log.action;
    }
  }
  if (d.transition === "SUBMITTED_FOR_REVIEW") return "Submitted for review";
  if (d.transition === "APPROVED") return "Approved the task";
  if (d.transition === "REJECTED")
    return d.reopened ? "Reopened the task" : "Asked for a revision";
  if (log.action === "ATTACHMENT_UPLOADED" && d.attachmentType === "LINK") return "Added a link";
  if (log.action === "STATUS_CHANGED" && typeof d.toName === "string") {
    return `Changed the status to ${d.toName}`;
  }
  return TASK_ACTIONS[log.action] ?? log.action;
}
