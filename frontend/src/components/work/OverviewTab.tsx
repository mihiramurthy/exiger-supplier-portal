import * as React from "react";
import { useState, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import type { WorkTask, TaskStatus, TaskPriority } from "./tasks/TaskCard";

// Mock data for tasks
const yourTasks: WorkTask[] = [
  {
    id: "mine-1",
    companyId: "DEFAULT",
    title: "Review vendor compliance documents",
    detail: "Complete the quarterly compliance review for TechCorp Inc.",
    priority: "High",
    labels: ["compliance", "quarterly"],
    groupId: "1",
    assigneeInitials: "JD",
    assigneeName: "John Doe",
    dueLabel: "Due tomorrow",
    status: "pending",
    group: "Risk & Compliance",
    owner: "mine",
  },
  {
    id: "mine-2",
    companyId: "DEFAULT",
    title: "Update supplier questionnaire",
    detail: "Review and update the supplier onboarding questionnaire template",
    priority: "Medium",
    labels: ["onboarding", "template"],
    groupId: "2",
    assigneeInitials: "JD",
    assigneeName: "John Doe",
    dueLabel: "Due in 3 days",
    status: "in-progress",
    group: "Procurement",
    owner: "mine",
  },
  {
    id: "mine-3",
    companyId: "DEFAULT",
    title: "Legal agreement review",
    detail: "Review the NDA agreement for the new partnership",
    priority: "Critical",
    labels: ["legal", "nda"],
    groupId: "3",
    assigneeInitials: "JD",
    assigneeName: "John Doe",
    dueLabel: "Due today",
    status: "pending",
    group: "Legal",
    owner: "mine",
  },
];

function getStatusClasses(status: TaskStatus) {
  switch (status) {
    case "pending":
      return "border-slate-200 bg-slate-100/80 text-slate-700 dark:border-slate-500/30 dark:bg-slate-500/15 dark:text-slate-200";
    case "in-progress":
      return "border-amber-200 bg-amber-100/80 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200";
    case "done":
      return "border-emerald-200 bg-emerald-100/80 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200";
    case "blocked":
      return "border-red-200 bg-red-100/80 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-200";
    default:
      return "border-slate-200 bg-slate-100/80 text-slate-700 dark:border-slate-500/30 dark:bg-slate-500/15 dark:text-slate-200";
  }
}

function getPriorityClasses(p: TaskPriority) {
  switch (p) {
    case "Critical":
      return "border-red-200 bg-red-100/80 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-200";
    case "High":
      return "border-red-200 bg-red-100/80 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-200";
    case "Medium":
      return "border-amber-200 bg-amber-100/80 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200";
    case "Low":
      return "border-slate-200 bg-slate-100/80 text-slate-700 dark:border-slate-500/30 dark:bg-slate-500/15 dark:text-slate-200";
  }
}

function formatStatusLabel(status: TaskStatus): string {
  return status
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default function OverviewTab() {
  const navigate = useNavigate();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // Filter tasks to show only active ones (not done)
  const activeTasks = useMemo(() =>
    yourTasks.filter(task => task.status !== "done").slice(0, 5),
    []
  );

  const handleViewAllTasks = () => {
    navigate("/work?tab=Tasks");
  };

  const handleTaskClick = (taskId: string) => {
    setSelectedTaskId(taskId);
    navigate("/work?tab=Tasks");
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold">Your Tasks</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleViewAllTasks}
            className="text-primary hover:text-primary/80"
          >
            View all tasks
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {activeTasks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No active tasks</p>
              <p className="text-sm">All caught up!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleTaskClick(task.id)}
                  className="cursor-pointer rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md hover:border-border/80"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-foreground truncate">
                            {task.title}
                          </h3>
                          <span className={cn("inline-flex items-center rounded-full border border-transparent px-3 py-1.5 text-xs font-semibold transition-colors", getPriorityClasses(task.priority))}>
                            {task.priority}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {task.detail}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn("inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-medium", getStatusClasses(task.status))}>
                        {formatStatusLabel(task.status)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/80 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                        <CalendarDays className="h-3 w-3" />
                        {task.dueLabel}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-border bg-muted/80 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                        {task.group}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
