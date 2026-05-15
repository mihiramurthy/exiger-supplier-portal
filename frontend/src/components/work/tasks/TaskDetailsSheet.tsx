import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, BriefcaseBusiness, CalendarDays, CircleAlert, Clock3, ClipboardList, Tag, UserRound, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { TypeaheadSelect, TypeaheadOption } from "./TypeaheadSelect";
import { LabelEditorBadge } from "./LabelEditorBadge";
import { LabelTypeahead } from "./LabelTypeahead";
import type { WorkTask, TaskStatus, TaskPriority } from "./TaskCard";

type TaskAssignee = { initials: string; name: string };
type GroupRecord = { id: string; name: string; handle: string };

function normalizeLabel(v: string) {
  return v.trim().toLowerCase();
}

function getOrgDisplayName(id: string) {
  const mapping: Record<string, string> = { DEFAULT: "Default organization", US: "United States", EU: "Europe", APAC: "Asia Pacific" };
  return mapping[id] || id;
}

function getGroupDisplayName(groupId: string, groups: GroupRecord[] = []) {
  return groups.find((g) => g.id === groupId)?.name || groupId;
}

function getTaskStatusLabel(s: TaskStatus) {
  const mapping: Record<TaskStatus, string> = { pending: "Pending", "in-progress": "In Progress", done: "Completed", blocked: "Blocked" };
  return mapping[s];
}

function getTaskStatusClasses(s: TaskStatus) {
  const mapping: Record<TaskStatus, string> = {
    pending: "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-500/30 dark:bg-slate-500/10 dark:text-slate-200",
    "in-progress": "border-amber-200 bg-amber-100 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200",
    done: "border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200",
    blocked: "border-rose-200 bg-rose-100 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200",
  };
  return mapping[s];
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

function getOrgLabel(task: Pick<WorkTask, "companyId">) {
  return task.companyId && task.companyId !== "DEFAULT" ? getOrgDisplayName(task.companyId) : "Default organization";
}

const taskPriorityOptions: TaskPriority[] = ["Critical", "High", "Medium", "Low"];

export function TaskDetailsSheet({
  task,
  availableAssignees,
  availableGroups,
  availableLabels,
  open,
  onOpenChange,
  onAssigneeChange,
  onGroupChange,
  onLabelsChange,
  onOpenQuestionnaire,
  onPriorityChange,
}: {
  task: WorkTask | null;
  availableAssignees: TaskAssignee[];
  availableGroups: GroupRecord[];
  availableLabels: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAssigneeChange: (id: string, name: string) => void;
  onGroupChange: (id: string, groupId: string) => void;
  onLabelsChange: (id: string, labels: string[]) => void;
  onOpenQuestionnaire: (task: WorkTask) => void;
  onPriorityChange: (id: string, priority: TaskPriority) => void;
}) {
  const [nextLabel, setNextLabel] = useState("");
  useEffect(() => {
    setNextLabel("");
  }, [task?.id]);

  const assigneeOptions: TypeaheadOption[] = availableAssignees.map((a) => ({ value: a.name, label: a.name, searchText: a.initials }));
  const priorityOptions: TypeaheadOption[] = taskPriorityOptions.map((p) => ({ value: p, label: p }));
  const groupOptions: TypeaheadOption[] = availableGroups.map((g) => ({ value: g.id, label: g.name, searchText: g.handle }));
  const orgLabel = task?.companyId && task.companyId !== "DEFAULT" ? getOrgDisplayName(task.companyId) : "Default organization";

  const handleAddLabel = (labelValue = nextLabel) => {
    if (!task) return;
    const norm = normalizeLabel(labelValue);
    if (!norm) return;
    const existing = new Set(task.labels.map((l) => l.toLowerCase()));
    if (existing.has(norm.toLowerCase())) {
      setNextLabel("");
      return;
    }
    onLabelsChange(task.id, [...task.labels, norm]);
    setNextLabel("");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[min(96vw,34rem)] gap-0 overflow-hidden p-0 sm:max-w-[34rem]">
        {task ? (
          <div className="flex h-full flex-col bg-[linear-gradient(180deg,rgba(248,250,252,0.85),rgba(255,255,255,1)_18rem)] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.94),rgba(2,6,23,1)_18rem)]">
            <SheetHeader className="gap-4 border-b border-border px-6 py-6 pr-14">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]", getTaskStatusClasses(task.status))}>{getTaskStatusLabel(task.status)}</span>
                <span className={cn("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", getPriorityClasses(task.priority))}>{task.priority} priority</span>
              </div>
              <div className="space-y-2">
                <SheetTitle className="text-[1.9rem] leading-tight tracking-[-0.03em] text-foreground">{task.title}</SheetTitle>
                <SheetDescription className="text-base leading-7 text-muted-foreground">{task.detail}</SheetDescription>
              </div>
              <div className="rounded-[1.6rem] border border-purple-100/80 bg-[linear-gradient(135deg,rgba(250,245,255,0.98),rgba(248,240,255,0.96)_52%,rgba(243,229,255,0.94))] p-4 shadow-[0_18px_40px_rgba(124,58,237,0.08)] dark:border-purple-400/15 dark:bg-[linear-gradient(135deg,rgba(124,58,237,0.15),rgba(109,40,217,0.12)_52%,rgba(15,23,42,0.92))]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-purple-600 dark:text-purple-300">Questionnaire</p>
                    <p className="max-w-xs text-sm leading-6 text-purple-800/80 dark:text-purple-200/80">Launch the linked questionnaire for this task.</p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => onOpenQuestionnaire(task)}
                    className="h-11 rounded-2xl bg-[linear-gradient(135deg,#7c3aed,#6d28d9_48%,#5b21b6)] px-5 text-sm font-semibold text-white shadow-[0_16px_32px_rgba(124,58,237,0.32)] transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <ClipboardList className="h-4 w-4" />
                    Open Questionnaire
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </SheetHeader>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
              <section className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <UserRound className="h-3.5 w-3.5" />
                    Assignee
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{task.assigneeInitials}</span>
                    <div className="min-w-0 flex-1">
                      <TypeaheadSelect
                        ariaLabel="Change assignee"
                        value={task.assigneeName}
                        options={assigneeOptions}
                        searchPlaceholder="Search members..."
                        emptyMessage="No matching members."
                        triggerVariant="inline"
                        onChange={(v) => onAssigneeChange(task.id, v)}
                      />
                      <p className="text-sm text-muted-foreground">{task.owner === "mine" ? "My task" : "Group task"}</p>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Due date
                  </div>
                  <p className="mt-4 text-xl font-semibold text-foreground">{task.dueLabel}</p>
                  <p className="mt-1 text-sm text-muted-foreground">Tracked as the task due date.</p>
                </div>
              </section>

              <section className="rounded-[1.4rem] border border-border bg-card p-5 shadow-sm">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">Task attributes</h3>
                <dl className="mt-4 space-y-4 text-sm">
                  <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <CircleAlert className="h-4 w-4" />
                      Status
                    </dt>
                    <dd className="font-semibold text-foreground">{getTaskStatusLabel(task.status)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <ArrowUpDown className="h-4 w-4" />
                      Priority
                    </dt>
                    <dd className="w-full max-w-[12rem]">
                      <TypeaheadSelect
                        ariaLabel="Change priority"
                        value={task.priority}
                        options={priorityOptions}
                        searchPlaceholder="Search priorities..."
                        emptyMessage="No matching priorities."
                        onChange={(v) => onPriorityChange(task.id, v as TaskPriority)}
                      />
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      Organization
                    </dt>
                    <dd className="max-w-[14rem] text-right font-semibold text-foreground">{orgLabel}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <BriefcaseBusiness className="h-4 w-4" />
                      Group
                    </dt>
                    <dd className="w-full max-w-[14rem]">
                      <TypeaheadSelect
                        ariaLabel="Change group"
                        value={task.groupId}
                        options={groupOptions}
                        searchPlaceholder="Search groups..."
                        emptyMessage="No matching groups."
                        onChange={(v) => onGroupChange(task.id, v)}
                      />
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <Clock3 className="h-4 w-4" />
                      Task ID
                    </dt>
                    <dd className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-foreground">{task.id}</dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-[1.4rem] border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">Labels</h3>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {task.labels.length > 0 ? (
                    task.labels.map((label) => <LabelEditorBadge key={label} label={label} onRemove={() => onLabelsChange(task.id, task.labels.filter((l) => l !== label))} />)
                  ) : (
                    <p className="text-sm text-muted-foreground">No labels yet.</p>
                  )}
                </div>
                <div className="mt-4">
                  <LabelTypeahead ariaLabel="Add a label" availableLabels={availableLabels} selectedLabels={task.labels} value={nextLabel} onValueChange={setNextLabel} onAddLabel={handleAddLabel} />
                </div>
                <p className="mt-3 text-xs text-muted-foreground">Pick an existing label or press Enter to create a new one.</p>
              </section>

              <section className="rounded-[1.4rem] border border-border bg-card p-5 shadow-sm">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">Details</h3>
                <div className="mt-4 space-y-4">
                  <div className="rounded-2xl bg-muted/60 p-4">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Summary</p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {task.title} is in the {getTaskStatusLabel(task.status).toLowerCase()} lane for {orgLabel}. Assigned to {task.assigneeName}, {task.priority.toLowerCase()} priority, due {task.dueLabel}
                      {task.labels.length > 0 ? `. Labels: ${task.labels.join(", ")}.` : "."}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border p-4">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Notes</p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">Changes update task card details immediately. Stored in local state until backend persistence is wired.</p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
