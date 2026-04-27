import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FilterSelect } from "./FilterSelect";
import { FilterChip } from "./FilterChip";
import type { TypeaheadOption } from "./TypeaheadSelect";
import type { TaskStatus, TaskPriority } from "./TaskCard";

type TaskOwnerFilter = "all" | "mine" | "group";
type TaskStatusFilter = "ALL" | TaskStatus;
type TaskPriorityFilter = "ALL" | TaskPriority;
type TaskDueFilter = "ALL" | "OVERDUE" | "TODAY" | "NEXT_7_DAYS" | "LATER";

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

type GroupRecord = { id: string; name: string; handle: string };

function getOrgDisplayName(id: string) {
  const mapping: Record<string, string> = { DEFAULT: "Default organization", US: "United States", EU: "Europe", APAC: "Asia Pacific" };
  return mapping[id] || id;
}

function getGroupDisplayName(groupId: string, groups: GroupRecord[] = []) {
  return groups.find((g) => g.id === groupId)?.name || groupId;
}

function getOwnerLabel(o: TaskOwnerFilter) {
  const mapping: Record<TaskOwnerFilter, string> = { all: "All", mine: "My tasks", group: "Group" };
  return mapping[o];
}

function getTaskStatusLabel(s: TaskStatus) {
  const mapping: Record<TaskStatus, string> = { pending: "Pending", "in-progress": "In Progress", done: "Completed", blocked: "Blocked" };
  return mapping[s];
}

function getDueFilterLabel(d: TaskDueFilter) {
  const mapping: Record<TaskDueFilter, string> = { ALL: "All time", OVERDUE: "Overdue", TODAY: "Today", NEXT_7_DAYS: "Next 7 days", LATER: "Later" };
  return mapping[d];
}

const taskStatusOptions: TaskStatus[] = ["pending", "in-progress", "done", "blocked"];
const taskPriorityOptions: TaskPriority[] = ["Critical", "High", "Medium", "Low"];
const taskDueFilterOptions: TypeaheadOption[] = [
  { value: "ALL", label: "All time" },
  { value: "OVERDUE", label: "Overdue" },
  { value: "TODAY", label: "Today" },
  { value: "NEXT_7_DAYS", label: "Next 7 days" },
  { value: "LATER", label: "Later" },
];

export function TaskFilterBar({
  filters,
  searchQuery,
  availableAssignees,
  availableGroups,
  availableLabels,
  availableOrgs,
  onFilterChange,
  onSearchChange,
  onClearAll,
  endSlot,
}: {
  filters: TaskBoardFilters;
  searchQuery: string;
  availableAssignees: string[];
  availableGroups: GroupRecord[];
  availableLabels: string[];
  availableOrgs: string[];
  onFilterChange: <K extends keyof TaskBoardFilters>(k: K, v: TaskBoardFilters[K]) => void;
  onSearchChange: (v: string) => void;
  onClearAll: () => void;
  endSlot?: React.ReactNode;
}) {
  const chips = [
    filters.owner !== "all" ? { label: getOwnerLabel(filters.owner), onClear: () => onFilterChange("owner", "all") } : null,
    filters.groupId !== "ALL" ? { label: `Group: ${getGroupDisplayName(filters.groupId as string, availableGroups)}`, onClear: () => onFilterChange("groupId", "ALL") } : null,
    filters.organizationId !== "DEFAULT" ? { label: `Org: ${getOrgDisplayName(filters.organizationId as string)}`, onClear: () => onFilterChange("organizationId", "DEFAULT") } : null,
    filters.assigneeName !== "ALL" ? { label: `Assignee: ${filters.assigneeName}`, onClear: () => onFilterChange("assigneeName", "ALL") } : null,
    filters.label !== "ALL" ? { label: `Label: ${filters.label}`, onClear: () => onFilterChange("label", "ALL") } : null,
    filters.status !== "ALL" ? { label: `Status: ${getTaskStatusLabel(filters.status as TaskStatus)}`, onClear: () => onFilterChange("status", "ALL") } : null,
    filters.priority !== "ALL" ? { label: `Priority: ${filters.priority}`, onClear: () => onFilterChange("priority", "ALL") } : null,
    filters.due !== "ALL" ? { label: `Due: ${getDueFilterLabel(filters.due)}`, onClear: () => onFilterChange("due", "ALL") } : null,
  ].filter((c): c is { label: string; onClear: () => void } => c !== null);

  const hasActive = chips.length > 0 || searchQuery.trim().length > 0;

  return (
    <section className="rounded-[1.5rem] border border-border bg-card/85 p-4 shadow-sm dark:shadow-[0_16px_32px_rgba(2,6,23,0.34)]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
        <div className="relative flex items-center xl:flex-1">
          <Search className="pointer-events-none absolute left-4 top-5 h-4 w-4 -translate-y-1/2 text-muted-foreground z-10" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks, labels, assignees, groups, or organizations..."
            className="h-10 rounded-xl border-border bg-background pl-11 text-base shadow-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">{endSlot}</div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {(["all", "mine", "group"] as const).map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onFilterChange("owner", o)}
            className={cn("rounded-full border px-4 py-2 text-sm font-semibold transition-colors", filters.owner === o ? "border-primary/40 bg-primary/10 text-foreground" : "border-border bg-background text-muted-foreground hover:text-foreground")}
          >
            {getOwnerLabel(o)}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7">
        <FilterSelect
          label="Assignee"
          value={filters.assigneeName}
          typeahead
          searchPlaceholder="Search assignees..."
          emptyMessage="No matching assignees."
          options={[{ value: "ALL", label: "All assignees" }, ...availableAssignees.map((a) => ({ value: a, label: a }))]}
          onChange={(v) => onFilterChange("assigneeName", v)}
        />
        <FilterSelect
          label="Group"
          value={filters.groupId}
          typeahead
          searchPlaceholder="Search groups..."
          emptyMessage="No matching groups."
          options={[{ value: "ALL", label: "All groups" }, ...availableGroups.map((g) => ({ value: g.id, label: g.name, searchText: g.handle }))]}
          onChange={(v) => onFilterChange("groupId", v)}
        />
        <FilterSelect
          label="Organization"
          value={filters.organizationId}
          typeahead
          searchPlaceholder="Search orgs..."
          emptyMessage="No matching orgs."
          options={[{ value: "DEFAULT", label: "All organizations" }, ...availableOrgs.map((id) => ({ value: id, label: getOrgDisplayName(id), searchText: id }))]}
          onChange={(v) => onFilterChange("organizationId", v)}
        />
        <FilterSelect
          label="Label"
          value={filters.label}
          typeahead
          searchPlaceholder="Search labels..."
          emptyMessage="No matching labels."
          options={[{ value: "ALL", label: "All labels" }, ...availableLabels.map((l) => ({ value: l, label: l }))]}
          onChange={(v) => onFilterChange("label", v)}
        />
        <FilterSelect
          label="Status"
          value={filters.status}
          typeahead
          searchPlaceholder="Search statuses..."
          emptyMessage="No matching statuses."
          options={[{ value: "ALL", label: "All statuses" }, ...taskStatusOptions.map((s) => ({ value: s, label: getTaskStatusLabel(s) }))]}
          onChange={(v) => onFilterChange("status", v as TaskStatusFilter)}
        />
        <FilterSelect
          label="Priority"
          value={filters.priority}
          typeahead
          searchPlaceholder="Search priorities..."
          emptyMessage="No matching priorities."
          options={[{ value: "ALL", label: "All priorities" }, ...taskPriorityOptions.map((p) => ({ value: p, label: p }))]}
          onChange={(v) => onFilterChange("priority", v as TaskPriorityFilter)}
        />
        <FilterSelect
          label="Due date"
          value={filters.due}
          typeahead
          searchPlaceholder="Search due dates..."
          emptyMessage="No matching due dates."
          options={taskDueFilterOptions}
          onChange={(v) => onFilterChange("due", v as TaskDueFilter)}
        />
      </div>

      {hasActive && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {searchQuery.trim().length > 0 && <FilterChip label={`Search: ${searchQuery.trim()}`} onClear={() => onSearchChange("")} />}
          {chips.map((c) => (
            <FilterChip key={c.label} label={c.label} onClear={c.onClear} />
          ))}
          <Button type="button" variant="ghost" onClick={onClearAll} className="h-9 rounded-full px-4 text-sm text-muted-foreground hover:text-foreground">
            Clear all
          </Button>
        </div>
      )}
    </section>
  );
}
