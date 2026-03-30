"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MoreHorizontal, Search, UserPlus, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  isArchivedAnalyticsTask,
  readAnalyticsTaskRecords,
  workAnalyticsUpdatedEventName,
  type AnalyticsTaskRecord,
} from "@/lib/work-analytics-store";
import { getWorkspaceRoleName } from "./role-labels";

import { GroupAvatar } from "./GroupAvatar";
import {
  persistGroups,
  readStoredGroups,
  seededGroups,
  type GroupMemberSummary,
  type GroupRecord,
  type GroupTaskSummary,
} from "./groups-data";
import { parseStoredMembers, seededMembers, type MemberRecord } from "./members-data";

type GroupTab = "members" | "tasks";

export default function GroupDetailPage({ groupId }: { groupId: string }) {
  const router = useRouter();
  const [groups, setGroups] = React.useState<GroupRecord[]>(seededGroups);
  const [workspaceMembers, setWorkspaceMembers] = React.useState<MemberRecord[]>(seededMembers);
  const [taskRecords, setTaskRecords] = React.useState<AnalyticsTaskRecord[] | null>(null);
  const [activeTab, setActiveTab] = React.useState<GroupTab>("members");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [memberPickerOpen, setMemberPickerOpen] = React.useState(false);
  const [memberPickerQuery, setMemberPickerQuery] = React.useState("");
  const deferredSearchQuery = React.useDeferredValue(searchQuery);
  const deferredMemberPickerQuery = React.useDeferredValue(memberPickerQuery);
  const memberPickerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const storedGroups = readStoredGroups();
    const storedMembers = parseStoredMembers();
    const storedTasks = readAnalyticsTaskRecords();

    if (storedGroups) {
      setGroups(storedGroups);
    }

    if (storedMembers) {
      setWorkspaceMembers(storedMembers);
    }

    setTaskRecords(storedTasks);
  }, []);

  React.useEffect(() => {
    const syncStoredSettings = () => {
      setGroups(readStoredGroups() ?? seededGroups);
      setWorkspaceMembers(parseStoredMembers() ?? seededMembers);
      setTaskRecords(readAnalyticsTaskRecords());
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncStoredSettings();
      }
    };

    window.addEventListener("focus", syncStoredSettings);
    window.addEventListener("storage", syncStoredSettings);
    window.addEventListener(workAnalyticsUpdatedEventName, syncStoredSettings as EventListener);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", syncStoredSettings);
      window.removeEventListener("storage", syncStoredSettings);
      window.removeEventListener(
        workAnalyticsUpdatedEventName,
        syncStoredSettings as EventListener
      );
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  React.useEffect(() => {
    if (!memberPickerOpen) {
      setMemberPickerQuery("");
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (memberPickerRef.current?.contains(event.target as Node)) {
        return;
      }

      setMemberPickerOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [memberPickerOpen]);

  const group = groups.find((item) => item.id === groupId) ?? null;
  const groupMemberIds = React.useMemo(
    () => new Set(group?.members.map((member) => member.id) ?? []),
    [group]
  );
  const filteredMembers = group
    ? group.members.filter((member) =>
        `${member.name} ${member.email}`
          .toLowerCase()
          .includes(deferredSearchQuery.trim().toLowerCase())
      )
    : [];
  const normalizedQuery = deferredSearchQuery.trim().toLowerCase();
  const groupTasks = React.useMemo(() => {
    if (!group) {
      return [];
    }

    if (!taskRecords) {
      return group.tasks;
    }

    return taskRecords
      .filter((task) => task.groupId === group.id && !isArchivedAnalyticsTask(task))
      .map<GroupTaskSummary>((task) => ({
        id: task.id,
        title: task.title,
        summary: task.detail,
        status: getGroupTaskStatus(task.status),
        dueLabel: task.dueLabel,
      }));
  }, [group, taskRecords]);
  const addableMembers = React.useMemo(() => {
    if (!group) {
      return [];
    }

    const normalizedAddQuery = deferredMemberPickerQuery.trim().toLowerCase();

    return workspaceMembers
      .filter((member) => member.active && !groupMemberIds.has(member.id))
      .filter((member) =>
        [member.firstName, member.lastName, member.email, getWorkspaceRoleName(member.role)]
          .join(" ")
          .toLowerCase()
          .includes(normalizedAddQuery)
      )
      .sort((left, right) =>
        `${left.firstName} ${left.lastName}`.localeCompare(`${right.firstName} ${right.lastName}`)
      );
  }, [deferredMemberPickerQuery, group, groupMemberIds, workspaceMembers]);
  const filteredTasks = group
    ? groupTasks.filter((task) =>
        [task.title, task.summary, task.status, task.dueLabel]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery)
      )
    : [];

  function saveGroups(nextGroups: GroupRecord[]) {
    setGroups(nextGroups);
    persistGroups(nextGroups);
  }

  function handleAddMember(memberId: string) {
    if (!group) {
      return;
    }

    const memberToAdd = workspaceMembers.find((member) => member.id === memberId);

    if (!memberToAdd || groupMemberIds.has(memberId)) {
      return;
    }

    const nextGroupMember: GroupMemberSummary = {
      id: memberToAdd.id,
      name: `${memberToAdd.firstName} ${memberToAdd.lastName}`.trim(),
      email: memberToAdd.email,
      avatarTone: memberToAdd.avatarTone,
      avatarImageDataUrl: memberToAdd.avatarImageDataUrl,
    };

    const nextGroups = groups.map((item) =>
      item.id === group.id ? { ...item, members: [...item.members, nextGroupMember] } : item
    );

    saveGroups(nextGroups);
    setMemberPickerQuery("");
    setMemberPickerOpen(false);
    toast.success(`${nextGroupMember.name} added to ${group.name}.`);
  }

  function handleRemoveMember(memberId: string) {
    if (!group) {
      return;
    }

    const memberToRemove = group.members.find((member) => member.id === memberId);

    if (!memberToRemove) {
      return;
    }

    const nextGroups = groups.map((item) =>
      item.id === group.id
        ? { ...item, members: item.members.filter((member) => member.id !== memberId) }
        : item
    );

    saveGroups(nextGroups);
    toast.success(`${memberToRemove.name} removed from ${group.name}.`);
  }

  function handleDeleteGroup() {
    if (!group) {
      return;
    }

    if (!window.confirm(`Delete ${group.name}?`)) {
      return;
    }

    const nextGroups = groups.filter((item) => item.id !== group.id);
    saveGroups(nextGroups);
    toast.success("Group deleted.");
    router.push("/settings/groups");
  }

  if (!group) {
    return (
      <section className="rounded-[2rem] border border-border bg-card p-8 shadow-sm dark:shadow-[0_24px_48px_rgba(2,6,23,0.4)]">
        <Link
          href="/settings/groups"
          className="inline-flex items-center gap-2 text-base text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
          Groups
        </Link>

        <div className="mt-8 rounded-[1.4rem] border border-dashed border-border bg-background/60 px-6 py-14 text-center">
          <h2 className="text-xl font-semibold text-foreground">Group not found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The requested group could not be found in this workspace.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-[2rem] border border-border bg-card p-8 shadow-sm dark:shadow-[0_24px_48px_rgba(2,6,23,0.4)]">
      <Link
        href="/settings/groups"
        className="inline-flex items-center gap-2 text-base text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-5 w-5" />
        Groups
      </Link>

      <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-center gap-5">
          <GroupAvatar
            name={group.name}
            avatarTone={group.avatarTone}
            avatarImageDataUrl={group.avatarImageDataUrl}
            className="h-[5.25rem] w-[5.25rem] text-[2rem]"
          />

          <div>
            <h2 className="text-[2rem] font-semibold tracking-[-0.03em] text-foreground">
              {group.name}
            </h2>
            <p className="text-[1.15rem] text-muted-foreground">@{group.handle}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-12 w-12 rounded-full text-foreground"
              >
                <MoreHorizontal className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44 rounded-2xl p-1">
              <DropdownMenuItem
                onSelect={handleDeleteGroup}
                className="text-destructive focus:text-destructive"
              >
                Delete group
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            asChild
            variant="outline"
            className="h-14 rounded-[1.1rem] px-6 text-base font-semibold"
          >
            <Link href={`/settings/groups/${group.id}/edit`}>Edit group</Link>
          </Button>
        </div>
      </div>

      <div className="mt-8 flex items-end gap-9 border-b border-border">
        <GroupTabButton
          active={activeTab === "members"}
          count={group.members.length}
          label="Members"
          onClick={() => setActiveTab("members")}
        />
        <GroupTabButton
          active={activeTab === "tasks"}
          count={groupTasks.length}
          label="Tasks"
          onClick={() => setActiveTab("tasks")}
        />
      </div>

      <div className="mt-7 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-6 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={activeTab === "members" ? "Search members..." : "Search tasks..."}
            className="h-[3.9rem] rounded-[1.2rem] border-border bg-background pl-14 pr-5 text-lg shadow-sm"
          />
        </div>

        {activeTab === "members" ? (
          <div ref={memberPickerRef} className="relative lg:w-[20rem]">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMemberPickerOpen((currentOpen) => !currentOpen)}
              className="h-[3.9rem] w-full rounded-[1.2rem] px-5 text-base font-semibold"
            >
              <UserPlus className="h-5 w-5" />
              Add members
            </Button>

            {memberPickerOpen ? (
              <div className="absolute right-0 top-full z-30 mt-3 w-full overflow-hidden rounded-[1.2rem] border border-border bg-card shadow-[0_20px_40px_rgba(15,23,42,0.18)] dark:shadow-[0_24px_44px_rgba(2,6,23,0.5)]">
                <div className="border-b border-border p-3">
                  <Input
                    autoFocus
                    value={memberPickerQuery}
                    onChange={(event) => setMemberPickerQuery(event.target.value)}
                    placeholder="Search workspace members..."
                    className="h-11 rounded-[0.9rem] border-border bg-background"
                  />
                </div>

                <div className="max-h-72 overflow-y-auto p-2">
                  {addableMembers.length > 0 ? (
                    addableMembers.map((member) => (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => handleAddMember(member.id)}
                        className="flex w-full items-center justify-between gap-4 rounded-[0.95rem] px-3 py-3 text-left transition-colors hover:bg-accent"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {member.firstName} {member.lastName}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                          Add
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="px-3 py-4 text-sm text-muted-foreground">
                      No matching workspace members are available to add.
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-7">
        {activeTab === "members" ? (
          filteredMembers.length ? (
            <div className="space-y-3">
              {filteredMembers.map((member) => (
                <article
                  key={member.id}
                  className="group flex items-center gap-4 rounded-[1.35rem] border border-border bg-background/70 px-5 py-4 shadow-sm"
                >
                  <GroupAvatar
                    name={member.name}
                    avatarTone={member.avatarTone}
                    avatarImageDataUrl={member.avatarImageDataUrl}
                    className="h-[3.25rem] w-[3.25rem] text-lg"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-foreground">
                      {member.name}
                    </h3>
                    <p className="truncate text-sm text-muted-foreground">{member.email}</p>
                  </div>

                  <div className="ml-auto flex items-center gap-3">
                    <span className="hidden text-sm font-semibold text-muted-foreground md:inline-flex">
                      {getWorkspaceRoleName(
                        workspaceMembers.find((workspaceMember) => workspaceMember.id === member.id)
                          ?.role ?? "VIEWER"
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover:opacity-100 group-focus-within:opacity-100"
                      aria-label={`Remove ${member.name} from ${group.name}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyStateMessage
              title={
                deferredSearchQuery.trim()
                  ? "No members match your search."
                  : "No members are assigned to this group yet."
              }
            />
          )
        ) : filteredTasks.length ? (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <TaskSummaryCard key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <EmptyStateMessage
            title={
              normalizedQuery
                ? "No tasks match your search."
                : "No tasks are assigned to this group yet."
            }
          />
        )}
      </div>
    </section>
  );
}

function GroupTabButton({
  active,
  count,
  label,
  onClick,
}: {
  active: boolean;
  count: number;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border-b-[3px] -mb-px inline-flex items-center gap-4 px-0 pb-4 text-[1.1rem] font-semibold transition-colors ${
        active
          ? "border-foreground text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground"
      }`}
    >
      <span>{label}</span>
      <span>{count}</span>
    </button>
  );
}

function TaskSummaryCard({ task }: { task: GroupTaskSummary }) {
  return (
    <article className="rounded-[1.35rem] border border-border bg-background/70 px-5 py-4 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">{task.title}</h3>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{task.summary}</p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {task.dueLabel}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getTaskStatusClasses(task.status)}`}
        >
          {task.status}
        </span>
      </div>
    </article>
  );
}

function getTaskStatusClasses(status: GroupTaskSummary["status"]) {
  switch (status) {
    case "Done":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200";
    case "In Progress":
      return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200";
    case "Blocked":
      return "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200";
    default:
      return "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200";
  }
}

function getGroupTaskStatus(status: AnalyticsTaskRecord["status"]): GroupTaskSummary["status"] {
  switch (status) {
    case "done":
      return "Done";
    case "in-progress":
      return "In Progress";
    case "blocked":
      return "Blocked";
    default:
      return "To Do";
  }
}

function EmptyStateMessage({ title }: { title: string }) {
  return (
    <div className="rounded-[1.35rem] border border-border bg-background/70 px-5 py-8 text-[1.05rem] text-muted-foreground">
      {title}
    </div>
  );
}
