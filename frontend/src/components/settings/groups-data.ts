import { seededMembers, type AvatarTone, type MemberRecord } from "./members-data";

export type GroupAvatarTone = AvatarTone;

export type GroupMemberSummary = {
  id: string;
  name: string;
  email: string;
  avatarTone: GroupAvatarTone;
  avatarImageDataUrl: string | null;
};

export type GroupTaskSummary = {
  id: string;
  title: string;
  summary: string;
  status: "To Do" | "In Progress" | "Blocked" | "Done";
  dueLabel: string;
};

export type GroupQuestionnaireSummary = {
  id: string;
  title: string;
  summary: string;
  status: "Not Started" | "In Review" | "Submitted";
  dueLabel: string;
};

export type GroupRecord = {
  id: string;
  name: string;
  handle: string;
  description: string;
  avatarTone: GroupAvatarTone;
  avatarImageDataUrl: string | null;
  members: GroupMemberSummary[];
  tasks: GroupTaskSummary[];
  questionnaires: GroupQuestionnaireSummary[];
};

type StoredGroupRecord = Omit<GroupRecord, "tasks" | "questionnaires"> & {
  tasks?: GroupTaskSummary[];
  questionnaires?: GroupQuestionnaireSummary[];
  products?: string[];
};

const legacyGroupsMigrationStorageKey = "supplier-portal-settings-teams-v1";
export const groupsStorageKey = "supplier-portal-settings-groups-v2";

export const groupAvatarToneClasses: Record<GroupAvatarTone, string> = {
  blue: "bg-blue-500",
  violet: "bg-violet-500",
  orange: "bg-orange-500",
  pink: "bg-pink-500",
  indigo: "bg-indigo-500",
  emerald: "bg-emerald-500",
  cyan: "bg-cyan-600",
  red: "bg-rose-500",
};

function toGroupMemberSummary(member: MemberRecord): GroupMemberSummary {
  return {
    id: member.id,
    name: `${member.firstName} ${member.lastName}`.trim(),
    email: member.email,
    avatarTone: member.avatarTone,
    avatarImageDataUrl: member.avatarImageDataUrl,
  };
}

const splitIndex = Math.ceil(seededMembers.length / 2);
const complianceMembers = seededMembers.slice(0, splitIndex).map(toGroupMemberSummary);
const engineeringMembers = seededMembers.slice(splitIndex).map(toGroupMemberSummary);

export const seededGroups: GroupRecord[] = [
  {
    id: "2",
    name: "Compliance",
    handle: "compliance",
    description: "Owns audit readiness, policy coverage, and control exceptions.",
    avatarTone: "blue",
    avatarImageDataUrl: null,
    members: complianceMembers,
    tasks: [
      {
        id: "compliance-task-1",
        title: "Review policy exception package",
        summary: "Validate supporting controls before routing the exception for approval.",
        status: "In Progress",
        dueLabel: "Today 4:00 PM",
      },
      {
        id: "compliance-task-2",
        title: "Finalize sanctions screening notes",
        summary: "Complete analyst notes and confirm the escalation path is captured.",
        status: "To Do",
        dueLabel: "Tomorrow",
      },
      {
        id: "compliance-task-3",
        title: "Close vendor remediation follow-up",
        summary: "Confirm evidence upload and mark the remediation item complete.",
        status: "Done",
        dueLabel: "Completed Mar 28",
      },
      {
        id: "compliance-task-4",
        title: "Resolve missing control mapping",
        summary: "The submission is blocked until the final policy mapping is attached.",
        status: "Blocked",
        dueLabel: "Needs update",
      },
    ],
    questionnaires: [
      {
        id: "compliance-questionnaire-1",
        title: "Third-Party Risk Questionnaire",
        summary: "Pending final answers on data access and incident response coverage.",
        status: "In Review",
        dueLabel: "Due Apr 2",
      },
      {
        id: "compliance-questionnaire-2",
        title: "Operational Resilience Questionnaire",
        summary: "Ready for supplier completion before the next governance checkpoint.",
        status: "Not Started",
        dueLabel: "Due Apr 5",
      },
      {
        id: "compliance-questionnaire-3",
        title: "Ethics & Compliance Questionnaire",
        summary: "Submitted and waiting for the final approval note from legal.",
        status: "Submitted",
        dueLabel: "Submitted Mar 27",
      },
    ],
  },
  {
    id: "3",
    name: "Engineering",
    handle: "engineering",
    description: "Supports automation, integrations, and workflow delivery across the portal.",
    avatarTone: "blue",
    avatarImageDataUrl: null,
    members: engineeringMembers,
    tasks: [
      {
        id: "engineering-task-1",
        title: "Patch workflow retry handling",
        summary: "Ship the retry guard before the next ingestion window opens.",
        status: "In Progress",
        dueLabel: "Today 6:30 PM",
      },
      {
        id: "engineering-task-2",
        title: "Backfill supplier sync failures",
        summary: "Retry the failed records from last night's bulk sync run.",
        status: "To Do",
        dueLabel: "Tomorrow",
      },
      {
        id: "engineering-task-3",
        title: "Investigate webhook timeout",
        summary: "The callback is intermittently timing out during questionnaire submits.",
        status: "Blocked",
        dueLabel: "Needs infra input",
      },
    ],
    questionnaires: [
      {
        id: "engineering-questionnaire-1",
        title: "Security Controls Questionnaire",
        summary: "Engineering review is in progress for the encryption and logging responses.",
        status: "In Review",
        dueLabel: "Due Apr 1",
      },
      {
        id: "engineering-questionnaire-2",
        title: "Privacy Impact Questionnaire",
        summary: "Submitted after the API data retention updates were approved.",
        status: "Submitted",
        dueLabel: "Submitted Mar 26",
      },
    ],
  },
];

const seededGroupsById = new Map(seededGroups.map((group) => [group.id, group] as const));

function normalizeStoredGroupRecord(group: StoredGroupRecord): GroupRecord {
  const seededMatch = seededGroupsById.get(group.id);

  return {
    id: group.id,
    name: group.name,
    handle: group.handle,
    description: group.description,
    avatarTone: group.avatarTone,
    avatarImageDataUrl: group.avatarImageDataUrl ?? null,
    members: Array.isArray(group.members) ? group.members : (seededMatch?.members ?? []),
    tasks: Array.isArray(group.tasks) ? group.tasks : (seededMatch?.tasks ?? []),
    questionnaires: Array.isArray(group.questionnaires)
      ? group.questionnaires
      : (seededMatch?.questionnaires ?? []),
  };
}

export function readStoredGroups() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const rawValue =
      window.localStorage.getItem(groupsStorageKey) ??
      window.localStorage.getItem(legacyGroupsMigrationStorageKey);
    return rawValue
      ? (JSON.parse(rawValue) as StoredGroupRecord[]).map(normalizeStoredGroupRecord)
      : null;
  } catch {
    return null;
  }
}

export function persistGroups(nextGroups: GroupRecord[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(groupsStorageKey, JSON.stringify(nextGroups));
  window.localStorage.removeItem(legacyGroupsMigrationStorageKey);
}

export function getGroupInitials(name: string) {
  const normalizedName = name.trim();

  if (!normalizedName) {
    return "GR";
  }

  const parts = normalizedName.split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "GR";
}

export function normalizeGroupHandle(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^@+/, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function createNextGroupId(groups: GroupRecord[]) {
  const numericIds = groups
    .map((group) => Number.parseInt(group.id, 10))
    .filter((id) => Number.isFinite(id));

  return String((numericIds.length ? Math.max(...numericIds) : 0) + 1);
}

export function matchesGroupQuery(group: GroupRecord, query: string) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return true;
  }

  const memberText = group.members.map((member) => `${member.name} ${member.email}`).join(" ");

  return [group.name, group.handle, group.description, memberText]
    .join(" ")
    .toLowerCase()
    .includes(normalizedQuery);
}
