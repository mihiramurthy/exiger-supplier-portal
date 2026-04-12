import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { WorkTask } from "./TaskCard";

function formatCompletedTs(task: WorkTask) {
  if (!task.completedAt) return "N/A";
  const date = new Date(task.completedAt);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function CompletedTasksSheet({
  open,
  onOpenChange,
  recentTasks,
  archivedTasks,
  onOpenTask,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recentTasks: WorkTask[];
  archivedTasks: WorkTask[];
  onOpenTask: (id: string) => void;
}) {
  const total = recentTasks.length + archivedTasks.length;

  const renderRows = (tasks: WorkTask[], emptyMsg: string) => {
    if (tasks.length === 0)
      return <div className="rounded-[1.1rem] border border-dashed border-border bg-muted/60 px-4 py-8 text-center text-sm text-muted-foreground">{emptyMsg}</div>;
    return (
      <div className="overflow-hidden rounded-[1.2rem] border border-border bg-card shadow-sm">
        <div className="grid grid-cols-[minmax(0,1.6fr)_110px_92px] gap-4 border-b border-border bg-muted/60 px-4 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          <span>Task</span>
          <span>Completed</span>
          <span>Owner</span>
        </div>
        <div className="divide-y divide-border/70">
          {tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => onOpenTask(task.id)}
              className="grid w-full grid-cols-[minmax(0,1.6fr)_110px_92px] gap-4 px-4 py-4 text-left transition-colors hover:bg-accent/60"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">{task.title}</p>
                <p className="truncate text-sm text-muted-foreground">{task.group}</p>
              </div>
              <div className="text-sm font-medium text-muted-foreground">{formatCompletedTs(task)}</div>
              <div className="truncate text-sm text-muted-foreground">{task.assigneeInitials}</div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[min(96vw,40rem)] gap-0 overflow-hidden p-0 sm:max-w-[40rem]">
        <div className="flex h-full flex-col bg-[linear-gradient(180deg,rgba(248,250,252,0.96),rgba(255,255,255,1)_18rem)] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.94),rgba(2,6,23,1)_18rem)]">
          <SheetHeader className="gap-5 border-b border-border px-6 py-6 pr-14">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
                Completed Work
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">{total} total</span>
            </div>
            <div className="space-y-2">
              <SheetTitle className="text-[1.9rem] leading-tight tracking-[-0.03em] text-foreground">Completed Task History</SheetTitle>
              <SheetDescription className="max-w-2xl text-base leading-7 text-muted-foreground">Completed tasks stay visible in the Done lane for 14 days, then move into archive history.</SheetDescription>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[1.2rem] border border-emerald-200 bg-emerald-50/80 p-4 shadow-sm dark:border-emerald-500/25 dark:bg-emerald-500/10">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-200">Recent Done</p>
                <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-emerald-900 dark:text-emerald-100">{recentTasks.length}</p>
                <p className="mt-1 text-sm text-emerald-800/80 dark:text-emerald-100/80">Visible in the main Done lane</p>
              </div>
              <div className="rounded-[1.2rem] border border-border bg-card p-4 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Archived</p>
                <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground">{archivedTasks.length}</p>
                <p className="mt-1 text-sm text-muted-foreground">Automatically archived after 14 days</p>
              </div>
            </div>
          </SheetHeader>
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Recent Completed</h3>
                  <p className="text-sm text-muted-foreground">Latest work still on the board.</p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200">{recentTasks.length}</span>
              </div>
              {renderRows(recentTasks, "No recent completed tasks.")}
            </section>
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Archive History</h3>
                  <p className="text-sm text-muted-foreground">Older work retained for lookup.</p>
                </div>
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">{archivedTasks.length}</span>
              </div>
              {renderRows(archivedTasks, "No archived tasks yet.")}
            </section>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
