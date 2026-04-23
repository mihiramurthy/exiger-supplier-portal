import { Search, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { TypeaheadSelect } from "../tasks/TypeaheadSelect";
import type { TypeaheadOption } from "../tasks/TypeaheadSelect";
import type { TaskStatus, TaskPriority } from "../tasks/TaskCard";
import type { QuestionnaireRecord, QuestionnaireBoardFilters } from "./questionnaire.types";

export function QuestionnaireBoardFilterBar({
  questionnaires,
  filters,
  onFiltersChange,
}: {
  questionnaires: QuestionnaireRecord[];
  filters: QuestionnaireBoardFilters;
  onFiltersChange: (filters: QuestionnaireBoardFilters) => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleOwnerToggle = (owner: "all" | "mine" | "group") => {
    onFiltersChange({
      ...filters,
      owner: filters.owner === owner ? "all" : owner,
    });
  };

  const handleAssigneeChange = (assignee: string) => {
    onFiltersChange({
      ...filters,
      assigneeName: assignee,
    });
  };

  const handleGroupChange = (group: string) => {
    onFiltersChange({
      ...filters,
      groupId: group,
    });
  };

  const handleStatusChange = (status: string) => {
    onFiltersChange({
      ...filters,
      status: status as any,
    });
  };

  const handlePriorityChange = (priority: string) => {
    onFiltersChange({
      ...filters,
      priority: priority as any,
    });
  };

  const handleClearFilters = () => {
    onFiltersChange({
      owner: "all",
      assigneeName: "ALL",
      groupId: "ALL",
      organizationId: "DEFAULT",
      status: "ALL" as const,
      priority: "ALL" as const,
    });
  };

  const assigneeOptions: TypeaheadOption[] = [
    { value: "ALL", label: "All assignees" },
    ...Array.from(
      new Set(
        questionnaires
          .map((q) => q.assigneeName)
          .filter((assignee): assignee is string => !!assignee)
      )
    )
      .sort()
      .map((a) => ({ value: a, label: a })),
  ];

  const groupOptions: TypeaheadOption[] = [
    { value: "ALL", label: "All groups" },
    ...Array.from(
      new Set(questionnaires.map((q) => q.group).filter((group): group is string => !!group))
    )
      .sort()
      .map((g) => ({ value: g, label: g })),
  ];

  const statusOptions: TypeaheadOption[] = [
    { value: "ALL", label: "All statuses" },
    ...Array.from(
      new Set(questionnaires.map((q) => q.status).filter((status): status is TaskStatus => !!status))
    )
      .sort()
      .map((s) => ({ value: s, label: s })),
  ];

  const priorityOptions: TypeaheadOption[] = [
    { value: "ALL", label: "All priorities" },
    ...Array.from(
      new Set(questionnaires.map((q) => q.priority).filter((priority): priority is TaskPriority => !!priority))
    )
      .sort()
      .map((p) => ({ value: p, label: p })),
  ];

  const hasActiveFilters =
    filters.owner !== "all" ||
    filters.assigneeName !== "ALL" ||
    filters.groupId !== "ALL" ||
    filters.status !== "ALL" ||
    filters.priority !== "ALL";

  return (
    <div className="w-full space-y-4 rounded-2xl border border-border bg-card/50 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="flex flex-wrap gap-2">
          {["all", "mine", "group"].map((owner) => {
            const isActive = filters.owner === owner;
            return (
              <button
                key={owner}
                onClick={() => handleOwnerToggle(owner as "all" | "mine" | "group")}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium uppercase tracking-wide transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-background text-muted-foreground hover:border-ring/40 hover:bg-muted/50"
                )}
              >
                {owner}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
          <div className="space-y-2">
            <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Assignee</span>
            <TypeaheadSelect
              ariaLabel="Assignee"
              options={assigneeOptions}
              value={filters.assigneeName}
              onChange={handleAssigneeChange}
              searchPlaceholder="Search assignees..."
              emptyMessage="No matching assignees."
            />
          </div>
          <div className="space-y-2">
            <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Group</span>
            <TypeaheadSelect
              ariaLabel="Group"
              options={groupOptions}
              value={filters.groupId}
              onChange={handleGroupChange}
              searchPlaceholder="Search groups..."
              emptyMessage="No matching groups."
            />
          </div>
          <div className="space-y-2">
            <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Status</span>
            <TypeaheadSelect
              ariaLabel="Status"
              options={statusOptions}
              value={filters.status}
              onChange={handleStatusChange}
              searchPlaceholder="Search statuses..."
              emptyMessage="No matching statuses."
            />
          </div>
          <div className="space-y-2">
            <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Priority</span>
            <TypeaheadSelect
              ariaLabel="Priority"
              options={priorityOptions}
              value={filters.priority}
              onChange={handlePriorityChange}
              searchPlaceholder="Search priorities..."
              emptyMessage="No matching priorities."
            />
          </div>
        </div>
      </div>

      {hasActiveFilters ? (
        <button
          onClick={handleClearFilters}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/50"
        >
          <X className="h-3 w-3" />
          Clear filters
        </button>
      ) : null}
    </div>
  );
}
