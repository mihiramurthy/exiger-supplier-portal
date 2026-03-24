export type SortField = "task" | "company" | "dueDate" | "status";
export type SortOrder = "ascending" | "descending" | null;
export type TaskData = {
  id: string;
  task: string;
  company: string;
  dueDate: string;
  status: "pending" | "in-progress" | "completed" | "not started";
};
