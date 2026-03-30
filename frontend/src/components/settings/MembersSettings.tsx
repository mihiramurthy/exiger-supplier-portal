"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Pencil, Plus, Save, Search, Trash2, UserMinus, UserPlus, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  avatarToneClasses,
  parseStoredMembers,
  persistMembers,
  seededMembers,
  type MemberRecord,
} from "@/components/settings/members-data";
import {
  getWorkspaceRoleLabel,
  getWorkspaceRoleName,
  type WorkspaceRole,
  workspaceRoleOptions,
} from "@/components/settings/role-labels";

type MembersTab = "active" | "inactive";
type MemberRole = WorkspaceRole;

type MemberDraft = Omit<MemberRecord, "id">;

function buildDefaultDraft(): MemberDraft {
  return {
    firstName: "",
    lastName: "",
    email: "",
    role: "MAKER",
    department: "",
    jobTitle: "",
    active: true,
    avatarTone: "blue",
    avatarImageDataUrl: null,
  };
}

function getInitials(firstName: string, lastName: string) {
  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.trim().toUpperCase();
  return initials || "SP";
}

function getFullName(member: Pick<MemberRecord, "firstName" | "lastName">) {
  return `${member.firstName} ${member.lastName}`.trim();
}

function getRoleOrder(role: MemberRole) {
  if (role === "ADMIN") {
    return 0;
  }

  if (role === "MAKER") {
    return 1;
  }

  return 2;
}

function memberMatchesSearch(member: MemberRecord, query: string) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return true;
  }

  return [
    member.firstName,
    member.lastName,
    member.email,
    member.department,
    member.jobTitle,
    getWorkspaceRoleLabel(member.role),
  ]
    .join(" ")
    .toLowerCase()
    .includes(normalizedQuery);
}

function createMemberId(email: string) {
  const emailPrefix = email.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return `${emailPrefix}-${Date.now()}`;
}

export default function MembersSettings() {
  const [members, setMembers] = React.useState<MemberRecord[]>(seededMembers);
  const [activeTab, setActiveTab] = React.useState<MembersTab>("active");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingMemberId, setEditingMemberId] = React.useState<string | null>(null);
  const [draftMember, setDraftMember] = React.useState<MemberDraft>(buildDefaultDraft);
  const deferredSearchQuery = React.useDeferredValue(searchQuery);

  React.useEffect(() => {
    const syncMembers = () => {
      const storedMembers = parseStoredMembers();

      if (storedMembers) {
        setMembers(storedMembers);
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncMembers();
      }
    };

    syncMembers();
    window.addEventListener("focus", syncMembers);
    window.addEventListener("storage", syncMembers);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", syncMembers);
      window.removeEventListener("storage", syncMembers);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const activeCount = members.filter((member) => member.active).length;
  const inactiveCount = members.length - activeCount;

  const visibleMembers = members
    .filter((member) => (activeTab === "active" ? member.active : !member.active))
    .filter((member) => memberMatchesSearch(member, deferredSearchQuery))
    .sort((left, right) => {
      const roleDifference = getRoleOrder(left.role) - getRoleOrder(right.role);

      if (roleDifference !== 0) {
        return roleDifference;
      }

      return getFullName(left).localeCompare(getFullName(right));
    });

  const groupedMembers = visibleMembers.reduce<Record<MemberRole, MemberRecord[]>>(
    (groups, member) => {
      groups[member.role] = [...groups[member.role], member];
      return groups;
    },
    { ADMIN: [], MAKER: [], VIEWER: [] }
  );

  function openCreateDialog() {
    setEditingMemberId(null);
    setDraftMember(buildDefaultDraft());
    setDialogOpen(true);
  }

  function openEditDialog(member: MemberRecord) {
    setEditingMemberId(member.id);
    setDraftMember({
      firstName: member.firstName,
      lastName: member.lastName,
      email: member.email,
      role: member.role,
      department: member.department,
      jobTitle: member.jobTitle,
      active: member.active,
      avatarTone: member.avatarTone,
      avatarImageDataUrl: member.avatarImageDataUrl,
    });
    setDialogOpen(true);
  }

  function closeDialog() {
    setDialogOpen(false);
    setEditingMemberId(null);
    setDraftMember(buildDefaultDraft());
  }

  function updateDraftField<Key extends keyof MemberDraft>(key: Key, value: MemberDraft[Key]) {
    setDraftMember((currentDraft) => ({
      ...currentDraft,
      [key]: value,
    }));
  }

  function saveMembers(nextMembers: MemberRecord[]) {
    setMembers(nextMembers);
    persistMembers(nextMembers);
  }

  function handleSaveMember() {
    const normalizedDraft: MemberDraft = {
      ...draftMember,
      firstName: draftMember.firstName.trim(),
      lastName: draftMember.lastName.trim(),
      email: draftMember.email.trim(),
      department: draftMember.department.trim(),
      jobTitle: draftMember.jobTitle.trim(),
    };

    if (!normalizedDraft.firstName || !normalizedDraft.lastName) {
      toast.error("First name and last name are required.");
      return;
    }

    if (!normalizedDraft.email || !normalizedDraft.email.includes("@")) {
      toast.error("Enter a valid email address.");
      return;
    }

    const duplicateMember = members.find(
      (member) =>
        member.email.toLowerCase() === normalizedDraft.email.toLowerCase() &&
        member.id !== editingMemberId
    );

    if (duplicateMember) {
      toast.error("A member with that email already exists.");
      return;
    }

    if (editingMemberId) {
      const nextMembers = members.map((member) =>
        member.id === editingMemberId ? { ...member, ...normalizedDraft } : member
      );

      saveMembers(nextMembers);
      toast.success("Member updated.");
    } else {
      const nextMember: MemberRecord = {
        id: createMemberId(normalizedDraft.email),
        ...normalizedDraft,
      };

      saveMembers([nextMember, ...members]);
      toast.success("Member added.");
    }

    closeDialog();
  }

  function handleRemoveMember() {
    if (!editingMemberId) {
      return;
    }

    const memberToRemove = members.find((member) => member.id === editingMemberId);

    if (!memberToRemove) {
      return;
    }

    if (!window.confirm(`Remove ${getFullName(memberToRemove)} from the workspace?`)) {
      return;
    }

    const nextMembers = members.filter((member) => member.id !== editingMemberId);
    saveMembers(nextMembers);
    closeDialog();
    toast.success("Member removed.");
  }

  function handleStatusChange(nextActive: boolean) {
    if (!editingMemberId) {
      updateDraftField("active", nextActive);
      return;
    }

    const memberToUpdate = members.find((member) => member.id === editingMemberId);

    if (!memberToUpdate) {
      return;
    }

    const nextMembers = members.map((member) =>
      member.id === editingMemberId ? { ...member, active: nextActive } : member
    );

    saveMembers(nextMembers);
    closeDialog();
    toast.success(nextActive ? "Member reactivated." : "Member deactivated.");
  }

  async function handleAvatarSelection(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result;

      if (typeof result === "string") {
        updateDraftField("avatarImageDataUrl", result);
      }
    };

    reader.readAsDataURL(selectedFile);
  }

  return (
    <section className="rounded-[2rem] border border-border bg-card p-8 shadow-sm dark:shadow-[0_24px_48px_rgba(2,6,23,0.4)]">
      <header className="space-y-4">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Members</h2>
          <p className="text-sm text-muted-foreground">
            Need to invite others to Supplier Portal? Ask a workspace{" "}
            {getWorkspaceRoleName("ADMIN")} to add them.
          </p>
        </div>
        <Separator />
      </header>

      <div className="space-y-6 pt-8">
        <div className="rounded-[1.35rem] border border-border bg-background/70 px-6 py-5 text-sm text-muted-foreground">
          Only members with the {getWorkspaceRoleName("ADMIN")} role can add people to Supplier
          Portal.
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-8 border-b border-border">
            <MembersTabButton
              active={activeTab === "active"}
              count={activeCount}
              label="Activated"
              onClick={() => setActiveTab("active")}
            />
            <MembersTabButton
              active={activeTab === "inactive"}
              count={inactiveCount}
              label="Deactivated"
              onClick={() => setActiveTab("inactive")}
            />
          </div>

          <Button
            onClick={openCreateDialog}
            className="h-11 rounded-[1rem] px-5 text-sm font-semibold"
          >
            <Plus className="h-5 w-5" />
            Add Member
          </Button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search..."
            className="h-12 rounded-[1rem] border-border bg-background pl-12 pr-5 text-sm shadow-sm"
          />
        </div>

        {visibleMembers.length > 0 ? (
          <div className="space-y-6">
            {(["ADMIN", "MAKER", "VIEWER"] as const).map((role) => {
              const roleMembers = groupedMembers[role];

              if (!roleMembers.length) {
                return null;
              }

              return (
                <section key={role} className="space-y-4">
                  <div className="text-sm font-semibold text-muted-foreground">
                    {getWorkspaceRoleName(role)} ({roleMembers.length})
                  </div>
                  <div className="space-y-4">
                    {roleMembers.map((member) => (
                      <MemberRow
                        key={member.id}
                        member={member}
                        onEdit={() => openEditDialog(member)}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[1.35rem] border border-dashed border-border bg-background/50 px-6 py-12 text-center">
            <h3 className="text-lg font-semibold text-foreground">No members found</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Try adjusting your search or switch tabs to see more workspace members.
            </p>
          </div>
        )}
      </div>

      <MemberDialog
        draftMember={draftMember}
        isCreateMode={!editingMemberId}
        onClose={closeDialog}
        onDraftChange={updateDraftField}
        onOpenChange={setDialogOpen}
        onRemove={handleRemoveMember}
        onSave={handleSaveMember}
        onStatusChange={handleStatusChange}
        onAvatarSelection={handleAvatarSelection}
        open={dialogOpen}
      />
    </section>
  );
}

function MembersTabButton({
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
      className={cn(
        "border-b-[3px] -mb-px inline-flex items-center gap-3 px-0 pb-4 text-sm font-semibold transition-colors",
        active
          ? "border-foreground text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground"
      )}
    >
      <span>{label}</span>
      <span>{count}</span>
    </button>
  );
}

function MemberRow({ member, onEdit }: { member: MemberRecord; onEdit: () => void }) {
  return (
    <article className="flex items-center gap-4 rounded-[1.35rem] border border-border bg-background/70 px-5 py-5 shadow-sm transition-colors hover:border-primary/20">
      <MemberAvatar member={member} className="h-[3.5rem] w-[3.5rem] text-lg" />

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-semibold text-foreground">{getFullName(member)}</h3>
        <p className="truncate text-sm text-muted-foreground">{member.email}</p>
      </div>

      <div className="hidden text-sm font-semibold text-muted-foreground md:block">
        {getWorkspaceRoleName(member.role)}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={onEdit}
        className="h-11 w-11 rounded-full text-muted-foreground hover:text-foreground"
        aria-label={`Edit ${getFullName(member)}`}
      >
        <Pencil className="h-5 w-5" />
      </Button>
    </article>
  );
}

function MemberAvatar({
  member,
  className,
}: {
  member: Pick<MemberRecord, "avatarTone" | "avatarImageDataUrl" | "firstName" | "lastName">;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white shadow-sm",
        !member.avatarImageDataUrl && avatarToneClasses[member.avatarTone],
        className
      )}
      style={
        member.avatarImageDataUrl
          ? {
              backgroundImage: `url(${member.avatarImageDataUrl})`,
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              backgroundSize: "cover",
            }
          : undefined
      }
    >
      {member.avatarImageDataUrl ? null : getInitials(member.firstName, member.lastName)}
    </div>
  );
}

function MemberDialog({
  draftMember,
  isCreateMode,
  onClose,
  onDraftChange,
  onOpenChange,
  onRemove,
  onSave,
  onStatusChange,
  onAvatarSelection,
  open,
}: {
  draftMember: MemberDraft;
  isCreateMode: boolean;
  onClose: () => void;
  onDraftChange: <Key extends keyof MemberDraft>(key: Key, value: MemberDraft[Key]) => void;
  onOpenChange: (open: boolean) => void;
  onRemove: () => void;
  onSave: () => void;
  onStatusChange: (nextActive: boolean) => void;
  onAvatarSelection: (event: React.ChangeEvent<HTMLInputElement>) => void;
  open: boolean;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);

        if (!nextOpen) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(94vw,760px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
          <div className="flex items-start justify-between border-b border-border px-8 py-7">
            <div className="space-y-1">
              <Dialog.Title className="text-xl font-semibold tracking-tight text-foreground">
                {isCreateMode ? "Add Member" : "Edit Member"}
              </Dialog.Title>
              <Dialog.Description className="text-sm text-muted-foreground">
                Manage workspace access, identity details, and member status.
              </Dialog.Description>
            </div>

            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <X className="h-5 w-5" />
              </Button>
            </Dialog.Close>
          </div>

          <div className="space-y-6 px-8 py-7">
            <FormField label="Avatar">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <MemberAvatar member={draftMember} className="h-14 w-14 text-lg" />
                <Input
                  type="file"
                  accept="image/*"
                  onChange={onAvatarSelection}
                  className="h-12 rounded-[1rem] text-sm file:mr-4 file:h-auto file:rounded-md file:px-0"
                />
              </div>
            </FormField>

            <div className="grid gap-5 md:grid-cols-2">
              <FormField label="First name *">
                <Input
                  value={draftMember.firstName}
                  onChange={(event) => onDraftChange("firstName", event.target.value)}
                  className="h-12 rounded-[1rem] text-base"
                />
              </FormField>

              <FormField label="Last name *">
                <Input
                  value={draftMember.lastName}
                  onChange={(event) => onDraftChange("lastName", event.target.value)}
                  className="h-12 rounded-[1rem] text-base"
                />
              </FormField>
            </div>

            <FormField label="Email *">
              <Input
                type="email"
                value={draftMember.email}
                onChange={(event) => onDraftChange("email", event.target.value)}
                className="h-12 rounded-[1rem] text-base"
              />
            </FormField>

            <FormField label="Role">
              <select
                value={draftMember.role}
                onChange={(event) => onDraftChange("role", event.target.value as MemberRole)}
                className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-12 w-full rounded-[1rem] border px-4 text-base shadow-xs outline-none focus-visible:ring-[3px]"
              >
                {workspaceRoleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>

            <label className="flex items-center gap-3 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={draftMember.active}
                onChange={(event) => onDraftChange("active", event.target.checked)}
                className="border-input text-primary focus-visible:ring-ring/50 h-5 w-5 rounded border shadow-xs focus-visible:ring-[3px]"
              />
              Active member
            </label>

            <Separator />

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                {!isCreateMode ? (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => onStatusChange(!draftMember.active)}
                      className="rounded-[1rem] px-5"
                    >
                      {draftMember.active ? (
                        <>
                          <UserMinus className="h-4 w-4" />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-4 w-4" />
                          Reactivate
                        </>
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={onRemove}
                      className="rounded-[1rem] px-4 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </Button>
                  </>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <Button variant="outline" onClick={onClose} className="rounded-[1rem] px-6">
                  Cancel
                </Button>
                <Button onClick={onSave} className="rounded-[1rem] px-6">
                  <Save className="h-4 w-4" />
                  {isCreateMode ? "Add Member" : "Save Changes"}
                </Button>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5">
      <Label className="text-base font-medium text-foreground">{label}</Label>
      {children}
    </div>
  );
}
