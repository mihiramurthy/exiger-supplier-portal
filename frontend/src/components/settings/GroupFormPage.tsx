"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import { GroupAvatar } from "./GroupAvatar";
import {
  createNextGroupId,
  normalizeGroupHandle,
  persistGroups,
  readStoredGroups,
  seededGroups,
  type GroupAvatarTone,
  type GroupRecord,
} from "./groups-data";

type GroupDraft = {
  name: string;
  handle: string;
  description: string;
  avatarTone: GroupAvatarTone;
  avatarImageDataUrl: string | null;
};

function buildEmptyDraft(): GroupDraft {
  return {
    name: "",
    handle: "",
    description: "",
    avatarTone: "blue",
    avatarImageDataUrl: null,
  };
}

export default function GroupFormPage({
  mode,
  groupId,
}: {
  mode: "create" | "edit";
  groupId?: string;
}) {
  const router = useRouter();
  const [groups, setGroups] = React.useState<GroupRecord[]>(seededGroups);
  const [draft, setDraft] = React.useState<GroupDraft>(buildEmptyDraft);
  const [loaded, setLoaded] = React.useState(mode === "create");
  const [isPending, startTransition] = React.useTransition();

  React.useEffect(() => {
    const nextGroups = readStoredGroups() ?? seededGroups;
    setGroups(nextGroups);

    if (mode === "edit") {
      const group = nextGroups.find((item) => item.id === groupId);

      if (group) {
        setDraft({
          name: group.name,
          handle: group.handle,
          description: group.description,
          avatarTone: group.avatarTone,
          avatarImageDataUrl: group.avatarImageDataUrl,
        });
      }

      setLoaded(true);
      return;
    }

    setLoaded(true);
  }, [groupId, mode]);

  const currentGroup =
    mode === "edit" ? (groups.find((group) => group.id === groupId) ?? null) : null;
  const normalizedHandle = normalizeGroupHandle(draft.handle);
  const hasRequiredFields = Boolean(draft.name.trim() && normalizedHandle);

  function handleDraftChange<Key extends keyof GroupDraft>(key: Key, value: GroupDraft[Key]) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      [key]: value,
    }));
  }

  function handleSave() {
    const normalizedName = draft.name.trim();
    const normalizedDescription = draft.description.trim();
    const normalizedGroupHandle = normalizeGroupHandle(draft.handle);

    if (!normalizedName) {
      toast.error("Group name is required.");
      return;
    }

    if (!normalizedGroupHandle) {
      toast.error("Group handle is required.");
      return;
    }

    const duplicateHandle = groups.find(
      (group) =>
        group.handle === normalizedGroupHandle && (mode === "create" || group.id !== groupId)
    );

    if (duplicateHandle) {
      toast.error("A group with that handle already exists.");
      return;
    }

    if (mode === "create") {
      const nextGroup: GroupRecord = {
        id: createNextGroupId(groups),
        name: normalizedName,
        handle: normalizedGroupHandle,
        description: normalizedDescription,
        avatarTone: draft.avatarTone,
        avatarImageDataUrl: draft.avatarImageDataUrl,
        members: [],
        tasks: [],
        questionnaires: [],
      };

      const nextGroups = [...groups, nextGroup];
      setGroups(nextGroups);
      persistGroups(nextGroups);
      toast.success("Group created.");
      startTransition(() => {
        router.push(`/settings/groups/${nextGroup.id}`);
      });
      return;
    }

    if (!currentGroup) {
      toast.error("Group not found.");
      return;
    }

    const nextGroups = groups.map((group) =>
      group.id === currentGroup.id
        ? {
            ...group,
            name: normalizedName,
            handle: normalizedGroupHandle,
            description: normalizedDescription,
            avatarTone: draft.avatarTone,
            avatarImageDataUrl: draft.avatarImageDataUrl,
          }
        : group
    );

    setGroups(nextGroups);
    persistGroups(nextGroups);
    toast.success("Group updated.");
    startTransition(() => {
      router.push(`/settings/groups/${currentGroup.id}`);
    });
  }

  if (mode === "edit" && loaded && !currentGroup) {
    return (
      <section className="rounded-[2rem] border border-border bg-card p-8 shadow-sm dark:shadow-[0_24px_48px_rgba(2,6,23,0.4)]">
        <Link
          href="/settings/groups"
          className="inline-flex items-center gap-2 text-base text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
          Back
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
        href={mode === "edit" && groupId ? `/settings/groups/${groupId}` : "/settings/groups"}
        className="inline-flex items-center gap-2 text-base text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-5 w-5" />
        Back
      </Link>

      <div className="mt-8 space-y-8">
        <header className="space-y-1">
          <h2 className="text-[2.1rem] font-semibold tracking-[-0.03em] text-foreground">
            {mode === "create" ? "Create Group" : "Edit Group"}
          </h2>
          <p className="text-base text-muted-foreground">
            Define a group identity others can use for mentions, ownership, and workflow routing.
          </p>
        </header>

        <Separator />

        <div className="space-y-8">
          <div className="space-y-4">
            <Label className="text-[0.95rem] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
              Avatar
            </Label>
            <GroupAvatar
              name={draft.name}
              avatarTone={draft.avatarTone}
              avatarImageDataUrl={draft.avatarImageDataUrl}
              className="h-20 w-20 text-[2rem]"
            />
          </div>

          <FormField label="Name">
            <Input
              value={draft.name}
              onChange={(event) => handleDraftChange("name", event.target.value)}
              placeholder="Enter a group name..."
              className="h-14 rounded-[1rem] text-lg"
            />
          </FormField>

          <FormField
            label="Handle"
            description="Use the handle to mention all members of the group. It should be all lowercase, with no spaces."
          >
            <div className="relative">
              <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-xl text-muted-foreground">
                @
              </span>
              <Input
                value={draft.handle}
                onChange={(event) =>
                  handleDraftChange("handle", normalizeGroupHandle(event.target.value))
                }
                placeholder="Enter a group handle..."
                className="h-14 rounded-[1rem] pl-11 text-lg"
              />
            </div>
          </FormField>

          <FormField label="Description">
            <textarea
              value={draft.description}
              onChange={(event) => handleDraftChange("description", event.target.value)}
              placeholder="Describe the group for others to know what it does..."
              className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 min-h-36 w-full rounded-[1rem] border px-5 py-4 text-lg shadow-xs outline-none focus-visible:ring-[3px]"
            />
          </FormField>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button
            onClick={handleSave}
            disabled={!hasRequiredFields || isPending}
            className="h-14 rounded-[1rem] px-7 text-base font-semibold"
          >
            {mode === "create" ? "Create" : "Save changes"}
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-14 rounded-[1rem] px-7 text-base font-semibold"
          >
            <Link
              href={mode === "edit" && groupId ? `/settings/groups/${groupId}` : "/settings/groups"}
            >
              Cancel
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function FormField({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2.5">
      <Label className="text-[0.95rem] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
        {label}
      </Label>
      {children}
      {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
    </div>
  );
}
