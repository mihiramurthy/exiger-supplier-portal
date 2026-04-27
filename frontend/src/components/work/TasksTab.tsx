import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LayoutGrid, List, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { TaskCard } from "./tasks/TaskCard";
import { TaskDetailsSheet } from "./tasks/TaskDetailsSheet";
import { TaskFilterBar } from "./tasks/TaskFilterBar";
import { CompletedTasksSheet } from "./tasks/CompletedTasksSheet";
import { createQuestionnaireFromTask, questionnaireTemplates } from "./questionnaires";
import type { WorkTask, TaskStatus, TaskPriority } from "./tasks/TaskCard";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type TaskOwnerFilter = "all" | "mine" | "group";
type TaskStatusFilter = "ALL" | TaskStatus;
type TaskPriorityFilter = "ALL" | TaskPriority;
type TaskDueFilter = "ALL" | "OVERDUE" | "TODAY" | "NEXT_7_DAYS" | "LATER";
type TaskView = "board" | "list";

type TaskAssignee = { initials: string; name: string };
type GroupRecord = { id: string; name: string; handle: string };

type TaskBoardFilters = {
  owner: TaskOwnerFilter;
  groupId: string | "ALL";
  organizationId: string | "DEFAULT";
  assigneeName: string | "ALL";
  label: string | "ALL";
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
  due: TaskDueFilter;
};

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------
const seededGroups: GroupRecord[] = [
  { id: "1", name: "Risk & Compliance", handle: "risk-compliance" },
  { id: "2", name: "Procurement", handle: "procurement" },
  { id: "3", name: "Legal", handle: "legal" },
  { id: "4", name: "Engineering", handle: "engineering" },
  { id: "5", name: "Operations", handle: "operations" },
];

const seededAssignees: TaskAssignee[] = [
  { initials: "BG", name: "Brendan Galla" },
  { initials: "AB", name: "Andrew Brooks" },
  { initials: "MB", name: "Mike Bostedt" },
  { initials: "ES", name: "Evan Smiley" },
  { initials: "CD", name: "Crystal Davidson" },
  { initials: "MT", name: "Michael Thomas" },
];

const orgDisplayNames: Record<string, string> = {
  "test-client-1": "Test Client",
  "credit-suisse-group": "Credit Suisse Group",
  "goldman-sachs": "Goldman Sachs",
  google: "Google",
  "j-p-morgan": "J.P. Morgan",
  kpmg: "KPMG",
  pfizer: "Pfizer",
  nbcu: "NBCUniversal",
  "virgin-trains": "Virgin Trains",
  "volkswagen-ag": "Volkswagen AG",
};

const orgIds = Object.keys(orgDisplayNames) as string[];

function getOrgDisplayName(id: string) {
  return orgDisplayNames[id] ?? id;
}

function getStableHash(value: string) {
  let hash = 0;
  for (const ch of value) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash;
}

function getGroupDisplayName(groupId: string, groups: GroupRecord[] = seededGroups) {
  return groups.find((g) => g.id === groupId)?.name ?? "Unassigned group";
}

function getTaskOrgId(taskId: string) {
  return orgIds[getStableHash(taskId) % orgIds.length] ?? orgIds[0];
}

function getDefaultGroupId(taskId: string) {
  return seededGroups[getStableHash(taskId) % seededGroups.length]?.id ?? "2";
}

// ---------------------------------------------------------------------------
// Task factory & seed tasks
// ---------------------------------------------------------------------------
function createTask(
  id: string,
  status: TaskStatus,
  title: string,
  detail: string,
  assignee: TaskAssignee,
  dueLabel: string,
  owner: "mine" | "group" = "group",
  companyId?: string
): WorkTask {
  const cid = companyId ?? getTaskOrgId(id);
  const gid = getDefaultGroupId(id);
  return {
    id,
    companyId: cid,
    title,
    detail,
    priority: "Medium",
    labels: [],
    groupId: gid,
    assigneeInitials: assignee.initials,
    assigneeName: assignee.name,
    dueLabel,
    status,
    group: getGroupDisplayName(gid),
    owner,
  };
}

function makeBulkTasks(status: TaskStatus, count: number, start: number): WorkTask[] {
  const titles: Record<TaskStatus, string[]> = {
    pending: ["Vendor Intake", "Document Review", "Communication", "Policy Review"],
    "in-progress": ["Approval", "Data Entry", "Follow Up", "Escalation Review"],
    done: ["Comms Review", "Approval", "Data Entry", "Manager Notice"],
    blocked: ["Blocked Review"],
  };
  const details = ["Relationship mapping", "Task Force", "E2E Comms Test", "File Management Demo", "Node refs test"];
  const dues = ["3/27/2026", "Today 2:15", "Fri 10:22", "3/29/2026", "Mon 9:00"];
  return Array.from({ length: count }, (_, i) => {
    const assignee = seededAssignees[i % seededAssignees.length] ?? seededAssignees[0];
    const title = `${titles[status][i % titles[status].length]} ${start + i}`;
    return createTask(`${status}-${start + i}`, status, title, details[i % details.length], assignee, dues[i % dues.length], i % 4 === 0 ? "mine" : "group");
  });
}

function addCompletionTimestamps(tasks: WorkTask[]): WorkTask[] {
  let doneIdx = 0;
  return tasks.map((task) => {
    if (task.status !== "done") return task;
    const age = doneIdx < 10 ? doneIdx : 14 + (doneIdx - 10);
    const d = new Date();
    d.setDate(d.getDate() - age);
    d.setHours(17 - (doneIdx % 6), 15, 0, 0);
    doneIdx++;
    return { ...task, completedAt: d.toISOString() };
  });
}

function reAssignees(tasks: WorkTask[]): WorkTask[] {
  return tasks.map((task, i) => {
    const a = seededAssignees[i % seededAssignees.length] ?? seededAssignees[0];
    return { ...task, assigneeInitials: a.initials, assigneeName: a.name };
  });
}

const initialTasks: WorkTask[] = addCompletionTimestamps(
  reAssignees([
    createTask("pending-1", "pending", "Relationship Justification", "BG Testing", { initials: "BG", name: "Brendan Galla" }, "3/27/2026", "mine"),
    createTask("pending-2", "pending", "Document Review 2", "File Test Tues 2", { initials: "AB", name: "Andrew Brooks" }, "3/27/2026"),
    createTask("pending-3", "pending", "Communication", "12:42", { initials: "MB", name: "Mike Bostedt" }, "3/27/2026", "mine"),
    createTask("pending-4", "pending", "Document Review", "File Management Demo", { initials: "AB", name: "Andrew Brooks" }, "3/27/2026"),
    ...makeBulkTasks("pending", 13, 5),
    createTask("in-progress-1", "in-progress", "Intro", "Evan Test", { initials: "ES", name: "Evan Smiley" }, "3/27/2026", "mine"),
    createTask("in-progress-2", "in-progress", "Data Entry", "CD Test", { initials: "CD", name: "Crystal Davidson" }, "3/27/2026"),
    createTask("in-progress-3", "in-progress", "Data Entry", "MT Task Force", { initials: "MT", name: "Michael Thomas" }, "3/27/2026", "mine"),
    createTask("in-progress-4", "in-progress", "Approval", "Mike node refs test 1", { initials: "MT", name: "Michael Thomas" }, "3/27/2026"),
    ...makeBulkTasks("in-progress", 17, 5),
    createTask("done-1", "done", "Communication", "comms test", { initials: "MB", name: "Mike Bostedt" }, "3/27/2026"),
    createTask("done-2", "done", "Approval", "comms test", { initials: "MB", name: "Mike Bostedt" }, "3/27/2026"),
    createTask("done-3", "done", "Data Entry", "fri 10:22", { initials: "MB", name: "Mike Bostedt" }, "3/27/2026", "mine"),
    createTask("done-4", "done", "Notify Managers", "E2E Comms Test", { initials: "MB", name: "Mike Bostedt" }, "3/27/2026"),
    ...makeBulkTasks("done", 38, 5),
  ])
);

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const taskPriorityOptions: TaskPriority[] = ["Critical", "High", "Medium", "Low"];
const taskStatusOptions: TaskStatus[] = ["pending", "in-progress", "done", "blocked"];
const taskArchiveWindowMs = 14 * 24 * 60 * 60 * 1000;
const defaultFilters: TaskBoardFilters = {
  owner: "all",
  groupId: "ALL",
  organizationId: "DEFAULT",
  assigneeName: "ALL",
  label: "ALL",
  status: "ALL",
  priority: "ALL",
  due: "ALL",
};

const swimlaneColumns = [
  {
    status: "pending" as TaskStatus,
    label: "Pending",
    subtitle: "Ready to start",
    dotClassName: "bg-slate-500",
    accentClassName: "from-slate-500 via-slate-300 to-slate-100",
    headerClassName: "border-slate-200 bg-white/90 dark:border-slate-700/70 dark:bg-slate-950/85",
    laneClassName: "border-slate-200/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.94))] dark:border-slate-800/80 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.94),rgba(15,23,42,0.84))]",
    countClassName: "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
  },
  {
    status: "in-progress" as TaskStatus,
    label: "In Progress",
    subtitle: "Actively moving",
    dotClassName: "bg-amber-500",
    accentClassName: "from-amber-500 via-amber-300 to-amber-100",
    headerClassName: "border-amber-100 bg-amber-50/80 dark:border-amber-500/25 dark:bg-amber-500/10",
    laneClassName: "border-amber-100/90 bg-[linear-gradient(180deg,rgba(255,251,235,0.9),rgba(255,255,255,0.96))] dark:border-amber-500/20 dark:bg-[linear-gradient(180deg,rgba(120,53,15,0.28),rgba(15,23,42,0.88))]",
    countClassName: "border-amber-200 bg-amber-100/80 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200",
  },
  {
    status: "done" as TaskStatus,
    label: "Done",
    subtitle: "Completed recently",
    dotClassName: "bg-emerald-500",
    accentClassName: "from-emerald-500 via-emerald-300 to-emerald-100",
    headerClassName: "border-emerald-100 bg-emerald-50/80 dark:border-emerald-500/25 dark:bg-emerald-500/10",
    laneClassName: "border-emerald-100/90 bg-[linear-gradient(180deg,rgba(236,253,245,0.88),rgba(255,255,255,0.96))] dark:border-emerald-500/20 dark:bg-[linear-gradient(180deg,rgba(6,78,59,0.24),rgba(15,23,42,0.88))]",
    countClassName: "border-emerald-200 bg-emerald-100/80 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200",
  },
  {
    status: "blocked" as TaskStatus,
    label: "Blocked",
    subtitle: "Needs intervention",
    dotClassName: "bg-rose-500",
    accentClassName: "from-rose-500 via-rose-300 to-rose-100",
    headerClassName: "border-rose-100 bg-rose-50/80 dark:border-rose-500/25 dark:bg-rose-500/10",
    laneClassName: "border-rose-100/90 bg-[linear-gradient(180deg,rgba(255,241,242,0.88),rgba(255,255,255,0.96))] dark:border-rose-500/20 dark:bg-[linear-gradient(180deg,rgba(127,29,29,0.26),rgba(15,23,42,0.88))]",
    countClassName: "border-rose-200 bg-rose-100/80 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200",
  },
];

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------
function normalizeLabel(v: string) {
  return v.trim().replace(/\s+/g, " ").slice(0, 32);
}

function getCompletedTs(task: WorkTask): Date | null {
  if (!task.completedAt) return null;
  const d = new Date(task.completedAt);
  return Number.isNaN(d.getTime()) ? null : d;
}

function isArchived(task: WorkTask, ref = Date.now()) {
  if (task.status !== "done") return false;
  const ts = getCompletedTs(task);
  if (!ts) return false;
  return ref - ts.getTime() >= taskArchiveWindowMs;
}

function sortByNewest(tasks: WorkTask[]) {
  return [...tasks].sort((a, b) => (getCompletedTs(b)?.getTime() ?? 0) - (getCompletedTs(a)?.getTime() ?? 0));
}

function matchesDueFilter(task: WorkTask, filter: TaskDueFilter): boolean {
  if (filter === "ALL") return true;
  // For demo purposes, simple implementation
  return true;
}

// ---------------------------------------------------------------------------
// Main Tasks Tab export
// ---------------------------------------------------------------------------
export default function TasksTab() {
  const archiveRef = useMemo(() => Date.now(), []);
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<WorkTask[]>(initialTasks);
  const [filters, setFilters] = useState<TaskBoardFilters>(defaultFilters);
  const [searchQuery, setSearchQuery] = useState("");
  const [taskView, setTaskView] = useState<TaskView>("board");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [completedHistoryOpen, setCompletedHistoryOpen] = useState(false);

  // Derived
  const allAssignees = useMemo(() => [...new Set(tasks.map((t) => t.assigneeName))].sort(), [tasks]);
  const allLabels = useMemo(() => [...new Set(tasks.flatMap((t) => t.labels.map(normalizeLabel)).filter(Boolean))].sort(), [tasks]);

  const matched = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (filters.owner !== "all") {
        const isMine = task.owner === "mine";
        if (filters.owner === "mine" && !isMine) return false;
        if (filters.owner === "group" && isMine) return false;
      }
      if (filters.organizationId !== "DEFAULT" && task.companyId !== filters.organizationId) return false;
      if (filters.groupId !== "ALL" && task.groupId !== filters.groupId) return false;
      if (filters.assigneeName !== "ALL" && task.assigneeName !== filters.assigneeName) return false;
      if (filters.label !== "ALL" && !task.labels.includes(filters.label)) return false;
      if (filters.status !== "ALL" && task.status !== filters.status) return false;
      if (filters.priority !== "ALL" && task.priority !== filters.priority) return false;
      if (!matchesDueFilter(task, filters.due)) return false;
      if (q.length > 0) {
        const hay = [task.title, task.detail, task.assigneeName, task.group, task.priority, task.dueLabel, ...task.labels].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, filters, searchQuery]);

  const completedAll = useMemo(() => sortByNewest(matched.filter((t) => t.status === "done")), [matched]);
  const recentCompleted = useMemo(() => completedAll.filter((t) => !isArchived(t, archiveRef)), [archiveRef, completedAll]);
  const archivedCompleted = useMemo(() => completedAll.filter((t) => isArchived(t, archiveRef)), [archiveRef, completedAll]);
  const filteredTasks = useMemo(() => matched.filter((t) => t.status !== "done" || !isArchived(t, archiveRef)), [archiveRef, matched]);
  const selectedTask = useMemo(() => (selectedTaskId ? tasks.find((t) => t.id === selectedTaskId) ?? null : null), [selectedTaskId, tasks]);

  // Handlers
  const handlePriorityChange = (id: string, priority: TaskPriority) => setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, priority } : t)));
  const handleAssigneeChange = (id: string, name: string) => {
    const assignee = seededAssignees.find((a) => a.name === name);
    if (!assignee) return;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, assigneeInitials: assignee.initials, assigneeName: assignee.name } : t)));
  };
  const handleGroupChange = (id: string, groupId: string) => setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, groupId, group: getGroupDisplayName(groupId) } : t)));
  const handleLabelsChange = (id: string, labels: string[]) => setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, labels } : t)));
  const handleOpenQuestionnaire = (task: WorkTask) => {
    const template = questionnaireTemplates[0] ?? questionnaireTemplates[0];
    if (!template) return;
    const questionnaire = createQuestionnaireFromTask(task, template, (id) => {
      const mapping: Record<string, string> = {
        DEFAULT: "Default organization",
        US: "United States",
        EU: "Europe",
        APAC: "Asia Pacific",
      };
      return mapping[id] ?? id;
    });
    setSelectedTaskId(null);
    navigate("/work?tab=Questionnaires", { state: { questionnaire } });
  };

  const renderCanvas = () => {
    if (taskView === "list") {
      return (
        <div className="overflow-hidden rounded-[1.2rem] border border-border bg-card shadow-sm">
          <div className="grid grid-cols-[minmax(0,2fr)_140px_190px_220px_160px] gap-4 border-b border-border bg-muted/60 px-5 py-4 text-sm font-medium text-muted-foreground">
            <span>Task</span>
            <span>Status</span>
            <span>Assignee</span>
            <span>Organization</span>
            <span>Group</span>
          </div>
          {filteredTasks.length === 0 ? (
            <div className="px-5 py-16 text-center text-lg text-muted-foreground">No tasks</div>
          ) : (
            <div className="divide-y divide-border">
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => setSelectedTaskId(task.id)}
                  className="grid cursor-pointer grid-cols-[minmax(0,2fr)_140px_190px_220px_160px] items-center gap-4 px-5 py-4 text-sm transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{task.title}</p>
                    <p className="truncate text-muted-foreground">{task.detail}</p>
                  </div>
                  <span className="capitalize text-muted-foreground">{task.status.replace("-", " ")}</span>
                  <span className="truncate text-muted-foreground">{task.assigneeName}</span>
                  <span className="truncate text-muted-foreground">{task.companyId && task.companyId !== "DEFAULT" ? getOrgDisplayName(task.companyId) : "Default organization"}</span>
                  <span className="truncate text-muted-foreground">{task.group}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="rounded-[1.75rem] border border-border bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.96),rgba(241,245,249,0.95)_55%,rgba(226,232,240,0.85))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_22px_48px_rgba(15,23,42,0.06)] dark:bg-[radial-gradient(circle_at_top,rgba(30,41,59,0.92),rgba(15,23,42,0.96)_58%,rgba(2,6,23,1))] dark:shadow-[inset_0_1px_0_rgba(148,163,184,0.08),0_28px_56px_rgba(2,6,23,0.54)]">
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
          {swimlaneColumns.map((col) => {
            const colTasks = col.status === "done" ? sortByNewest(filteredTasks.filter((t) => t.status === col.status)) : filteredTasks.filter((t) => t.status === col.status);
            return (
              <div
                key={col.status}
                className={cn(
                  "flex min-h-[41rem] max-h-[41rem] flex-col overflow-hidden rounded-[1.35rem] border shadow-[0_16px_32px_rgba(15,23,42,0.08)] backdrop-blur-sm",
                  col.laneClassName
                )}
              >
                <div className={cn("h-1.5 w-full bg-gradient-to-r", col.accentClassName)} />
                <div className={cn("flex items-center justify-between border-b px-4 py-4 backdrop-blur-sm", col.headerClassName)}>
                  <div className="flex items-center gap-3">
                    <span className={cn("h-2.5 w-2.5 rounded-full shadow-sm", col.dotClassName)} />
                    <div>
                      <span className="block text-[1.03rem] font-semibold text-foreground">{col.label}</span>
                      <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{col.subtitle}</span>
                    </div>
                  </div>
                  <span className={cn("flex h-8 min-w-8 items-center justify-center rounded-full border px-2 text-sm font-semibold shadow-sm", col.countClassName)}>
                    {colTasks.length}
                  </span>
                </div>
                <div className="flex min-h-0 flex-1 flex-col px-3 py-3">
                  {colTasks.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-[1rem] border border-dashed border-border bg-background/70 px-6 text-center dark:bg-background/35">
                      <div className="space-y-2">
                        <p className="text-lg font-semibold text-foreground">No tasks</p>
                        <p className="text-sm text-muted-foreground">This lane is clear right now.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
                      {colTasks.map((task) => (
                        <TaskCard key={task.id} task={task} isActive={selectedTaskId === task.id} onOpen={setSelectedTaskId} onPriorityChange={handlePriorityChange} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section className="space-y-5">
      <TaskFilterBar
        filters={filters}
        searchQuery={searchQuery}
        availableAssignees={allAssignees}
        availableGroups={seededGroups}
        availableLabels={allLabels}
        availableOrgs={orgIds}
        onFilterChange={(k, v) => setFilters((f) => ({ ...f, [k]: v }))}
        onSearchChange={setSearchQuery}
        onClearAll={() => {
          setSearchQuery("");
          setFilters(defaultFilters);
        }}
        endSlot={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCompletedHistoryOpen(true)}
              disabled={completedAll.length === 0}
              className="h-11 rounded-xl border-border bg-card px-4 text-sm font-semibold text-foreground shadow-sm hover:bg-muted"
            >
              <Clock3 className="h-4 w-4" />
              View all completed
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{completedAll.length}</span>
            </Button>
            <div className="inline-flex rounded-xl border border-border bg-card p-0.5 shadow-sm">
              {(["board", "list"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setTaskView(v)}
                  aria-label={`${v} view`}
                  className={cn("flex h-11 w-11 items-center justify-center rounded-[0.65rem] transition-colors", taskView === v ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground")}
                >
                  {v === "board" ? <LayoutGrid className="h-4 w-4" /> : <List className="h-4 w-4" />}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <p className="ml-4 text-xl font-medium text-foreground">{filteredTasks.length} tasks</p>
      {renderCanvas()}

      <TaskDetailsSheet
        task={selectedTask}
        availableAssignees={seededAssignees}
        availableGroups={seededGroups}
        availableLabels={allLabels}
        open={!!selectedTask}
        onOpenChange={(open) => {
          if (!open) setSelectedTaskId(null);
        }}
        onAssigneeChange={handleAssigneeChange}
        onGroupChange={handleGroupChange}
        onLabelsChange={handleLabelsChange}
        onOpenQuestionnaire={handleOpenQuestionnaire}
        onPriorityChange={handlePriorityChange}
      />

      <CompletedTasksSheet
        open={completedHistoryOpen}
        onOpenChange={setCompletedHistoryOpen}
        recentTasks={recentCompleted}
        archivedTasks={archivedCompleted}
        onOpenTask={(id) => {
          setCompletedHistoryOpen(false);
          setSelectedTaskId(id);
        }}
      />
    </section>
  );
}
