export type AnalyticsTaskStatus = "todo" | "in-progress" | "done" | "blocked";
export type AnalyticsTaskPriority = "Critical" | "High" | "Medium" | "Low";
export type AnalyticsTaskOwner = "mine" | "group";

export type AnalyticsTaskRecord = {
  id: string;
  companyId?: string;
  title: string;
  detail: string;
  priority: AnalyticsTaskPriority;
  labels: string[];
  groupId: string;
  assigneeInitials: string;
  assigneeName: string;
  dueLabel: string;
  status: AnalyticsTaskStatus;
  group: string;
  owner: AnalyticsTaskOwner;
  completedAt?: string;
};

export const workAnalyticsTaskRecordsStorageKey = "supplier-portal-work-analytics-task-records-v1";
export const workAnalyticsUpdatedEventName = "supplier-portal-work-analytics-updated";
export const workTaskArchiveWindowMs = 14 * 24 * 60 * 60 * 1000;
export const workTaskDueReferenceDate = new Date("2026-03-27T12:00:00");

const analyticsTaskStatuses: AnalyticsTaskStatus[] = ["todo", "in-progress", "done", "blocked"];
const analyticsTaskPriorities: AnalyticsTaskPriority[] = ["Critical", "High", "Medium", "Low"];
const analyticsTaskOwners: AnalyticsTaskOwner[] = ["mine", "group"];

export function persistAnalyticsTaskRecords(tasks: AnalyticsTaskRecord[]) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(workAnalyticsTaskRecordsStorageKey, JSON.stringify(tasks));
    window.dispatchEvent(new CustomEvent(workAnalyticsUpdatedEventName));
  } catch {
    // Ignore local storage persistence failures and keep the in-memory state.
  }
}

export function readAnalyticsTaskRecords() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const rawValue = window.localStorage.getItem(workAnalyticsTaskRecordsStorageKey);

    if (!rawValue) {
      return null;
    }

    const parsedValue = JSON.parse(rawValue) as unknown;

    if (!Array.isArray(parsedValue)) {
      return null;
    }

    return parsedValue.filter((task): task is AnalyticsTaskRecord => {
      if (!task || typeof task !== "object") {
        return false;
      }

      const candidateTask = task as Partial<AnalyticsTaskRecord>;

      return (
        typeof candidateTask.id === "string" &&
        typeof candidateTask.title === "string" &&
        typeof candidateTask.detail === "string" &&
        analyticsTaskPriorities.includes(candidateTask.priority as AnalyticsTaskPriority) &&
        Array.isArray(candidateTask.labels) &&
        candidateTask.labels.every((label) => typeof label === "string") &&
        typeof candidateTask.groupId === "string" &&
        typeof candidateTask.assigneeInitials === "string" &&
        typeof candidateTask.assigneeName === "string" &&
        typeof candidateTask.dueLabel === "string" &&
        analyticsTaskStatuses.includes(candidateTask.status as AnalyticsTaskStatus) &&
        typeof candidateTask.group === "string" &&
        analyticsTaskOwners.includes(candidateTask.owner as AnalyticsTaskOwner) &&
        (candidateTask.companyId === undefined || typeof candidateTask.companyId === "string") &&
        (candidateTask.completedAt === undefined || typeof candidateTask.completedAt === "string")
      );
    });
  } catch {
    return null;
  }
}

export function getAnalyticsTaskDueDate(task: Pick<AnalyticsTaskRecord, "dueLabel">) {
  switch (task.dueLabel) {
    case "Today 2:15":
      return new Date("2026-03-27T14:15:00");
    case "Fri 10:22":
      return new Date("2026-03-27T10:22:00");
    case "Mon 9:00":
      return new Date("2026-03-30T09:00:00");
    default: {
      const [month, day, year] = task.dueLabel.split("/");

      if (!month || !day || !year) {
        return null;
      }

      const parsedDate = new Date(
        `${year.padStart(4, "0")}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T17:00:00`
      );

      return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
    }
  }
}

export function getAnalyticsTaskCompletedTimestamp(task: Pick<AnalyticsTaskRecord, "completedAt">) {
  if (!task.completedAt) {
    return null;
  }

  const parsedDate = new Date(task.completedAt);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

export function isArchivedAnalyticsTask(
  task: Pick<AnalyticsTaskRecord, "status" | "completedAt">,
  referenceTimestamp = Date.now()
) {
  if (task.status !== "done") {
    return false;
  }

  const completedTimestamp = getAnalyticsTaskCompletedTimestamp(task);
  if (!completedTimestamp) {
    return false;
  }

  return referenceTimestamp - completedTimestamp.getTime() >= workTaskArchiveWindowMs;
}
