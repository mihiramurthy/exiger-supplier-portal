import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { LabelBadge } from "./LabelBadge";

export type WorkTask = {
  id: string;
  companyId?: string;
  title: string;
  detail: string;
  priority: TaskPriority;
  labels: string[];
  groupId: string;
  assigneeInitials: string;
  assigneeName: string;
  dueLabel: string;
  status: TaskStatus;
  group: string;
  owner: "mine" | "group";
  completedAt?: string;
};

export type TaskStatus = "todo" | "in-progress" | "done" | "blocked";
export type TaskPriority = "Critical" | "High" | "Medium" | "Low";

const taskPriorityOptions: TaskPriority[] = ["Critical", "High", "Medium", "Low"];

function getCardAccentClasses(p: TaskPriority) {
  switch (p) {
    case "Critical":
      return "from-red-500 via-red-400 to-red-300";
    case "High":
      return "from-red-500 via-red-400 to-red-300";
    case "Medium":
      return "from-amber-500 via-amber-400 to-amber-300";
    case "Low":
      return "from-slate-500 via-slate-400 to-slate-300";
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

export function TaskCard({
  task,
  isActive,
  onOpen,
  onPriorityChange,
}: {
  task: WorkTask;
  isActive: boolean;
  onOpen: (id: string) => void;
  onPriorityChange: (id: string, priority: TaskPriority) => void;
}) {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(task.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(task.id);
        }
      }}
      className={cn(
        "group relative w-full cursor-pointer overflow-hidden rounded-[1.2rem] border bg-card p-4 text-left shadow-[0_10px_24px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border/80 hover:shadow-[0_18px_36px_rgba(15,23,42,0.12)] dark:shadow-[0_16px_32px_rgba(2,6,23,0.42)] dark:hover:shadow-[0_24px_44px_rgba(2,6,23,0.52)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
        isActive ? "border-primary/50 ring-2 ring-primary/15" : "border-border"
      )}
    >
      <div className={cn("absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r", getCardAccentClasses(task.priority))} />
      <div className="space-y-4 pt-1">
        <div className="space-y-2">
          <h3 className="truncate text-[1.03rem] font-semibold tracking-[-0.02em] text-foreground">{task.title}</h3>
          <p className="line-clamp-2 text-sm font-medium leading-6 text-muted-foreground">{task.detail}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                className={cn("inline-flex items-center rounded-full border border-transparent px-3 py-1.5 text-xs font-semibold transition-colors hover:opacity-90", getPriorityClasses(task.priority))}
                aria-label={`Priority: ${task.priority}`}
              >
                {task.priority}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-40" onCloseAutoFocus={(e) => e.preventDefault()}>
              <DropdownMenuRadioGroup value={task.priority} onValueChange={(v) => onPriorityChange(task.id, v as TaskPriority)}>
                {taskPriorityOptions.map((p) => (
                  <DropdownMenuRadioItem key={p} value={p}>
                    {p}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/80 px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>{task.dueLabel}</span>
          </div>
          {task.labels.slice(0, 2).map((label) => (
            <LabelBadge key={label} label={label} />
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3 text-sm text-muted-foreground">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[0.68rem] font-semibold tracking-[0.08em] text-primary-foreground shadow-sm">{task.assigneeInitials}</span>
            <span className="truncate font-medium text-foreground/80">{task.assigneeName}</span>
          </div>
          <span className="truncate text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{task.group}</span>
        </div>
      </div>
    </article>
  );
}
