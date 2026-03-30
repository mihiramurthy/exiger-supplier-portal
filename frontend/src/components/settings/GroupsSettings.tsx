"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreHorizontal, Plus, Search } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

import { GroupAvatar } from "./GroupAvatar";
import {
  matchesGroupQuery,
  persistGroups,
  readStoredGroups,
  seededGroups,
  type GroupRecord,
} from "./groups-data";

export default function GroupsSettings() {
  const router = useRouter();
  const [groups, setGroups] = React.useState<GroupRecord[]>(seededGroups);
  const [searchQuery, setSearchQuery] = React.useState("");
  const deferredSearchQuery = React.useDeferredValue(searchQuery);

  React.useEffect(() => {
    const storedGroups = readStoredGroups();

    if (storedGroups) {
      setGroups(storedGroups);
    }
  }, []);

  const visibleGroups = groups
    .filter((group) => matchesGroupQuery(group, deferredSearchQuery))
    .sort((left, right) => left.name.localeCompare(right.name));

  function handleDeleteGroup(groupId: string) {
    const groupToDelete = groups.find((group) => group.id === groupId);

    if (!groupToDelete) {
      return;
    }

    if (!window.confirm(`Delete ${groupToDelete.name}?`)) {
      return;
    }

    const nextGroups = groups.filter((group) => group.id !== groupId);
    setGroups(nextGroups);
    persistGroups(nextGroups);
    toast.success("Group deleted.");
  }

  return (
    <section className="rounded-[2rem] border border-border bg-card p-8 shadow-sm dark:shadow-[0_24px_48px_rgba(2,6,23,0.4)]">
      <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Groups</h2>
          <p className="text-sm text-muted-foreground">
            Organize collaborators into groups for ownership, review, and workflow routing.
          </p>
        </div>

        <Button asChild className="h-11 rounded-[1rem] px-5 text-sm font-semibold">
          <Link href="/settings/groups/new">
            <Plus className="h-5 w-5" />
            Create group
          </Link>
        </Button>
      </header>

      <div className="relative mt-8">
        <Search className="pointer-events-none absolute left-6 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Filter by group name or member..."
          className="h-12 rounded-[1rem] border-border bg-background pl-14 pr-5 text-sm shadow-sm"
        />
      </div>

      <div className="mt-8 space-y-4">
        {visibleGroups.length ? (
          visibleGroups.map((group) => (
            <article
              key={group.id}
              className="flex flex-col gap-4 rounded-[1.5rem] border border-border bg-background/70 px-6 py-6 shadow-sm md:flex-row md:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-5">
                <GroupAvatar
                  name={group.name}
                  avatarTone={group.avatarTone}
                  avatarImageDataUrl={group.avatarImageDataUrl}
                  className="h-16 w-16 text-2xl"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="truncate text-lg font-semibold text-foreground">{group.name}</h3>
                    <span className="truncate text-sm font-medium text-muted-foreground">
                      @{group.handle}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {group.members.length} members
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <Button
                  variant="outline"
                  onClick={() => router.push(`/settings/groups/${group.id}`)}
                  className="h-11 rounded-[1rem] px-5 text-sm font-semibold"
                >
                  Manage
                </Button>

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
                  <DropdownMenuContent align="end" className="w-48 rounded-2xl p-1">
                    <DropdownMenuItem
                      onSelect={() => router.push(`/settings/groups/${group.id}/edit`)}
                    >
                      Edit group
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onSelect={() => handleDeleteGroup(group.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      Delete group
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-[1.5rem] border border-dashed border-border bg-background/60 px-6 py-16 text-center">
            <h3 className="text-lg font-semibold text-foreground">No groups found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Try a different filter or create a new group.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
