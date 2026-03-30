"use client";

import { type ComponentType, useEffect, useMemo, useRef, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import FilesPanel from "@/components/work/FilesPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCompany } from "@/components/context/CompanyContext";
import {
  readStoredGroups,
  seededGroups,
  type GroupRecord,
} from "@/components/settings/groups-data";
import {
  parseStoredMembers,
  seededMembers,
  type MemberRecord,
} from "@/components/settings/members-data";
import { fetchWithAuthClient } from "@/lib/fetch.client";
import { getOrganizationDisplayName, getOrganizationOptions } from "@/lib/organizations";
import { persistAnalyticsTaskRecords } from "@/lib/work-analytics-store";
import { cn } from "@/lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AtSign,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock3,
  CircleAlert,
  FileText,
  FolderOpen,
  LayoutGrid,
  List,
  MessageSquare,
  Search,
  Send,
  Tag,
  UserRound,
  X,
} from "lucide-react";

type WorkTab = "Overview" | "Tasks" | "Questionnaires" | "Audit" | "Chat" | "Files";
type TaskView = "board" | "list";
type TaskStatus = "todo" | "in-progress" | "done" | "blocked";
type TaskPriority = "Critical" | "High" | "Medium" | "Low";
type TaskOwnerFilter = "all" | "mine" | "group";
type TaskStatusFilter = "ALL" | TaskStatus;
type TaskPriorityFilter = "ALL" | TaskPriority;
type TaskDueFilter = "ALL" | "OVERDUE" | "TODAY" | "NEXT_7_DAYS" | "LATER";

type WorkItem = {
  id: string;
  companyId?: string;
};

type WorkTask = WorkItem & {
  title: string;
  detail: string;
  priority: TaskPriority;
  labels: string[];
  groupId: string;
  assigneeInitials: string;
  assigneeName: string;
  dueLabel: string;
  status: TaskStatus;
  group: string;
  owner: "mine" | "group";
  completedAt?: string;
};

type TaskAssignee = {
  initials: string;
  name: string;
};

type CurrentUser = {
  userEmail: string;
  firstName: string;
  lastName: string;
};

type TypeaheadOption = {
  value: string;
  label: string;
  searchText?: string;
};

type QuestionnaireRecord = WorkItem & {
  taskId: string;
  groupId: string;
  title: string;
  vendorName: string;
  summary: string;
  listDescription: string;
  assigneeInitials: string;
  assigneeName: string;
  dueLabel: string;
  priority: TaskPriority;
  status: TaskStatus;
  group: string;
  owner: "mine" | "group";
  visibleQuestions: number;
  sectionCount: number;
  stageLabel: string;
  versionLabel: string;
  completedAt?: string;
  referenceTitle: string;
  description: string;
};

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

type QuestionnaireBoardFilters = {
  owner: TaskOwnerFilter;
  groupId: string | "ALL";
  organizationId: string | "DEFAULT";
  assigneeName: string | "ALL";
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
};

type QuestionnaireTemplate = {
  title: string;
  listDescription: string;
  visibleQuestions: number;
  sectionCount?: number;
  description?: string;
};

const workTabs: WorkTab[] = ["Overview", "Tasks", "Questionnaires", "Audit", "Chat", "Files"];

const workTabSlugs: Record<WorkTab, string> = {
  Overview: "overview",
  Tasks: "tasks",
  Questionnaires: "questionnaires",
  Audit: "audit",
  Chat: "chat",
  Files: "files",
};

function getStableHash(value: string) {
  let hash = 0;

  for (const character of value) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }

  return hash;
}

function getMemberInitials(member: Pick<MemberRecord, "firstName" | "lastName">) {
  const firstInitial = member.firstName.trim()[0] ?? "";
  const lastInitial = member.lastName.trim()[0] ?? "";
  const initials = `${firstInitial}${lastInitial}`.toUpperCase();

  if (initials) {
    return initials;
  }

  return member.firstName.trim().slice(0, 2).toUpperCase() || "NA";
}

function buildTaskAssigneesFromMembers(members: MemberRecord[]): TaskAssignee[] {
  return [...members]
    .sort((left, right) => {
      const hashDifference = getStableHash(left.email) - getStableHash(right.email);

      if (hashDifference !== 0) {
        return hashDifference;
      }

      return left.email.localeCompare(right.email);
    })
    .map((member) => ({
      initials: getMemberInitials(member),
      name: `${member.firstName} ${member.lastName}`.trim(),
    }));
}

const taskDueLabels = ["3/27/2026", "Today 2:15", "Fri 10:22", "3/29/2026", "Mon 9:00"];
const defaultTaskAssignee: TaskAssignee = { initials: "NA", name: "Unassigned" };
const taskAssignees = (() => {
  const assignees = buildTaskAssigneesFromMembers(seededMembers);
  return assignees.length ? assignees : [defaultTaskAssignee];
})();
const fillerTaskTitles = {
  todo: ["Vendor Intake", "Document Review", "Communication", "Policy Review"],
  "in-progress": ["Approval", "Data Entry", "Follow Up", "Escalation Review"],
  done: ["Comms Review", "Approval", "Data Entry", "Manager Notice"],
  blocked: ["Blocked Review"],
} satisfies Record<TaskStatus, string[]>;
const taskOrganizationIds = [
  "test-client-1",
  "credit-suisse-group",
  "goldman-sachs",
  "google",
  "j-p-morgan",
  "kpmg",
  "pfizer",
  "nbcu",
  "virgin-trains",
  "volkswagen-ag",
  "amec-foster-wheeler",
  "burger-king-deutschland-gmbh",
] as const;
const fillerTaskDetails = [
  "Relationship mapping",
  "Task Force",
  "E2E Comms Test",
  "File Management Demo",
  "Node refs test",
];
const questionnaireIntro =
  "The Third Party Risk Management Inherent Risk Questionnaire (IRQ) is a mechanism aimed to identify and evaluate the risks associated with AWS leveraging a supplier for the procurement of goods, services and software. The IRQ focuses on the unique aspects of the AWS-supplier relationship, including access to sensitive data, internal and external impact of supplier failure, supplier replaceability, and ongoing monitoring expectations.";
const questionnaireTemplates: QuestionnaireTemplate[] = [
  {
    title: "Inherent Risk Questionnaire (IRQ)",
    listDescription: questionnaireIntro,
    visibleQuestions: 14,
  },
  {
    title: "Supplier Due Diligence Questionnaire",
    listDescription: "Initial due diligence review for supplier onboarding and risk intake.",
    visibleQuestions: 4,
  },
  {
    title: "Privacy Impact Questionnaire",
    listDescription:
      "Privacy review to confirm the categories of personal and regulated data the vendor may access.",
    visibleQuestions: 11,
  },
  {
    title: "Security Controls Questionnaire",
    listDescription: "Security controls validation for hosted integrations and operational access.",
    visibleQuestions: 16,
  },
  {
    title: "Operational Resilience Questionnaire",
    listDescription:
      "Resilience review covering continuity planning and critical dependency management.",
    visibleQuestions: 9,
  },
  {
    title: "Ethics & Compliance Questionnaire",
    listDescription: "Ethics and compliance attestation for supplier code-of-conduct alignment.",
    visibleQuestions: 7,
    sectionCount: 2,
  },
];
const questionnaireServiceOptions = [
  "Software development services",
  "Manufacturing components",
  "Professional consulting services",
  "Managed operations support",
];
const questionnaireAwsDataOptions = [
  "Business data (e.g. business plans, financial information, suppliers)",
  "Customer data (e.g. account information, content)",
  "Employee personally identified information (PII) (e.g. SSN, bank account, home address)",
  "Intellectual property (e.g. K2 cards, server designs, data center designs)",
  "None of the above",
];
const questionnaireDataCenterOptions = [
  "Yes, to the red zone",
  "Yes, to the yellow zone (i.e. inside the data center, but not to the red zone)",
  "Yes, to the green zone (i.e. outside the building, but inside the access-controlled area between the outer perimeter fence line and the building)",
  "No",
];
const questionnaireCriticalityOptions = [
  "Yes, the supplier supports a critical business function",
  "No, this supplier does not support a critical business function",
];
const questionnaireEngagementModelOptions = [
  "New supplier onboarding",
  "Existing supplier expansion",
  "Renewal or commercial amendment",
];
const questionnaireCountryOptions = [
  "United States",
  "United Kingdom",
  "Germany",
  "India",
  "Singapore",
  "Brazil",
];
const questionnaireMonitoringFrequencyOptions = [
  "Monthly control review",
  "Quarterly supplier checkpoint",
  "Biannual assurance review",
  "Annual review only",
];
const questionnaireCertificationOptions = [
  "ISO 27001",
  "SOC 2 Type II",
  "PCI DSS",
  "HIPAA",
  "None currently held",
];
const questionnaireIncidentProcessOptions = [
  "Immediate escalation to Supplier Risk",
  "Security mailbox review within 24 hours",
  "Business owner triage first",
];

type QuestionnaireFormState = {
  serviceType: string;
  engagementModel: string;
  businessSponsor: string;
  operatingCountries: string[];
  awsDataSelections: string[];
  dataCenterAccess: string;
  criticality: string;
  accessNotes: string;
  securityOwner: string;
  monitoringFrequency: string;
  certifications: string[];
  incidentProcess: string;
  contractValue: string;
  plannedStartDate: string;
  onboardingSummary: string;
  additionalNotes: string;
};

type QuestionnaireFieldKey = keyof QuestionnaireFormState;

type QuestionnairePageDefinition = {
  id: string;
  title: string;
  description: string;
  questionCount: number;
  requiredFields: QuestionnaireFieldKey[];
};

const emptyQuestionnaireFormState: QuestionnaireFormState = {
  serviceType: "",
  engagementModel: "",
  businessSponsor: "",
  operatingCountries: [],
  awsDataSelections: [],
  dataCenterAccess: "",
  criticality: "",
  accessNotes: "",
  securityOwner: "",
  monitoringFrequency: "",
  certifications: [],
  incidentProcess: "",
  contractValue: "",
  plannedStartDate: "",
  onboardingSummary: "",
  additionalNotes: "",
};

const questionnairePageDefinitions: QuestionnairePageDefinition[] = [
  {
    id: "scope",
    title: "Supplier scope",
    description: "Capture the commercial context and primary business sponsor.",
    questionCount: 4,
    requiredFields: ["serviceType", "engagementModel"],
  },
  {
    id: "data-access",
    title: "Data and access",
    description: "Understand the data profile and physical or logical access needed.",
    questionCount: 4,
    requiredFields: ["awsDataSelections", "criticality"],
  },
  {
    id: "controls",
    title: "Operational controls",
    description: "Document ownership, monitoring cadence, and incident handling.",
    questionCount: 4,
    requiredFields: ["securityOwner", "monitoringFrequency", "incidentProcess"],
  },
  {
    id: "review",
    title: "Commercial review",
    description: "Summarize the intake and confirm the submission is ready.",
    questionCount: 4,
    requiredFields: ["contractValue", "onboardingSummary"],
  },
];

const questionnaireTotalQuestionCount = questionnairePageDefinitions.reduce(
  (totalQuestions, page) => totalQuestions + page.questionCount,
  0
);

function getQuestionnaireFormErrors(formState: QuestionnaireFormState) {
  return {
    serviceType: formState.serviceType
      ? undefined
      : "Select what the supplier will primarily provide.",
    engagementModel: formState.engagementModel
      ? undefined
      : "Choose the engagement model for this intake.",
    businessSponsor: undefined,
    operatingCountries: undefined,
    awsDataSelections: formState.awsDataSelections.length
      ? undefined
      : "Pick at least one applicable data category.",
    dataCenterAccess: undefined,
    criticality: formState.criticality
      ? undefined
      : "Select whether the supplier supports a critical business function.",
    accessNotes: undefined,
    securityOwner: formState.securityOwner.trim()
      ? undefined
      : "Enter the internal owner for ongoing security oversight.",
    monitoringFrequency: formState.monitoringFrequency
      ? undefined
      : "Select the expected monitoring cadence.",
    certifications: undefined,
    incidentProcess: formState.incidentProcess
      ? undefined
      : "Choose how incidents should be escalated.",
    contractValue: formState.contractValue.trim()
      ? undefined
      : "Enter the estimated annual contract value.",
    plannedStartDate: undefined,
    onboardingSummary: formState.onboardingSummary.trim()
      ? undefined
      : "Provide a short onboarding summary before submitting.",
    additionalNotes: undefined,
  } satisfies Partial<Record<QuestionnaireFieldKey, string | undefined>>;
}

const taskPriorityOptions: TaskPriority[] = ["Critical", "High", "Medium", "Low"];
const taskStatusOptions: TaskStatus[] = ["todo", "in-progress", "done", "blocked"];
const taskDueFilterOptions: Array<{ value: TaskDueFilter; label: string }> = [
  { value: "ALL", label: "Any due date" },
  { value: "OVERDUE", label: "Overdue" },
  { value: "TODAY", label: "Due today" },
  { value: "NEXT_7_DAYS", label: "Next 7 days" },
  { value: "LATER", label: "Later" },
];
const taskPrioritiesStorageKey = "supplier-portal-task-priorities-v1";
const taskDetailsStorageKey = "supplier-portal-task-details-v1";
const taskArchiveWindowMs = 14 * 24 * 60 * 60 * 1000;
const taskDueReferenceDate = new Date("2026-03-27T12:00:00");
const defaultTaskBoardFilters: TaskBoardFilters = {
  owner: "all",
  groupId: "ALL",
  organizationId: "DEFAULT",
  assigneeName: "ALL",
  label: "ALL",
  status: "ALL",
  priority: "ALL",
  due: "ALL",
};
const questionnairePageSize = 50;
const defaultQuestionnaireBoardFilters: QuestionnaireBoardFilters = {
  owner: "all",
  groupId: "ALL",
  organizationId: "DEFAULT",
  assigneeName: "ALL",
  status: "ALL",
  priority: "ALL",
};

function normalizeIdentityValue(value: string) {
  return value.trim().toLowerCase();
}

function getCurrentUserDisplayName(currentUser: CurrentUser | null) {
  if (!currentUser) {
    return "";
  }

  return `${currentUser.firstName} ${currentUser.lastName}`.trim();
}

function isTaskAssignedToCurrentUser(
  task: Pick<WorkTask, "assigneeName" | "owner">,
  currentUser: CurrentUser | null
) {
  if (!currentUser) {
    return task.owner === "mine";
  }

  const assigneeName = normalizeIdentityValue(task.assigneeName);
  const currentUserDisplayName = normalizeIdentityValue(getCurrentUserDisplayName(currentUser));

  if (currentUserDisplayName && assigneeName === currentUserDisplayName) {
    return true;
  }

  return assigneeName === normalizeIdentityValue(currentUser.userEmail);
}

type PersistedTaskPriorities = Record<string, TaskPriority>;
type PersistedTaskDetails = Record<
  string,
  {
    assigneeInitials: string;
    assigneeName: string;
    companyId: string;
    groupId?: string;
    labels?: string[];
  }
>;

function loadPersistedTaskPriorities(): PersistedTaskPriorities {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const rawState = window.localStorage.getItem(taskPrioritiesStorageKey);

    if (!rawState) {
      return {};
    }

    const parsedState = JSON.parse(rawState) as Record<string, unknown>;

    return Object.fromEntries(
      Object.entries(parsedState).filter((entry): entry is [string, TaskPriority] =>
        taskPriorityOptions.includes(entry[1] as TaskPriority)
      )
    );
  } catch {
    return {};
  }
}

function applyPersistedTaskPriorities(
  tasks: WorkTask[],
  persistedPriorities: PersistedTaskPriorities
) {
  return tasks.map((task) => {
    const persistedPriority = persistedPriorities[task.id];

    return persistedPriority ? { ...task, priority: persistedPriority } : task;
  });
}

function loadPersistedTaskDetails(): PersistedTaskDetails {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const rawState = window.localStorage.getItem(taskDetailsStorageKey);

    if (!rawState) {
      return {};
    }

    const parsedState = JSON.parse(rawState) as Record<
      string,
      Partial<PersistedTaskDetails[string]>
    >;

    return Object.fromEntries(
      Object.entries(parsedState).filter(
        (
          entry
        ): entry is [
          string,
          {
            assigneeInitials: string;
            assigneeName: string;
            companyId: string;
            groupId?: string;
            labels?: string[];
          },
        ] =>
          typeof entry[1]?.assigneeInitials === "string" &&
          typeof entry[1]?.assigneeName === "string" &&
          typeof entry[1]?.companyId === "string" &&
          (entry[1]?.groupId === undefined || typeof entry[1].groupId === "string") &&
          (entry[1]?.labels === undefined ||
            (Array.isArray(entry[1].labels) &&
              entry[1].labels.every((label) => typeof label === "string")))
      )
    );
  } catch {
    return {};
  }
}

function applyPersistedTaskDetails(
  tasks: WorkTask[],
  persistedDetails: PersistedTaskDetails,
  availableAssignees: TaskAssignee[] = taskAssignees
) {
  const taskAssigneesByName = new Map(
    availableAssignees.map((assignee) => [assignee.name, assignee])
  );

  return tasks.map((task) => {
    const persistedDetailsForTask = persistedDetails[task.id];

    if (!persistedDetailsForTask) {
      return task;
    }

    const persistedAssignee = taskAssigneesByName.get(persistedDetailsForTask.assigneeName);

    return {
      ...task,
      assigneeInitials: persistedAssignee?.initials ?? task.assigneeInitials,
      assigneeName: persistedAssignee?.name ?? task.assigneeName,
      companyId: persistedDetailsForTask.companyId,
      groupId: persistedDetailsForTask.groupId ?? task.groupId,
      group: getGroupDisplayName(persistedDetailsForTask.groupId ?? task.groupId),
      labels: persistedDetailsForTask.labels ?? task.labels,
    };
  });
}

function persistTaskPriorities(tasks: WorkTask[]) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      taskPrioritiesStorageKey,
      JSON.stringify(
        Object.fromEntries(
          tasks.map((task) => [task.id, task.priority])
        ) satisfies PersistedTaskPriorities
      )
    );
  } catch {
    // Ignore local storage persistence failures and keep the in-memory state.
  }
}

function hasPersistedTaskDetails(task: WorkTask): task is WorkTask & { companyId: string } {
  return typeof task.companyId === "string";
}

function persistTaskDetails(tasks: WorkTask[]) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(
      taskDetailsStorageKey,
      JSON.stringify(
        Object.fromEntries(
          tasks.filter(hasPersistedTaskDetails).map((task) => [
            task.id,
            {
              assigneeInitials: task.assigneeInitials,
              assigneeName: task.assigneeName,
              companyId: task.companyId,
              groupId: task.groupId,
              labels: task.labels,
            },
          ])
        ) satisfies PersistedTaskDetails
      )
    );
  } catch {
    // Ignore local storage persistence failures and keep the in-memory state.
  }
}

function createCompletedTimestamp(daysAgo: number, hourOffset: number) {
  const completedAt = new Date();
  completedAt.setDate(completedAt.getDate() - daysAgo);
  completedAt.setHours(17 - (hourOffset % 6), 15, 0, 0);
  return completedAt.toISOString();
}

function normalizeTaskLabel(value: string) {
  return value.trim().replace(/\s+/g, " ").slice(0, 32);
}

function getTaskDueDate(task: WorkTask) {
  switch (task.dueLabel) {
    case "Today 2:15":
      return new Date("2026-03-27T14:15:00");
    case "Fri 10:22":
      return new Date("2026-03-27T10:22:00");
    case "Mon 9:00":
      return new Date("2026-03-30T09:00:00");
    default: {
      const [month, day, year] = task.dueLabel.split("/");

      if (!month || !day || !year) {
        return null;
      }

      const parsedDate = new Date(
        `${year.padStart(4, "0")}-${month.padStart(2, "0")}-${day.padStart(2, "0")}T17:00:00`
      );

      return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
    }
  }
}

function matchesTaskDueFilter(task: WorkTask, dueFilter: TaskDueFilter) {
  if (dueFilter === "ALL") {
    return true;
  }

  const dueDate = getTaskDueDate(task);

  if (!dueDate) {
    return false;
  }

  const startOfToday = new Date(taskDueReferenceDate);
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date(startOfToday);
  endOfToday.setDate(endOfToday.getDate() + 1);

  const nextSevenDaysEnd = new Date(endOfToday);
  nextSevenDaysEnd.setDate(nextSevenDaysEnd.getDate() + 7);

  if (dueFilter === "OVERDUE") {
    return dueDate < startOfToday;
  }

  if (dueFilter === "TODAY") {
    return dueDate >= startOfToday && dueDate < endOfToday;
  }

  if (dueFilter === "NEXT_7_DAYS") {
    return dueDate >= endOfToday && dueDate < nextSevenDaysEnd;
  }

  return dueDate >= nextSevenDaysEnd;
}

function getTaskOwnerFilterLabel(owner: TaskOwnerFilter) {
  switch (owner) {
    case "mine":
      return "My tasks";
    case "group":
      return "Group tasks";
    default:
      return "All tasks";
  }
}

function getQuestionnaireOwnerFilterLabel(owner: TaskOwnerFilter) {
  switch (owner) {
    case "mine":
      return "My questionnaires";
    case "group":
      return "Group questionnaires";
    default:
      return "All questionnaires";
  }
}

function getTaskDueFilterLabel(dueFilter: TaskDueFilter) {
  return taskDueFilterOptions.find((option) => option.value === dueFilter)?.label ?? dueFilter;
}

function getLinkedQuestionnaireId(taskId: string) {
  return `questionnaire-${taskId}`;
}

function getDefaultTaskGroupId(taskId: string) {
  return (
    seededGroups[getStableHash(taskId) % seededGroups.length]?.id ?? seededGroups[0]?.id ?? "2"
  );
}

function getGroupDisplayName(groupId: string, groups: GroupRecord[] = seededGroups) {
  return groups.find((group) => group.id === groupId)?.name ?? "Unassigned group";
}

function assignTaskCompletionTimestamps(tasks: WorkTask[]) {
  let doneIndex = 0;

  return tasks.map((task) => {
    if (task.status !== "done") {
      return task;
    }

    const completionAgeInDays = doneIndex < 10 ? doneIndex : 14 + (doneIndex - 10);
    const completedTask = {
      ...task,
      completedAt: createCompletedTimestamp(completionAgeInDays, doneIndex),
    };

    doneIndex += 1;
    return completedTask;
  });
}

function getCompletedTimestamp(task: WorkTask) {
  if (!task.completedAt) {
    return null;
  }

  const parsedDate = new Date(task.completedAt);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

function isArchivedCompletedTask(task: WorkTask, referenceTimestamp = Date.now()) {
  if (task.status !== "done") {
    return false;
  }

  const completedTimestamp = getCompletedTimestamp(task);
  if (!completedTimestamp) {
    return false;
  }

  return referenceTimestamp - completedTimestamp.getTime() >= taskArchiveWindowMs;
}

function sortCompletedTasksByNewest(tasks: WorkTask[]) {
  return [...tasks].sort((leftTask, rightTask) => {
    const leftCompletedAt = getCompletedTimestamp(leftTask)?.getTime() ?? 0;
    const rightCompletedAt = getCompletedTimestamp(rightTask)?.getTime() ?? 0;
    return rightCompletedAt - leftCompletedAt;
  });
}

function formatCompletedTimestamp(task: WorkTask) {
  const completedTimestamp = getCompletedTimestamp(task);

  if (!completedTimestamp) {
    return "Not recorded";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(completedTimestamp);
}

function formatQuestionnaireCompletedTimestamp(
  questionnaire: Pick<QuestionnaireRecord, "completedAt" | "status">
) {
  if (questionnaire.status !== "done" || !questionnaire.completedAt) {
    return null;
  }

  const completedTimestamp = new Date(questionnaire.completedAt);

  if (Number.isNaN(completedTimestamp.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(completedTimestamp);
}

function getTaskOrganizationId(taskId: string) {
  return taskOrganizationIds[getStableHash(taskId) % taskOrganizationIds.length];
}

function createTask(
  id: string,
  status: TaskStatus,
  title: string,
  detail: string,
  assignee: { initials: string; name: string },
  dueLabel: string,
  owner: "mine" | "group" = "group",
  companyId?: string
): WorkTask {
  const assignedCompanyId = companyId ?? getTaskOrganizationId(id);
  const assignedGroupId = getDefaultTaskGroupId(id);

  return {
    id,
    companyId: assignedCompanyId,
    title,
    detail,
    priority: "Medium",
    labels: [],
    groupId: assignedGroupId,
    assigneeInitials: assignee.initials,
    assigneeName: assignee.name,
    dueLabel,
    status,
    group: getGroupDisplayName(assignedGroupId),
    owner,
  };
}

function buildGeneratedTasks(status: TaskStatus, count: number, startIndex: number): WorkTask[] {
  return Array.from({ length: count }, (_, index) => {
    const assignee = taskAssignees[index % taskAssignees.length];
    const titlePool = fillerTaskTitles[status];
    const title = `${titlePool[index % titlePool.length]} ${startIndex + index}`;
    const detail = fillerTaskDetails[index % fillerTaskDetails.length];
    const dueLabel = taskDueLabels[index % taskDueLabels.length];
    const owner = index % 4 === 0 ? "mine" : "group";

    return createTask(
      `${status}-${startIndex + index}`,
      status,
      title,
      detail,
      assignee,
      dueLabel,
      owner
    );
  });
}

function assignTaskAssignees(tasks: WorkTask[], assignees: TaskAssignee[] = taskAssignees) {
  return tasks.map((task, index) => {
    const assignee = assignees[index % assignees.length] ?? defaultTaskAssignee;

    return {
      ...task,
      assigneeInitials: assignee.initials,
      assigneeName: assignee.name,
    };
  });
}

function getDefaultQuestionnairePriority(status: TaskStatus): TaskPriority {
  if (status === "blocked") {
    return "Critical";
  }

  if (status === "todo") {
    return "High";
  }

  if (status === "done") {
    return "Low";
  }

  return "Medium";
}

function createQuestionnaireFromTask(
  task: WorkTask,
  template: QuestionnaireTemplate
): QuestionnaireRecord {
  const companyId = task.companyId ?? getTaskOrganizationId(task.id);
  const vendorName = getOrganizationDisplayName(companyId);
  const description = template.description ?? template.listDescription;
  const priority =
    task.priority === "Medium" ? getDefaultQuestionnairePriority(task.status) : task.priority;

  return {
    id: getLinkedQuestionnaireId(task.id),
    taskId: task.id,
    companyId,
    groupId: task.groupId,
    title: template.title,
    vendorName,
    summary: `${template.title} linked to task ${task.title} for ${vendorName}.`,
    listDescription: template.listDescription,
    assigneeInitials: task.assigneeInitials,
    assigneeName: task.assigneeName,
    dueLabel: task.dueLabel,
    priority,
    status: task.status,
    group: task.group,
    owner: task.owner,
    visibleQuestions: template.visibleQuestions,
    sectionCount: template.sectionCount ?? 1,
    stageLabel: "DRAFT",
    versionLabel: "v1",
    completedAt: task.completedAt,
    referenceTitle: `${template.title} - ${task.title}`,
    description,
  };
}

function buildLinkedQuestionnaires(tasks: WorkTask[]) {
  return tasks.map((task) => {
    const template =
      questionnaireTemplates[getStableHash(task.id) % questionnaireTemplates.length] ??
      questionnaireTemplates[0];

    return createQuestionnaireFromTask(task, template);
  });
}

const workTasks: WorkTask[] = assignTaskCompletionTimestamps(
  assignTaskAssignees([
    createTask(
      "todo-1",
      "todo",
      "Relationship Justification",
      "BG Testing",
      { initials: "BG", name: "Brendan Galla" },
      "3/27/2026",
      "mine"
    ),
    createTask(
      "todo-2",
      "todo",
      "Document Review 2",
      "File Test Tues 2",
      { initials: "AB", name: "Andrew Brooks" },
      "3/27/2026"
    ),
    createTask(
      "todo-3",
      "todo",
      "Communication",
      "12:42",
      { initials: "MB", name: "Mike Bostedt" },
      "3/27/2026",
      "mine"
    ),
    createTask(
      "todo-4",
      "todo",
      "Document Review",
      "File Management Demo",
      { initials: "AB", name: "Andrew Brooks" },
      "3/27/2026"
    ),
    ...buildGeneratedTasks("todo", 13, 5),
    createTask(
      "in-progress-1",
      "in-progress",
      "Intro",
      "Evan Test",
      { initials: "ES", name: "Evan Smiley" },
      "3/27/2026",
      "mine"
    ),
    createTask(
      "in-progress-2",
      "in-progress",
      "Data Entry",
      "CD Test",
      { initials: "CD", name: "Crystal Davidson" },
      "3/27/2026"
    ),
    createTask(
      "in-progress-3",
      "in-progress",
      "Data Entry",
      "MT Task Force",
      { initials: "MT", name: "Michael Thomas" },
      "3/27/2026",
      "mine"
    ),
    createTask(
      "in-progress-4",
      "in-progress",
      "Approval",
      "Mike node refs test 1",
      { initials: "MT", name: "Michael Thomas" },
      "3/27/2026"
    ),
    ...buildGeneratedTasks("in-progress", 17, 5),
    createTask(
      "done-1",
      "done",
      "Communication",
      "comms test",
      { initials: "MB", name: "Mike Bostedt" },
      "3/27/2026"
    ),
    createTask(
      "done-2",
      "done",
      "Approval",
      "comms test",
      { initials: "MB", name: "Mike Bostedt" },
      "3/27/2026"
    ),
    createTask(
      "done-3",
      "done",
      "Data Entry",
      "fri 10:22",
      { initials: "MB", name: "Mike Bostedt" },
      "3/27/2026",
      "mine"
    ),
    createTask(
      "done-4",
      "done",
      "Notify Managers",
      "E2E Comms Test",
      { initials: "MB", name: "Mike Bostedt" },
      "3/27/2026"
    ),
    ...buildGeneratedTasks("done", 38, 5),
  ])
);

const taskColumns = [
  { label: "Title", icon: ArrowUpDown },
  { label: "Status", icon: ArrowUpDown },
  { label: "Priority", icon: ArrowUpDown },
  { label: "Due", icon: ArrowUp },
  { label: "Organization", icon: ArrowUpDown },
  { label: "Group", icon: ArrowUpDown },
];

const swimlaneColumns: Array<{
  status: TaskStatus;
  label: string;
  subtitle: string;
  dotClassName: string;
  accentClassName: string;
  headerClassName: string;
  laneClassName: string;
  countClassName: string;
}> = [
  {
    status: "todo",
    label: "To Do",
    subtitle: "Ready to start",
    dotClassName: "bg-slate-500",
    accentClassName: "from-slate-500 via-slate-300 to-slate-100",
    headerClassName: "border-slate-200 bg-white/90 dark:border-slate-700/70 dark:bg-slate-950/85",
    laneClassName:
      "border-slate-200/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.94))] dark:border-slate-800/80 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.94),rgba(15,23,42,0.84))]",
    countClassName:
      "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
  },
  {
    status: "in-progress",
    label: "In Progress",
    subtitle: "Actively moving",
    dotClassName: "bg-amber-500",
    accentClassName: "from-amber-500 via-amber-300 to-amber-100",
    headerClassName:
      "border-amber-100 bg-amber-50/80 dark:border-amber-500/25 dark:bg-amber-500/10",
    laneClassName:
      "border-amber-100/90 bg-[linear-gradient(180deg,rgba(255,251,235,0.9),rgba(255,255,255,0.96))] dark:border-amber-500/20 dark:bg-[linear-gradient(180deg,rgba(120,53,15,0.28),rgba(15,23,42,0.88))]",
    countClassName:
      "border-amber-200 bg-amber-100/80 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200",
  },
  {
    status: "done",
    label: "Done",
    subtitle: "Completed recently",
    dotClassName: "bg-emerald-500",
    accentClassName: "from-emerald-500 via-emerald-300 to-emerald-100",
    headerClassName:
      "border-emerald-100 bg-emerald-50/80 dark:border-emerald-500/25 dark:bg-emerald-500/10",
    laneClassName:
      "border-emerald-100/90 bg-[linear-gradient(180deg,rgba(236,253,245,0.88),rgba(255,255,255,0.96))] dark:border-emerald-500/20 dark:bg-[linear-gradient(180deg,rgba(6,78,59,0.24),rgba(15,23,42,0.88))]",
    countClassName:
      "border-emerald-200 bg-emerald-100/80 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200",
  },
  {
    status: "blocked",
    label: "Blocked",
    subtitle: "Needs intervention",
    dotClassName: "bg-rose-500",
    accentClassName: "from-rose-500 via-rose-300 to-rose-100",
    headerClassName: "border-rose-100 bg-rose-50/80 dark:border-rose-500/25 dark:bg-rose-500/10",
    laneClassName:
      "border-rose-100/90 bg-[linear-gradient(180deg,rgba(255,241,242,0.88),rgba(255,255,255,0.96))] dark:border-rose-500/20 dark:bg-[linear-gradient(180deg,rgba(127,29,29,0.26),rgba(15,23,42,0.88))]",
    countClassName:
      "border-rose-200 bg-rose-100/80 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200",
  },
];

function filterByCompany<T extends WorkItem>(items: T[], selectedCompanyId: string | "DEFAULT") {
  if (selectedCompanyId === "DEFAULT") {
    return items;
  }

  const filtered = items.filter((item) => item.companyId === selectedCompanyId);
  return filtered.length > 0 ? filtered : items;
}

function getTaskOrganizationLabel(task: Pick<WorkTask, "companyId">) {
  return task.companyId && task.companyId !== "DEFAULT"
    ? getOrganizationDisplayName(task.companyId)
    : "Default organization";
}

function SectionHeader({ title, onViewAll }: { title: string; onViewAll?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-[1.9rem] font-semibold tracking-tight text-foreground">{title}</h2>
      {onViewAll ? (
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-2 text-base font-medium text-foreground transition-colors hover:text-primary"
        >
          <span>View All</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}

function getWorkTabIcon(tab: WorkTab) {
  switch (tab) {
    case "Overview":
      return LayoutGrid;
    case "Tasks":
      return List;
    case "Questionnaires":
      return ClipboardList;
    case "Audit":
      return FileText;
    case "Chat":
      return MessageSquare;
    case "Files":
      return FolderOpen;
  }
}

function getWorkTabFromSlug(slug: string | null): WorkTab {
  switch (slug) {
    case "tasks":
      return "Tasks";
    case "questionnaires":
      return "Questionnaires";
    case "audit":
      return "Audit";
    case "chat":
      return "Chat";
    case "files":
      return "Files";
    case "overview":
    default:
      return "Overview";
  }
}

function getPriorityClasses(priority: WorkTask["priority"]) {
  switch (priority) {
    case "Critical":
      return "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200";
    case "High":
      return "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-200";
    case "Low":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200";
    default:
      return "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200";
  }
}

function getTaskStatusLabel(status: TaskStatus) {
  switch (status) {
    case "todo":
      return "To Do";
    case "in-progress":
      return "In Progress";
    case "done":
      return "Done";
    default:
      return "Blocked";
  }
}

function getTaskStatusClasses(status: TaskStatus) {
  switch (status) {
    case "todo":
      return "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200";
    case "in-progress":
      return "border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200";
    case "done":
      return "border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200";
    default:
      return "border-rose-200 bg-rose-100 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200";
  }
}

function getTaskCardAccentClasses(priority: WorkTask["priority"]) {
  switch (priority) {
    case "Critical":
      return "from-rose-500 via-red-400 to-orange-300";
    case "High":
      return "from-orange-500 via-orange-400 to-amber-300";
    case "Low":
      return "from-emerald-500 via-emerald-400 to-teal-300";
    default:
      return "from-slate-500 via-slate-400 to-slate-300";
  }
}

function TaskCard({
  task,
  isActive,
  onOpen,
  onPriorityChange,
}: {
  task: WorkTask;
  isActive: boolean;
  onOpen: (taskId: string) => void;
  onPriorityChange: (taskId: string, priority: TaskPriority) => void;
}) {
  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(task.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(task.id);
        }
      }}
      className={cn(
        "group relative w-full cursor-pointer overflow-hidden rounded-[1.2rem] border bg-card p-4 text-left shadow-[0_10px_24px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-border/80 hover:shadow-[0_18px_36px_rgba(15,23,42,0.12)] dark:shadow-[0_16px_32px_rgba(2,6,23,0.42)] dark:hover:shadow-[0_24px_44px_rgba(2,6,23,0.52)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
        isActive ? "border-primary/50 ring-2 ring-primary/15" : "border-border"
      )}
    >
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r",
          getTaskCardAccentClasses(task.priority)
        )}
      />

      <div className="space-y-4 pt-1">
        <div className="space-y-2">
          <div className="min-w-0">
            <h3 className="truncate text-[1.03rem] font-semibold tracking-[-0.02em] text-foreground">
              {task.title}
            </h3>
          </div>

          <p className="line-clamp-2 text-sm font-medium leading-6 text-muted-foreground">
            {task.detail}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => event.stopPropagation()}
                className={cn(
                  "inline-flex items-center rounded-full border border-transparent px-3 py-1.5 text-xs font-semibold transition-colors hover:opacity-90",
                  getPriorityClasses(task.priority)
                )}
                aria-label={`Task priority: ${task.priority}`}
              >
                {task.priority}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="w-40"
              onCloseAutoFocus={(event) => event.preventDefault()}
            >
              <DropdownMenuRadioGroup
                value={task.priority}
                onValueChange={(value) => onPriorityChange(task.id, value as TaskPriority)}
              >
                {taskPriorityOptions.map((priority) => (
                  <DropdownMenuRadioItem key={priority} value={priority}>
                    {priority}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/80 px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>{task.dueLabel}</span>
          </div>

          {task.labels.slice(0, 2).map((label) => (
            <TaskLabelBadge key={label} label={label} />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3 text-sm text-muted-foreground">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[0.68rem] font-semibold tracking-[0.08em] text-primary-foreground shadow-sm">
              {task.assigneeInitials}
            </span>
            <span className="truncate font-medium text-foreground/80">{task.assigneeName}</span>
          </div>
          <span className="truncate text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {task.group}
          </span>
        </div>
      </div>
    </article>
  );
}

function TaskDetailsSheet({
  task,
  availableAssignees,
  availableTaskGroups,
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
  availableTaskGroups: GroupRecord[];
  availableLabels: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAssigneeChange: (taskId: string, assigneeName: string) => void;
  onGroupChange: (taskId: string, groupId: string) => void;
  onLabelsChange: (taskId: string, labels: string[]) => void;
  onOpenQuestionnaire: (task: WorkTask) => void;
  onPriorityChange: (taskId: string, priority: TaskPriority) => void;
}) {
  const [nextLabel, setNextLabel] = useState("");

  useEffect(() => {
    setNextLabel("");
  }, [task?.id]);

  const assigneeOptions = availableAssignees.map((assignee) => ({
    value: assignee.name,
    label: assignee.name,
    searchText: assignee.initials,
  }));
  const priorityOptions = taskPriorityOptions.map((priority) => ({
    value: priority,
    label: priority,
  }));
  const groupOptions = availableTaskGroups.map((group) => ({
    value: group.id,
    label: group.name,
    searchText: group.handle,
  }));

  const organizationLabel =
    task?.companyId && task.companyId !== "DEFAULT"
      ? getOrganizationDisplayName(task.companyId)
      : "Default organization";

  const handleAddLabel = (labelValue = nextLabel) => {
    if (!task) {
      return;
    }

    const normalizedLabel = normalizeTaskLabel(labelValue);

    if (!normalizedLabel) {
      return;
    }

    const existingLabels = new Set(task.labels.map((label) => label.toLowerCase()));

    if (existingLabels.has(normalizedLabel.toLowerCase())) {
      setNextLabel("");
      return;
    }

    onLabelsChange(task.id, [...task.labels, normalizedLabel]);
    setNextLabel("");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-[min(96vw,34rem)] gap-0 overflow-hidden p-0 sm:max-w-[34rem]"
      >
        {task ? (
          <div className="flex h-full flex-col bg-[linear-gradient(180deg,rgba(248,250,252,0.85),rgba(255,255,255,1)_18rem)] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.94),rgba(2,6,23,1)_18rem)]">
            <SheetHeader className="gap-4 border-b border-border px-6 py-6 pr-14">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em]",
                    getTaskStatusClasses(task.status)
                  )}
                >
                  {getTaskStatusLabel(task.status)}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
                    getPriorityClasses(task.priority)
                  )}
                >
                  {task.priority} priority
                </span>
              </div>

              <div className="space-y-2">
                <SheetTitle className="text-[1.9rem] leading-tight tracking-[-0.03em] text-foreground">
                  {task.title}
                </SheetTitle>
                <SheetDescription className="text-base leading-7 text-muted-foreground">
                  {task.detail}
                </SheetDescription>
              </div>

              <div className="rounded-[1.6rem] border border-sky-200/80 bg-[linear-gradient(135deg,rgba(239,246,255,0.98),rgba(219,234,254,0.96)_52%,rgba(191,219,254,0.9))] p-4 shadow-[0_18px_40px_rgba(59,130,246,0.16)] dark:border-sky-400/25 dark:bg-[linear-gradient(135deg,rgba(14,116,144,0.28),rgba(30,64,175,0.22)_52%,rgba(15,23,42,0.92))] dark:shadow-[0_20px_44px_rgba(8,47,73,0.36)]">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-700 dark:text-sky-200">
                      Questionnaire
                    </p>
                    <p className="max-w-xs text-sm leading-6 text-sky-900/80 dark:text-sky-100/80">
                      Launch the linked questionnaire for this task and continue the workflow there.
                    </p>
                  </div>

                  <Button
                    type="button"
                    onClick={() => onOpenQuestionnaire(task)}
                    className="h-11 rounded-2xl bg-[linear-gradient(135deg,#2563eb,#1d4ed8_48%,#1e40af)] px-5 text-sm font-semibold text-white shadow-[0_16px_32px_rgba(37,99,235,0.32)] transition-transform duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:via-blue-600 hover:to-blue-800 dark:shadow-[0_18px_34px_rgba(29,78,216,0.42)]"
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
                <div className="rounded-2xl border border-border bg-card p-4 shadow-sm dark:shadow-[0_12px_24px_rgba(2,6,23,0.32)]">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <UserRound className="h-3.5 w-3.5" />
                    Assignee
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-semibold tracking-[0.08em] text-primary-foreground">
                      {task.assigneeInitials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <TaskTypeaheadSelect
                        ariaLabel="Change assignee"
                        value={task.assigneeName}
                        options={assigneeOptions}
                        searchPlaceholder="Search members..."
                        emptyMessage="No matching members."
                        triggerVariant="inline"
                        onChange={(value) => onAssigneeChange(task.id, value)}
                      />
                      <p className="text-sm text-muted-foreground">
                        {task.owner === "mine" ? "My task" : "Group task"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 shadow-sm dark:shadow-[0_12px_24px_rgba(2,6,23,0.32)]">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <CalendarDays className="h-3.5 w-3.5" />
                    Due date
                  </div>
                  <p className="mt-4 text-xl font-semibold text-foreground">{task.dueLabel}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Tracked as the task due date.
                  </p>
                </div>
              </section>

              <section className="rounded-[1.4rem] border border-border bg-card p-5 shadow-sm dark:shadow-[0_12px_24px_rgba(2,6,23,0.32)]">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Task attributes
                </h3>
                <dl className="mt-4 space-y-4 text-sm">
                  <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <CircleAlert className="h-4 w-4" />
                      Status
                    </dt>
                    <dd className="font-semibold text-foreground">
                      {getTaskStatusLabel(task.status)}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <ArrowUpDown className="h-4 w-4" />
                      Priority
                    </dt>
                    <dd className="w-full max-w-[12rem]">
                      <TaskTypeaheadSelect
                        ariaLabel="Change priority"
                        value={task.priority}
                        options={priorityOptions}
                        searchPlaceholder="Search priorities..."
                        emptyMessage="No matching priorities."
                        onChange={(value) => onPriorityChange(task.id, value as TaskPriority)}
                      />
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      Organization
                    </dt>
                    <dd className="max-w-[14rem] text-right font-semibold text-foreground">
                      {organizationLabel}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <BriefcaseBusiness className="h-4 w-4" />
                      Group
                    </dt>
                    <dd className="w-full max-w-[14rem]">
                      <TaskTypeaheadSelect
                        ariaLabel="Change group"
                        value={task.groupId}
                        options={groupOptions}
                        searchPlaceholder="Search groups..."
                        emptyMessage="No matching groups."
                        onChange={(value) => onGroupChange(task.id, value)}
                      />
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <Clock3 className="h-4 w-4" />
                      Task ID
                    </dt>
                    <dd className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                      {task.id}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-[1.4rem] border border-border bg-card p-5 shadow-sm dark:shadow-[0_12px_24px_rgba(2,6,23,0.32)]">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    Labels
                  </h3>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {task.labels.length > 0 ? (
                    task.labels.map((label) => (
                      <TaskLabelEditorBadge
                        key={label}
                        label={label}
                        onRemove={() =>
                          onLabelsChange(
                            task.id,
                            task.labels.filter((taskLabel) => taskLabel !== label)
                          )
                        }
                      />
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No labels yet. Add a label to tag and index this task.
                    </p>
                  )}
                </div>

                <div className="mt-4">
                  <TaskLabelTypeahead
                    ariaLabel="Add a label"
                    availableLabels={availableLabels}
                    selectedLabels={task.labels}
                    value={nextLabel}
                    onValueChange={setNextLabel}
                    onAddLabel={handleAddLabel}
                  />
                </div>

                <p className="mt-3 text-xs text-muted-foreground">
                  Labels are indexed in task search. Pick an existing label or press Enter to add a
                  new one.
                </p>
              </section>

              <section className="rounded-[1.4rem] border border-border bg-card p-5 shadow-sm dark:shadow-[0_12px_24px_rgba(2,6,23,0.32)]">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Details
                </h3>
                <div className="mt-4 space-y-4">
                  <div className="rounded-2xl bg-muted/60 p-4">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Summary
                    </p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {task.title} is currently in the{" "}
                      {getTaskStatusLabel(task.status).toLowerCase()} lane for {organizationLabel}.
                      This work item is assigned to {task.assigneeName} and carries a{" "}
                      {task.priority.toLowerCase()} priority with a due date of {task.dueLabel}
                      {task.labels.length > 0 ? `. Tagged labels: ${task.labels.join(", ")}.` : "."}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border p-4">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Notes
                    </p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      Changes made here update the task card details immediately. The assignee,
                      priority, group, and label controls are currently stored in the local task
                      state until backend task persistence is wired.
                    </p>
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

function TaskTypeaheadSelect({
  ariaLabel,
  onChange,
  options,
  searchPlaceholder = "Search...",
  emptyMessage = "No matches found.",
  triggerVariant = "field",
  value,
}: {
  ariaLabel: string;
  onChange: (value: string) => void;
  options: TypeaheadOption[];
  searchPlaceholder?: string;
  emptyMessage?: string;
  triggerVariant?: "field" | "inline";
  value: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === value);
  const normalizedQuery = query.trim().toLowerCase();
  const filteredOptions =
    normalizedQuery.length === 0
      ? options
      : options.filter((option) =>
          [option.label, option.value, option.searchText]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery)
        );

  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current?.contains(event.target as Node)) {
        return;
      }

      setIsOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isOpen]);

  const triggerClasses =
    triggerVariant === "inline"
      ? "flex w-full items-center gap-1 rounded-lg px-0 py-0 text-left text-base font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
      : "flex h-11 w-full items-center justify-between rounded-xl border border-border bg-background/90 px-3 text-sm font-semibold text-foreground shadow-sm transition-[border-color,box-shadow] hover:border-ring/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-background/60";

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setIsOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen((currentOpen) => !currentOpen)}
        className={triggerClasses}
      >
        <span className="truncate">{selectedOption?.label ?? value}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
            isOpen ? "rotate-180" : "rotate-0"
          )}
        />
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-full z-30 mt-2 w-full overflow-hidden rounded-[1rem] border border-border bg-card shadow-[0_18px_40px_rgba(15,23,42,0.18)] dark:shadow-[0_24px_48px_rgba(2,6,23,0.48)]">
          <div className="border-b border-border p-3">
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  setIsOpen(false);
                }

                if (event.key === "Enter") {
                  event.preventDefault();
                  const nextOption =
                    filteredOptions.find(
                      (option) => option.label.toLowerCase() === normalizedQuery
                    ) ?? filteredOptions[0];

                  if (nextOption) {
                    handleSelect(nextOption.value);
                  }
                }
              }}
              placeholder={searchPlaceholder}
              aria-label={ariaLabel}
              className="h-10 rounded-lg border-border bg-background/90"
            />
          </div>

          <div role="listbox" className="max-h-60 overflow-y-auto p-2">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={cn(
                    "flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                    option.value === value ? "bg-accent/70 text-foreground" : "text-foreground"
                  )}
                >
                  <span className="truncate">{option.label}</span>
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-muted-foreground">{emptyMessage}</div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TaskLabelTypeahead({
  ariaLabel,
  availableLabels,
  selectedLabels,
  value,
  onValueChange,
  onAddLabel,
}: {
  ariaLabel: string;
  availableLabels: string[];
  selectedLabels: string[];
  value: string;
  onValueChange: (value: string) => void;
  onAddLabel: (value?: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedLabelsSet = useMemo(
    () => new Set(selectedLabels.map((label) => label.toLowerCase())),
    [selectedLabels]
  );
  const normalizedValue = normalizeTaskLabel(value);
  const filteredSuggestions = availableLabels.filter((label) => {
    if (selectedLabelsSet.has(label.toLowerCase())) {
      return false;
    }

    if (!normalizedValue) {
      return true;
    }

    return label.toLowerCase().includes(normalizedValue.toLowerCase());
  });
  const exactSuggestion = filteredSuggestions.find(
    (label) => label.toLowerCase() === normalizedValue.toLowerCase()
  );
  const canCreateLabel =
    Boolean(normalizedValue) && !selectedLabelsSet.has(normalizedValue.toLowerCase());

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current?.contains(event.target as Node)) {
        return;
      }

      setIsOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isOpen]);

  const handleAdd = (nextLabel?: string) => {
    onAddLabel(nextLabel);
    onValueChange("");
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <Input
        value={value}
        onFocus={() => setIsOpen(true)}
        onChange={(event) => {
          onValueChange(event.target.value);
          setIsOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setIsOpen(false);
            return;
          }

          if (event.key === "Enter") {
            event.preventDefault();

            if (exactSuggestion) {
              handleAdd(exactSuggestion);
              return;
            }

            if (filteredSuggestions[0]) {
              handleAdd(filteredSuggestions[0]);
              return;
            }

            if (canCreateLabel) {
              handleAdd(normalizedValue);
            }
          }
        }}
        placeholder="Add a label"
        aria-label={ariaLabel}
        className="h-11 rounded-xl border-border bg-background/90"
      />

      {isOpen ? (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-[1rem] border border-border bg-card shadow-[0_18px_40px_rgba(15,23,42,0.18)] dark:shadow-[0_24px_48px_rgba(2,6,23,0.48)]">
          <div className="max-h-60 overflow-y-auto p-2">
            {filteredSuggestions.slice(0, 8).map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => handleAdd(label)}
                className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <span className="truncate">{label}</span>
              </button>
            ))}

            {canCreateLabel && !exactSuggestion ? (
              <button
                type="button"
                onClick={() => handleAdd(normalizedValue)}
                className="flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-primary transition-colors hover:bg-accent"
              >
                Add &quot;{normalizedValue}&quot;
              </button>
            ) : null}

            {filteredSuggestions.length === 0 && (!canCreateLabel || Boolean(exactSuggestion)) ? (
              <div className="px-3 py-2 text-sm text-muted-foreground">
                No existing labels match this search.
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TaskLabelBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50/90 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
      {label}
    </span>
  );
}

function TaskLabelEditorBadge({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50/90 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
      {label}
      <button
        type="button"
        onClick={onRemove}
        className="rounded-full p-0.5 text-sky-700 transition-colors hover:bg-sky-100 dark:text-sky-200 dark:hover:bg-sky-500/20"
        aria-label={`Remove label ${label}`}
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

function CompletedTasksSheet({
  open,
  onOpenChange,
  recentCompletedTasks,
  archivedCompletedTasks,
  onOpenTask,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recentCompletedTasks: WorkTask[];
  archivedCompletedTasks: WorkTask[];
  onOpenTask: (taskId: string) => void;
}) {
  const totalCompletedTasks = recentCompletedTasks.length + archivedCompletedTasks.length;

  const renderTaskRows = (tasks: WorkTask[], emptyMessage: string) => {
    if (tasks.length === 0) {
      return (
        <div className="rounded-[1.1rem] border border-dashed border-border bg-muted/60 px-4 py-8 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      );
    }

    return (
      <div className="overflow-hidden rounded-[1.2rem] border border-border bg-card shadow-sm dark:shadow-[0_12px_24px_rgba(2,6,23,0.32)]">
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
              <div className="text-sm font-medium text-muted-foreground">
                {formatCompletedTimestamp(task)}
              </div>
              <div className="truncate text-sm text-muted-foreground">{task.assigneeInitials}</div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-[min(96vw,40rem)] gap-0 overflow-hidden p-0 sm:max-w-[40rem]"
      >
        <div className="flex h-full flex-col bg-[linear-gradient(180deg,rgba(248,250,252,0.96),rgba(255,255,255,1)_18rem)] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.94),rgba(2,6,23,1)_18rem)]">
          <SheetHeader className="gap-5 border-b border-border px-6 py-6 pr-14">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200">
                Completed Work
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
                {totalCompletedTasks} total
              </span>
            </div>

            <div className="space-y-2">
              <SheetTitle className="text-[1.9rem] leading-tight tracking-[-0.03em] text-foreground">
                Completed Task History
              </SheetTitle>
              <SheetDescription className="max-w-2xl text-base leading-7 text-muted-foreground">
                Completed tasks stay visible in the `Done` lane for 14 days, then move automatically
                into archive history while remaining accessible here.
              </SheetDescription>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[1.2rem] border border-emerald-200 bg-emerald-50/80 p-4 shadow-sm dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:shadow-[0_12px_24px_rgba(2,6,23,0.32)]">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-200">
                  Recent Done
                </p>
                <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-emerald-900 dark:text-emerald-100">
                  {recentCompletedTasks.length}
                </p>
                <p className="mt-1 text-sm text-emerald-800/80 dark:text-emerald-100/80">
                  Visible in the main `Done` lane
                </p>
              </div>
              <div className="rounded-[1.2rem] border border-border bg-card p-4 shadow-sm dark:shadow-[0_12px_24px_rgba(2,6,23,0.32)]">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Archived
                </p>
                <p className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground">
                  {archivedCompletedTasks.length}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Automatically archived after 14 days
                </p>
              </div>
            </div>
          </SheetHeader>

          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Recent Completed</h3>
                  <p className="text-sm text-muted-foreground">
                    Latest completed work still surfaced on the board.
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200">
                  {recentCompletedTasks.length}
                </span>
              </div>
              {renderTaskRows(
                recentCompletedTasks,
                "No recent completed tasks match the current filters."
              )}
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Archive History</h3>
                  <p className="text-sm text-muted-foreground">
                    Older completed work retained for lookup and audit context.
                  </p>
                </div>
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                  {archivedCompletedTasks.length}
                </span>
              </div>
              {renderTaskRows(
                archivedCompletedTasks,
                "No archived tasks yet under the current filters."
              )}
            </section>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function getQuestionnaireStatusLabel(status: TaskStatus) {
  switch (status) {
    case "todo":
      return "To-Do";
    case "in-progress":
      return "In progress";
    case "done":
      return "Done";
    default:
      return "Blocked";
  }
}

function getQuestionnaireStatusClasses(status: TaskStatus) {
  switch (status) {
    case "todo":
      return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-200";
    case "in-progress":
      return "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-200";
    case "done":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200";
    default:
      return "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-200";
  }
}

function QuestionnaireCard({
  questionnaire,
  onOpen,
}: {
  questionnaire: QuestionnaireRecord;
  onOpen: (id: string) => void;
}) {
  const questionnaireMeta = `${questionnaire.assigneeName} · ${questionnaire.dueLabel} · ${questionnaire.priority} priority · ${questionnaire.sectionCount} ${
    questionnaire.sectionCount === 1 ? "section" : "sections"
  } · ${questionnaire.visibleQuestions} ${
    questionnaire.visibleQuestions === 1 ? "question" : "questions"
  }`;
  const completedDateLabel = formatQuestionnaireCompletedTimestamp(questionnaire);

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(questionnaire.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(questionnaire.id);
        }
      }}
      className="cursor-pointer rounded-[1.35rem] border border-border bg-card px-4 py-4 text-left shadow-sm transition-all hover:border-ring/40 hover:shadow-md"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-3">
          <div className="space-y-2">
            <h3 className="text-[1.12rem] font-semibold leading-7 text-foreground">
              {questionnaire.referenceTitle}
            </h3>
            <p className="text-base leading-8 text-muted-foreground">
              {questionnaire.listDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-muted-foreground">{questionnaireMeta}</p>
            {completedDateLabel ? (
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                Completed {completedDateLabel}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start">
          <span
            className={cn(
              "inline-flex h-8 items-center rounded-md border px-3 text-sm font-medium",
              getQuestionnaireStatusClasses(questionnaire.status)
            )}
          >
            {getQuestionnaireStatusLabel(questionnaire.status)}
          </span>
          <Button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onOpen(questionnaire.id);
            }}
            className="h-8 rounded-md px-4"
          >
            Open
          </Button>
        </div>
      </div>
    </article>
  );
}

function QuestionnaireSection({
  title,
  children,
  description,
  required = false,
}: {
  title: string;
  children: React.ReactNode;
  description?: string;
  required?: boolean;
}) {
  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[1.05rem] font-semibold leading-7 text-foreground">{title}</h3>
          <span
            className={cn(
              "inline-flex rounded-full px-2 py-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em]",
              required
                ? "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200"
                : "bg-muted text-muted-foreground"
            )}
          >
            {required ? "Required" : "Optional"}
          </span>
        </div>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

function QuestionnaireDetail({
  questionnaire,
  onBack,
  fullscreen = false,
}: {
  questionnaire: QuestionnaireRecord;
  onBack: () => void;
  fullscreen?: boolean;
}) {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [touchedPages, setTouchedPages] = useState<number[]>([]);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [formState, setFormState] = useState<QuestionnaireFormState>(emptyQuestionnaireFormState);

  useEffect(() => {
    setCurrentPageIndex(0);
    setTouchedPages([]);
    setHasSubmitted(false);
    setFormState(emptyQuestionnaireFormState);
  }, [questionnaire.id]);

  const updateFormField = <FieldKey extends QuestionnaireFieldKey>(
    field: FieldKey,
    value: QuestionnaireFormState[FieldKey]
  ) => {
    setFormState((currentState) => ({
      ...currentState,
      [field]: value,
    }));
    setHasSubmitted(false);
  };

  const toggleSelection = (
    selectedValues: string[],
    nextValue: string,
    field: Extract<
      QuestionnaireFieldKey,
      "operatingCountries" | "awsDataSelections" | "certifications"
    >
  ) => {
    const nextValues = selectedValues.includes(nextValue)
      ? selectedValues.filter((value) => value !== nextValue)
      : [...selectedValues, nextValue];

    updateFormField(field, nextValues);
  };

  const formErrors = useMemo(() => getQuestionnaireFormErrors(formState), [formState]);
  const totalPages = questionnairePageDefinitions.length;
  const currentPage =
    questionnairePageDefinitions[currentPageIndex] ?? questionnairePageDefinitions[0];
  const showCurrentPageErrors = touchedPages.includes(currentPageIndex);
  const progressPercent = ((currentPageIndex + 1) / totalPages) * 100;
  const isLastPage = currentPageIndex === totalPages - 1;

  const markPageTouched = (pageIndex: number) => {
    setTouchedPages((currentPages) =>
      currentPages.includes(pageIndex) ? currentPages : [...currentPages, pageIndex]
    );
  };

  const getInvalidPageIndexes = () =>
    questionnairePageDefinitions.flatMap((page, pageIndex) =>
      page.requiredFields.some((field) => formErrors[field]) ? [pageIndex] : []
    );

  const handleNextPage = () => {
    const pageHasErrors = currentPage.requiredFields.some((field) => formErrors[field]);

    if (pageHasErrors) {
      markPageTouched(currentPageIndex);
      return;
    }

    setCurrentPageIndex((currentIndex) => Math.min(currentIndex + 1, totalPages - 1));
  };

  const handleSubmit = () => {
    const invalidPageIndexes = getInvalidPageIndexes();

    if (invalidPageIndexes.length > 0) {
      setTouchedPages((currentPages) =>
        Array.from(new Set([...currentPages, ...invalidPageIndexes]))
      );
      setCurrentPageIndex(invalidPageIndexes[0] ?? 0);
      return;
    }

    setHasSubmitted(true);
  };

  const fieldClassName = (hasError = false) =>
    cn(
      "h-12 w-full appearance-none rounded-xl border border-border bg-background px-4 text-base text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-2 focus:ring-ring/30",
      hasError ? "border-red-400 focus:border-red-500 focus:ring-red-500/20" : ""
    );
  const textAreaClassName = (hasError = false) =>
    cn(
      "min-h-[9rem] w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-2 focus:ring-ring/30",
      hasError ? "border-red-400 focus:border-red-500 focus:ring-red-500/20" : ""
    );

  const renderFieldError = (field: QuestionnaireFieldKey) =>
    showCurrentPageErrors && formErrors[field] ? (
      <p className="text-sm font-medium text-red-600 dark:text-red-300">{formErrors[field]}</p>
    ) : null;

  return (
    <section className={cn("space-y-8", fullscreen ? "w-full" : "")}>
      <div className="space-y-5 border-b border-border pb-6">
        <div className="space-y-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 self-start text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to questionnaires
          </button>

          <div className="space-y-2">
            <h2 className="max-w-5xl text-[1.65rem] font-semibold leading-tight tracking-[-0.03em] text-foreground sm:text-[1.85rem]">
              {questionnaire.referenceTitle}
            </h2>
            <p className="max-w-5xl text-[0.98rem] leading-7 text-muted-foreground">
              {questionnaire.description}
            </p>
          </div>
        </div>
      </div>

      <div className={cn("space-y-3", fullscreen ? "max-w-[112rem]" : "")}>
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <span>
            Page {currentPageIndex + 1} of {totalPages}
          </span>
          <span>{questionnaireTotalQuestionCount} total questions</span>
        </div>
        <div className="h-2 rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div
        className={cn(
          "mx-auto overflow-hidden rounded-[2rem] border border-border bg-card shadow-[0_24px_60px_rgba(15,23,42,0.08)] dark:shadow-[0_28px_64px_rgba(2,6,23,0.52)]",
          fullscreen ? "w-full max-w-[112rem]" : "max-w-[860px]"
        )}
      >
        <div className="border-b border-border bg-gradient-to-r from-slate-100 via-slate-50 to-white px-6 py-6 dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-950">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-[1.55rem] font-semibold tracking-[-0.03em] text-foreground sm:text-[1.65rem]">
                IRQ
              </h3>
              <div className="space-y-1">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                  {currentPage.title}
                </p>
                <p className="max-w-3xl text-sm text-muted-foreground">{currentPage.description}</p>
              </div>
            </div>
            <span className="inline-flex rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {currentPage.questionCount} questions on this page
            </span>
          </div>
        </div>

        <div className={cn("space-y-10 px-6 py-10", fullscreen ? "lg:px-8 xl:px-10" : "")}>
          {hasSubmitted ? (
            <div className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50/80 p-5 shadow-sm dark:border-emerald-500/25 dark:bg-emerald-500/10">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-200">
                Submission recorded
              </p>
              <p className="mt-2 text-base leading-7 text-emerald-900/85 dark:text-emerald-100/85">
                This placeholder questionnaire has been submitted locally. You can still review the
                answers on each page before navigating back.
              </p>
            </div>
          ) : null}

          {currentPage.id === "scope" ? (
            <>
              <QuestionnaireSection
                title="What will the supplier primarily provide?"
                description="Choose the main service category for this intake."
                required
              >
                <div className="space-y-3">
                  <select
                    value={formState.serviceType}
                    onChange={(event) => updateFormField("serviceType", event.target.value)}
                    className={fieldClassName(!!(showCurrentPageErrors && formErrors.serviceType))}
                  >
                    <option value="">Select...</option>
                    {questionnaireServiceOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {renderFieldError("serviceType")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Which engagement model best fits this work?"
                description="This helps route the review to the right workflow."
                required
              >
                <div className="grid gap-3 lg:grid-cols-3">
                  {questionnaireEngagementModelOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-foreground transition-colors",
                        formState.engagementModel === option
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40",
                        showCurrentPageErrors && formErrors.engagementModel ? "border-red-300" : ""
                      )}
                    >
                      <input
                        type="radio"
                        name="engagementModel"
                        checked={formState.engagementModel === option}
                        onChange={() => updateFormField("engagementModel", option)}
                        className="mt-1 h-4 w-4 border-border text-primary focus:ring-ring/30"
                      />
                      <span className="leading-7">{option}</span>
                    </label>
                  ))}
                </div>
                {renderFieldError("engagementModel")}
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Business sponsor"
                description="Optional internal owner requesting or sponsoring the supplier."
              >
                <input
                  type="text"
                  value={formState.businessSponsor}
                  onChange={(event) => updateFormField("businessSponsor", event.target.value)}
                  placeholder="e.g. Priya Shah"
                  className={fieldClassName()}
                />
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Primary operating countries"
                description="Optional. Select any countries materially involved in delivery."
              >
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {questionnaireCountryOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors",
                        formState.operatingCountries.includes(option)
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={formState.operatingCountries.includes(option)}
                        onChange={() =>
                          toggleSelection(
                            formState.operatingCountries,
                            option,
                            "operatingCountries"
                          )
                        }
                        className="h-4 w-4 rounded border-border text-primary focus:ring-ring/30"
                      />
                      <span className="text-sm font-medium text-foreground">{option}</span>
                    </label>
                  ))}
                </div>
              </QuestionnaireSection>
            </>
          ) : null}

          {currentPage.id === "data-access" ? (
            <>
              <QuestionnaireSection
                title="What data types could the supplier access?"
                description="At least one selection is required."
                required
              >
                <div className="space-y-3">
                  {questionnaireAwsDataOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex items-start gap-3 rounded-2xl border px-4 py-3 text-[1.02rem] text-foreground transition-colors",
                        formState.awsDataSelections.includes(option)
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40",
                        showCurrentPageErrors && formErrors.awsDataSelections
                          ? "border-red-300"
                          : ""
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={formState.awsDataSelections.includes(option)}
                        onChange={() =>
                          toggleSelection(formState.awsDataSelections, option, "awsDataSelections")
                        }
                        className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-ring/30"
                      />
                      <span className="leading-7">{option}</span>
                    </label>
                  ))}
                </div>
                {renderFieldError("awsDataSelections")}
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Will the supplier require data center or physical site access?"
                description="Optional. Choose the closest match if any physical access is required."
              >
                <div className="space-y-3">
                  {questionnaireDataCenterOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex items-start gap-3 rounded-2xl border px-4 py-3 text-foreground transition-colors",
                        formState.dataCenterAccess === option
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40"
                      )}
                    >
                      <input
                        type="radio"
                        name="dataCenterAccess"
                        checked={formState.dataCenterAccess === option}
                        onChange={() => updateFormField("dataCenterAccess", option)}
                        className="mt-1 h-4 w-4 border-border text-primary focus:ring-ring/30"
                      />
                      <span className="leading-7">{option}</span>
                    </label>
                  ))}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title='Does the supplier support a "critical business function"?'
                description="This is required to determine the depth of review."
                required
              >
                <div className="space-y-3">
                  <select
                    value={formState.criticality}
                    onChange={(event) => updateFormField("criticality", event.target.value)}
                    className={fieldClassName(!!(showCurrentPageErrors && formErrors.criticality))}
                  >
                    <option value="">Select...</option>
                    {questionnaireCriticalityOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {renderFieldError("criticality")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Access notes"
                description="Optional context about privileged access, shared environments, or edge cases."
              >
                <textarea
                  value={formState.accessNotes}
                  onChange={(event) => updateFormField("accessNotes", event.target.value)}
                  placeholder="Describe any notable access assumptions or constraints..."
                  className={textAreaClassName()}
                />
              </QuestionnaireSection>
            </>
          ) : null}

          {currentPage.id === "controls" ? (
            <>
              <QuestionnaireSection
                title="Internal security owner"
                description="Who will own ongoing oversight once the supplier is onboarded?"
                required
              >
                <div className="space-y-3">
                  <input
                    type="text"
                    value={formState.securityOwner}
                    onChange={(event) => updateFormField("securityOwner", event.target.value)}
                    placeholder="e.g. Jordan Lee"
                    className={fieldClassName(
                      !!(showCurrentPageErrors && formErrors.securityOwner)
                    )}
                  />
                  {renderFieldError("securityOwner")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Monitoring frequency"
                description="Required. Select how often the supplier should be reviewed."
                required
              >
                <div className="space-y-3">
                  <select
                    value={formState.monitoringFrequency}
                    onChange={(event) => updateFormField("monitoringFrequency", event.target.value)}
                    className={fieldClassName(
                      !!(showCurrentPageErrors && formErrors.monitoringFrequency)
                    )}
                  >
                    <option value="">Select...</option>
                    {questionnaireMonitoringFrequencyOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {renderFieldError("monitoringFrequency")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Incident escalation path"
                description="Required. Choose the primary path for security or resilience incidents."
                required
              >
                <div className="grid gap-3 lg:grid-cols-3">
                  {questionnaireIncidentProcessOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-foreground transition-colors",
                        formState.incidentProcess === option
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40",
                        showCurrentPageErrors && formErrors.incidentProcess ? "border-red-300" : ""
                      )}
                    >
                      <input
                        type="radio"
                        name="incidentProcess"
                        checked={formState.incidentProcess === option}
                        onChange={() => updateFormField("incidentProcess", option)}
                        className="mt-1 h-4 w-4 border-border text-primary focus:ring-ring/30"
                      />
                      <span className="leading-7">{option}</span>
                    </label>
                  ))}
                </div>
                {renderFieldError("incidentProcess")}
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Supplier certifications"
                description="Optional. Choose any certifications currently held by the supplier."
              >
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {questionnaireCertificationOptions.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors",
                        formState.certifications.includes(option)
                          ? "border-primary bg-primary/5"
                          : "border-border bg-background hover:border-ring/40"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={formState.certifications.includes(option)}
                        onChange={() =>
                          toggleSelection(formState.certifications, option, "certifications")
                        }
                        className="h-4 w-4 rounded border-border text-primary focus:ring-ring/30"
                      />
                      <span className="text-sm font-medium text-foreground">{option}</span>
                    </label>
                  ))}
                </div>
              </QuestionnaireSection>
            </>
          ) : null}

          {currentPage.id === "review" ? (
            <>
              <QuestionnaireSection
                title="Estimated annual contract value"
                description="Required. A simple placeholder value is enough for now."
                required
              >
                <div className="space-y-3">
                  <input
                    type="text"
                    value={formState.contractValue}
                    onChange={(event) => updateFormField("contractValue", event.target.value)}
                    placeholder="e.g. $250,000"
                    className={fieldClassName(
                      !!(showCurrentPageErrors && formErrors.contractValue)
                    )}
                  />
                  {renderFieldError("contractValue")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Planned start date"
                description="Optional. Capture the expected start date if it is already known."
              >
                <input
                  type="date"
                  value={formState.plannedStartDate}
                  onChange={(event) => updateFormField("plannedStartDate", event.target.value)}
                  className={fieldClassName()}
                />
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Onboarding summary"
                description="Required. Summarize why this supplier is needed and what happens next."
                required
              >
                <div className="space-y-3">
                  <textarea
                    value={formState.onboardingSummary}
                    onChange={(event) => updateFormField("onboardingSummary", event.target.value)}
                    placeholder="Summarize the scope, risk posture, and next approvals..."
                    className={textAreaClassName(
                      !!(showCurrentPageErrors && formErrors.onboardingSummary)
                    )}
                  />
                  {renderFieldError("onboardingSummary")}
                </div>
              </QuestionnaireSection>

              <QuestionnaireSection
                title="Additional notes"
                description="Optional final notes for reviewers."
              >
                <textarea
                  value={formState.additionalNotes}
                  onChange={(event) => updateFormField("additionalNotes", event.target.value)}
                  placeholder="Anything else the next reviewer should know?"
                  className={textAreaClassName()}
                />
              </QuestionnaireSection>

              <section className="rounded-[1.5rem] border border-border bg-muted/40 p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Review snapshot
                </p>
                <dl className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Service type
                    </dt>
                    <dd className="mt-1 text-sm text-foreground">
                      {formState.serviceType || "Not answered"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Criticality
                    </dt>
                    <dd className="mt-1 text-sm text-foreground">
                      {formState.criticality || "Not answered"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Security owner
                    </dt>
                    <dd className="mt-1 text-sm text-foreground">
                      {formState.securityOwner || "Not answered"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      Contract value
                    </dt>
                    <dd className="mt-1 text-sm text-foreground">
                      {formState.contractValue || "Not answered"}
                    </dd>
                  </div>
                </dl>
              </section>
            </>
          ) : null}
        </div>
      </div>

      <div className="space-y-4 border-t border-border bg-background px-2 pt-4">
        {showCurrentPageErrors && currentPage.requiredFields.some((field) => formErrors[field]) ? (
          <p className="text-sm text-red-600 dark:text-red-300">
            Complete the required questions on this page before continuing.
          </p>
        ) : hasSubmitted ? (
          <p className="text-sm text-muted-foreground">
            All required questions are complete and the questionnaire has been submitted.
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-3">
          {currentPageIndex === 0 ? (
            <Button variant="outline" onClick={onBack} className="rounded-md px-5">
              Back to questionnaires
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => setCurrentPageIndex((currentIndex) => Math.max(currentIndex - 1, 0))}
              className="rounded-md px-5"
            >
              Previous
            </Button>
          )}

          {isLastPage ? (
            <Button onClick={handleSubmit} className="rounded-md px-6">
              {hasSubmitted ? "Submitted" : "Submit"}
            </Button>
          ) : (
            <Button onClick={handleNextPage} className="rounded-md px-6">
              Next
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

function PlaceholderPanel({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <section className="flex min-h-[32rem] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="h-7 w-7" />
      </div>
      <h2 className="mt-5 text-2xl font-semibold text-foreground">{title}</h2>
      <p className="mt-2 max-w-xl text-base text-muted-foreground">{description}</p>
    </section>
  );
}

function ChatPanel() {
  return (
    <section className="flex min-h-[36rem] flex-col justify-between">
      <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <MessageSquare className="h-10 w-10 text-slate-500" />
        <h2 className="mt-4 text-3xl font-semibold text-foreground">No messages yet</h2>
        <p className="mt-2 text-base text-muted-foreground">Start the conversation below.</p>
      </div>

      <div className="mx-auto w-full max-w-5xl px-4 pb-8">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm">
          <AtSign className="h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Type a message..."
            className="flex-1 bg-transparent text-lg text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            aria-label="Send message"
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

function OverviewPanel({
  currentUser,
  tasks,
  onOpenTask,
  onViewAll,
}: {
  currentUser: CurrentUser | null;
  tasks: WorkTask[];
  onOpenTask: (taskId: string) => void;
  onViewAll: () => void;
}) {
  return (
    <section className="space-y-5">
      <SectionHeader title="My Tasks" onViewAll={onViewAll} />

      <div className="overflow-hidden rounded-[1.25rem] border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="bg-slate-100/80">
              <tr className="text-left text-sm text-slate-600">
                {taskColumns.map((column) => {
                  const Icon = column.icon;

                  return (
                    <th key={column.label} className="px-4 py-3 font-medium">
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <span>{column.label}</span>
                        <Icon className="h-3.5 w-3.5 text-slate-400" />
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr className="border-t border-border">
                  <td
                    colSpan={taskColumns.length}
                    className="px-4 py-12 text-center text-sm text-muted-foreground"
                  >
                    No tasks assigned to {getCurrentUserDisplayName(currentUser) || "you"}.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr
                    key={task.id}
                    onClick={() => onOpenTask(task.id)}
                    className="cursor-pointer border-t border-border text-sm transition-colors hover:bg-muted/40"
                  >
                    <td className="px-4 py-4">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">{task.title}</p>
                        <p className="truncate text-muted-foreground">{task.detail}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
                          getTaskStatusClasses(task.status)
                        )}
                      >
                        {getTaskStatusLabel(task.status)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
                          getPriorityClasses(task.priority)
                        )}
                      >
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-medium text-foreground">{task.dueLabel}</td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {getTaskOrganizationLabel(task)}
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">{task.group}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function TaskBoardFilterBar({
  availableAssignees,
  availableTaskGroups,
  availableLabels,
  availableOrganizations,
  filters,
  searchQuery,
  onClearAll,
  onFilterChange,
  onSearchQueryChange,
  endSlot,
}: {
  availableAssignees: string[];
  availableTaskGroups: GroupRecord[];
  availableLabels: string[];
  availableOrganizations: string[];
  filters: TaskBoardFilters;
  searchQuery: string;
  onClearAll: () => void;
  onFilterChange: <Key extends keyof TaskBoardFilters>(
    key: Key,
    value: TaskBoardFilters[Key]
  ) => void;
  onSearchQueryChange: (value: string) => void;
  endSlot?: React.ReactNode;
}) {
  const activeFilters = [
    filters.owner !== "all"
      ? {
          label: getTaskOwnerFilterLabel(filters.owner),
          onClear: () => onFilterChange("owner", "all"),
        }
      : null,
    filters.groupId !== "ALL"
      ? {
          label: `Group: ${getGroupDisplayName(filters.groupId, availableTaskGroups)}`,
          onClear: () => onFilterChange("groupId", "ALL"),
        }
      : null,
    filters.organizationId !== "DEFAULT"
      ? {
          label: `Organization: ${getOrganizationDisplayName(filters.organizationId)}`,
          onClear: () => onFilterChange("organizationId", "DEFAULT"),
        }
      : null,
    filters.assigneeName !== "ALL"
      ? {
          label: `Assignee: ${filters.assigneeName}`,
          onClear: () => onFilterChange("assigneeName", "ALL"),
        }
      : null,
    filters.label !== "ALL"
      ? {
          label: `Label: ${filters.label}`,
          onClear: () => onFilterChange("label", "ALL"),
        }
      : null,
    filters.status !== "ALL"
      ? {
          label: `Status: ${getTaskStatusLabel(filters.status)}`,
          onClear: () => onFilterChange("status", "ALL"),
        }
      : null,
    filters.priority !== "ALL"
      ? {
          label: `Priority: ${filters.priority}`,
          onClear: () => onFilterChange("priority", "ALL"),
        }
      : null,
    filters.due !== "ALL"
      ? {
          label: `Due: ${getTaskDueFilterLabel(filters.due)}`,
          onClear: () => onFilterChange("due", "ALL"),
        }
      : null,
  ].filter((filter): filter is { label: string; onClear: () => void } => filter !== null);

  const hasActiveFilters = activeFilters.length > 0 || searchQuery.trim().length > 0;

  return (
    <section className="rounded-[1.5rem] border border-border bg-card/85 p-4 shadow-sm dark:shadow-[0_16px_32px_rgba(2,6,23,0.34)]">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
        <div className="relative xl:flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Search tasks, labels, assignees, groups, or organizations..."
            className="h-12 rounded-xl border-border bg-background pl-11 text-base shadow-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">{endSlot}</div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {(["all", "mine", "group"] as const).map((owner) => (
          <button
            key={owner}
            type="button"
            onClick={() => onFilterChange("owner", owner)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
              filters.owner === owner
                ? "border-primary/40 bg-primary/10 text-foreground"
                : "border-border bg-background text-muted-foreground hover:text-foreground"
            )}
          >
            {getTaskOwnerFilterLabel(owner)}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-7">
        <TaskFilterSelect
          label="Assignee"
          value={filters.assigneeName}
          options={[
            { value: "ALL", label: "All assignees" },
            ...availableAssignees.map((assignee) => ({
              value: assignee,
              label: assignee,
            })),
          ]}
          typeahead
          searchPlaceholder="Search assignees..."
          emptyMessage="No matching assignees."
          onChange={(value) => onFilterChange("assigneeName", value)}
        />
        <TaskFilterSelect
          label="Group"
          value={filters.groupId}
          options={[
            { value: "ALL", label: "All groups" },
            ...availableTaskGroups.map((group) => ({
              value: group.id,
              label: group.name,
              searchText: group.handle,
            })),
          ]}
          typeahead
          searchPlaceholder="Search groups..."
          emptyMessage="No matching groups."
          onChange={(value) => onFilterChange("groupId", value)}
        />
        <TaskFilterSelect
          label="Organization"
          value={filters.organizationId}
          options={[
            { value: "DEFAULT", label: "All organizations" },
            ...availableOrganizations.map((organizationId) => ({
              value: organizationId,
              label: getOrganizationDisplayName(organizationId),
              searchText: organizationId,
            })),
          ]}
          typeahead
          searchPlaceholder="Search organizations..."
          emptyMessage="No matching organizations."
          onChange={(value) => onFilterChange("organizationId", value)}
        />
        <TaskFilterSelect
          label="Label"
          value={filters.label}
          options={[
            { value: "ALL", label: "All labels" },
            ...availableLabels.map((label) => ({
              value: label,
              label,
            })),
          ]}
          typeahead
          searchPlaceholder="Search labels..."
          emptyMessage="No matching labels."
          onChange={(value) => onFilterChange("label", value)}
        />
        <TaskFilterSelect
          label="Status"
          value={filters.status}
          options={[
            { value: "ALL", label: "All statuses" },
            ...taskStatusOptions.map((status) => ({
              value: status,
              label: getTaskStatusLabel(status),
            })),
          ]}
          onChange={(value) => onFilterChange("status", value as TaskStatusFilter)}
        />
        <TaskFilterSelect
          label="Priority"
          value={filters.priority}
          options={[
            { value: "ALL", label: "All priorities" },
            ...taskPriorityOptions.map((priority) => ({
              value: priority,
              label: priority,
            })),
          ]}
          onChange={(value) => onFilterChange("priority", value as TaskPriorityFilter)}
        />
        <TaskFilterSelect
          label="Due date"
          value={filters.due}
          options={taskDueFilterOptions}
          onChange={(value) => onFilterChange("due", value as TaskDueFilter)}
        />
      </div>

      {hasActiveFilters ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {searchQuery.trim().length > 0 ? (
            <TaskFilterChip
              label={`Search: ${searchQuery.trim()}`}
              onClear={() => onSearchQueryChange("")}
            />
          ) : null}
          {activeFilters.map((filter) => (
            <TaskFilterChip key={filter.label} label={filter.label} onClear={filter.onClear} />
          ))}
          <Button
            type="button"
            variant="ghost"
            onClick={onClearAll}
            className="h-9 rounded-full px-4 text-sm text-muted-foreground hover:text-foreground"
          >
            Clear all
          </Button>
        </div>
      ) : null}
    </section>
  );
}

function TaskFilterSelect({
  emptyMessage,
  label,
  onChange,
  options,
  searchPlaceholder,
  typeahead = false,
  value,
}: {
  emptyMessage?: string;
  label: string;
  onChange: (value: string) => void;
  options: TypeaheadOption[];
  searchPlaceholder?: string;
  typeahead?: boolean;
  value: string;
}) {
  return (
    <label className="space-y-2">
      <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </span>
      {typeahead ? (
        <TaskTypeaheadSelect
          ariaLabel={label}
          value={value}
          options={options}
          searchPlaceholder={searchPlaceholder}
          emptyMessage={emptyMessage}
          onChange={onChange}
        />
      ) : (
        <div className="relative">
          <select
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="h-11 w-full appearance-none rounded-xl border border-border bg-background px-4 pr-11 text-sm font-medium text-foreground shadow-sm outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-2 focus:ring-ring/30"
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      )}
    </label>
  );
}

function QuestionnaireBoardFilterBar({
  availableAssignees,
  availableQuestionnaireGroups,
  availableOrganizations,
  filters,
  searchQuery,
  onClearAll,
  onFilterChange,
  onSearchQueryChange,
}: {
  availableAssignees: string[];
  availableQuestionnaireGroups: GroupRecord[];
  availableOrganizations: string[];
  filters: QuestionnaireBoardFilters;
  searchQuery: string;
  onClearAll: () => void;
  onFilterChange: <Key extends keyof QuestionnaireBoardFilters>(
    key: Key,
    value: QuestionnaireBoardFilters[Key]
  ) => void;
  onSearchQueryChange: (value: string) => void;
}) {
  const activeFilters = [
    filters.owner !== "all"
      ? {
          label: getQuestionnaireOwnerFilterLabel(filters.owner),
          onClear: () => onFilterChange("owner", "all"),
        }
      : null,
    filters.groupId !== "ALL"
      ? {
          label: `Group: ${getGroupDisplayName(filters.groupId, availableQuestionnaireGroups)}`,
          onClear: () => onFilterChange("groupId", "ALL"),
        }
      : null,
    filters.organizationId !== "DEFAULT"
      ? {
          label: `Organization: ${getOrganizationDisplayName(filters.organizationId)}`,
          onClear: () => onFilterChange("organizationId", "DEFAULT"),
        }
      : null,
    filters.assigneeName !== "ALL"
      ? {
          label: `Assignee: ${filters.assigneeName}`,
          onClear: () => onFilterChange("assigneeName", "ALL"),
        }
      : null,
    filters.status !== "ALL"
      ? {
          label: `Status: ${getQuestionnaireStatusLabel(filters.status)}`,
          onClear: () => onFilterChange("status", "ALL"),
        }
      : null,
    filters.priority !== "ALL"
      ? {
          label: `Priority: ${filters.priority}`,
          onClear: () => onFilterChange("priority", "ALL"),
        }
      : null,
  ].filter((filter): filter is { label: string; onClear: () => void } => filter !== null);

  const hasActiveFilters = activeFilters.length > 0 || searchQuery.trim().length > 0;

  return (
    <section className="rounded-[1.5rem] border border-border bg-card/85 p-4 shadow-sm dark:shadow-[0_16px_32px_rgba(2,6,23,0.34)]">
      <div className="flex flex-col gap-4">
        <div className="relative xl:flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder="Search questionnaire title, organization, assignee, or group..."
            className="h-12 rounded-xl border-border bg-background pl-11 text-base shadow-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "mine", "group"] as const).map((owner) => (
            <button
              key={owner}
              type="button"
              onClick={() => onFilterChange("owner", owner)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                filters.owner === owner
                  ? "border-primary/40 bg-primary/10 text-foreground"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              )}
            >
              {getQuestionnaireOwnerFilterLabel(owner)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        <TaskFilterSelect
          label="Assignee"
          value={filters.assigneeName}
          options={[
            { value: "ALL", label: "All assignees" },
            ...availableAssignees.map((assignee) => ({
              value: assignee,
              label: assignee,
            })),
          ]}
          typeahead
          searchPlaceholder="Search assignees..."
          emptyMessage="No matching assignees."
          onChange={(value) => onFilterChange("assigneeName", value)}
        />
        <TaskFilterSelect
          label="Group"
          value={filters.groupId}
          options={[
            { value: "ALL", label: "All groups" },
            ...availableQuestionnaireGroups.map((group) => ({
              value: group.id,
              label: group.name,
              searchText: group.handle,
            })),
          ]}
          typeahead
          searchPlaceholder="Search groups..."
          emptyMessage="No matching groups."
          onChange={(value) => onFilterChange("groupId", value)}
        />
        <TaskFilterSelect
          label="Organization"
          value={filters.organizationId}
          options={[
            { value: "DEFAULT", label: "All organizations" },
            ...availableOrganizations.map((organizationId) => ({
              value: organizationId,
              label: getOrganizationDisplayName(organizationId),
              searchText: organizationId,
            })),
          ]}
          typeahead
          searchPlaceholder="Search organizations..."
          emptyMessage="No matching organizations."
          onChange={(value) => onFilterChange("organizationId", value)}
        />
        <TaskFilterSelect
          label="Status"
          value={filters.status}
          options={[
            { value: "ALL", label: "All statuses" },
            ...taskStatusOptions.map((status) => ({
              value: status,
              label: getQuestionnaireStatusLabel(status),
            })),
          ]}
          onChange={(value) => onFilterChange("status", value as TaskStatusFilter)}
        />
        <TaskFilterSelect
          label="Priority"
          value={filters.priority}
          options={[
            { value: "ALL", label: "All priorities" },
            ...taskPriorityOptions.map((priority) => ({
              value: priority,
              label: priority,
            })),
          ]}
          onChange={(value) => onFilterChange("priority", value as TaskPriorityFilter)}
        />
      </div>

      {hasActiveFilters ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {searchQuery.trim().length > 0 ? (
            <TaskFilterChip
              label={`Search: ${searchQuery.trim()}`}
              onClear={() => onSearchQueryChange("")}
            />
          ) : null}
          {activeFilters.map((filter) => (
            <TaskFilterChip key={filter.label} label={filter.label} onClear={filter.onClear} />
          ))}
          <Button
            type="button"
            variant="ghost"
            onClick={onClearAll}
            className="h-9 rounded-full px-4 text-sm text-muted-foreground hover:text-foreground"
          >
            Clear all
          </Button>
        </div>
      ) : null}
    </section>
  );
}

function TaskFilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      type="button"
      onClick={onClear}
      className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
    >
      <span>{label}</span>
      <X className="h-3.5 w-3.5 text-muted-foreground" />
    </button>
  );
}

function TasksPanel({
  availableAssignees,
  availableTaskGroups,
  availableLabels,
  availableOrganizations,
  filteredTasks,
  completedTaskCount,
  filters,
  selectedTaskId,
  searchQuery,
  taskView,
  onClearFilters,
  onFilterChange,
  onOpenCompletedHistory,
  onOpenTask,
  onSearchQueryChange,
  onTaskViewChange,
  onTaskPriorityChange,
}: {
  availableAssignees: string[];
  availableTaskGroups: GroupRecord[];
  availableLabels: string[];
  availableOrganizations: string[];
  filteredTasks: WorkTask[];
  completedTaskCount: number;
  filters: TaskBoardFilters;
  selectedTaskId: string | null;
  searchQuery: string;
  taskView: TaskView;
  onClearFilters: () => void;
  onFilterChange: <Key extends keyof TaskBoardFilters>(
    key: Key,
    value: TaskBoardFilters[Key]
  ) => void;
  onOpenCompletedHistory: () => void;
  onOpenTask: (taskId: string) => void;
  onSearchQueryChange: (value: string) => void;
  onTaskViewChange: (value: TaskView) => void;
  onTaskPriorityChange: (taskId: string, priority: TaskPriority) => void;
}) {
  const renderTaskCanvas = () => {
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
                  className="grid grid-cols-[minmax(0,2fr)_140px_190px_220px_160px] items-center gap-4 px-5 py-4 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{task.title}</p>
                    <p className="truncate text-muted-foreground">{task.detail}</p>
                  </div>
                  <span className="capitalize text-muted-foreground">
                    {task.status.replace("-", " ")}
                  </span>
                  <span className="truncate text-muted-foreground">{task.assigneeName}</span>
                  <span className="truncate text-muted-foreground">
                    {getTaskOrganizationLabel(task)}
                  </span>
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
          {swimlaneColumns.map((column) => {
            const tasksInColumn =
              column.status === "done"
                ? sortCompletedTasksByNewest(
                    filteredTasks.filter((task) => task.status === column.status)
                  )
                : filteredTasks.filter((task) => task.status === column.status);

            return (
              <div
                key={column.status}
                className={cn(
                  "flex min-h-[41rem] max-h-[41rem] flex-col overflow-hidden rounded-[1.35rem] border shadow-[0_16px_32px_rgba(15,23,42,0.08)] backdrop-blur-sm",
                  column.laneClassName
                )}
              >
                <div className={cn("h-1.5 w-full bg-gradient-to-r", column.accentClassName)} />

                <div
                  className={cn(
                    "flex items-center justify-between border-b px-4 py-4 backdrop-blur-sm",
                    column.headerClassName
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn("h-2.5 w-2.5 rounded-full shadow-sm", column.dotClassName)}
                    />
                    <div>
                      <span className="block text-[1.03rem] font-semibold text-foreground">
                        {column.label}
                      </span>
                      <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        {column.subtitle}
                      </span>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "flex h-8 min-w-8 items-center justify-center rounded-full border px-2 text-sm font-semibold shadow-sm",
                      column.countClassName
                    )}
                  >
                    {tasksInColumn.length}
                  </span>
                </div>

                <div className="flex min-h-0 flex-1 flex-col px-3 py-3">
                  {tasksInColumn.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-[1rem] border border-dashed border-border bg-background/70 px-6 text-center dark:bg-background/35">
                      <div className="space-y-2">
                        <p className="text-lg font-semibold text-foreground">No tasks</p>
                        <p className="text-sm text-muted-foreground">
                          This lane is clear right now.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
                      {tasksInColumn.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          isActive={selectedTaskId === task.id}
                          onOpen={onOpenTask}
                          onPriorityChange={onTaskPriorityChange}
                        />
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
      <TaskBoardFilterBar
        availableAssignees={availableAssignees}
        availableTaskGroups={availableTaskGroups}
        availableLabels={availableLabels}
        availableOrganizations={availableOrganizations}
        filters={filters}
        searchQuery={searchQuery}
        onClearAll={onClearFilters}
        onFilterChange={onFilterChange}
        onSearchQueryChange={onSearchQueryChange}
        endSlot={
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              onClick={onOpenCompletedHistory}
              disabled={completedTaskCount === 0}
              className="h-11 rounded-xl border-border bg-card px-4 text-sm font-semibold text-foreground shadow-sm hover:bg-muted dark:shadow-[0_12px_24px_rgba(2,6,23,0.32)]"
            >
              <Clock3 className="h-4 w-4" />
              View all completed
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                {completedTaskCount}
              </span>
            </Button>

            <div className="inline-flex rounded-xl border border-border bg-card p-0.5 shadow-sm">
              <button
                type="button"
                onClick={() => onTaskViewChange("board")}
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-[0.65rem] transition-colors",
                  taskView === "board"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
                aria-label="Board view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onTaskViewChange("list")}
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-[0.65rem] transition-colors",
                  taskView === "list"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        }
      />

      <p className="text-xl font-medium text-foreground">{filteredTasks.length} tasks</p>

      {renderTaskCanvas()}
    </section>
  );
}

function QuestionnairesPanel({
  availableAssignees,
  availableQuestionnaireGroups,
  availableOrganizations,
  questionnaires,
  filters,
  page,
  searchQuery,
  totalQuestionnaireCount,
  onSearchQueryChange,
  onClearFilters,
  onFilterChange,
  onOpenQuestionnaire,
  onPageChange,
}: {
  availableAssignees: string[];
  availableQuestionnaireGroups: GroupRecord[];
  availableOrganizations: string[];
  questionnaires: QuestionnaireRecord[];
  filters: QuestionnaireBoardFilters;
  page: number;
  searchQuery: string;
  totalQuestionnaireCount: number;
  onSearchQueryChange: (value: string) => void;
  onClearFilters: () => void;
  onFilterChange: <Key extends keyof QuestionnaireBoardFilters>(
    key: Key,
    value: QuestionnaireBoardFilters[Key]
  ) => void;
  onOpenQuestionnaire: (id: string) => void;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(totalQuestionnaireCount / questionnairePageSize));
  const pageStart = totalQuestionnaireCount === 0 ? 0 : page * questionnairePageSize + 1;
  const pageEnd = Math.min((page + 1) * questionnairePageSize, totalQuestionnaireCount);

  return (
    <section className="space-y-5">
      <QuestionnaireBoardFilterBar
        availableAssignees={availableAssignees}
        availableQuestionnaireGroups={availableQuestionnaireGroups}
        availableOrganizations={availableOrganizations}
        filters={filters}
        searchQuery={searchQuery}
        onClearAll={onClearFilters}
        onFilterChange={onFilterChange}
        onSearchQueryChange={onSearchQueryChange}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xl font-medium text-foreground">
          {totalQuestionnaireCount} questionnaires
        </p>
        <p className="text-sm text-muted-foreground">
          {totalQuestionnaireCount === 0
            ? "Showing 0 of 0 questionnaires"
            : `Showing ${pageStart}-${pageEnd} of ${totalQuestionnaireCount} questionnaires`}
        </p>
      </div>

      {totalQuestionnaireCount === 0 ? (
        <div className="flex min-h-[20rem] items-center justify-center rounded-[1.2rem] border border-border bg-card px-6 shadow-sm">
          <div className="max-w-xl space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <ClipboardList className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-semibold text-foreground">No questionnaires</h2>
            <p className="text-base text-muted-foreground">
              No questionnaires match the current search and filter selections.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-4">
            {questionnaires.map((questionnaire) => (
              <QuestionnaireCard
                key={questionnaire.id}
                questionnaire={questionnaire}
                onOpen={onOpenQuestionnaire}
              />
            ))}
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Page {page + 1} of {totalPages} · {questionnairePageSize} per page
            </p>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onPageChange(Math.max(page - 1, 0))}
                disabled={page === 0}
                className="h-9 rounded-full px-4"
              >
                <ArrowLeft className="h-4 w-4" />
                Prev
              </Button>
              <span className="min-w-[5rem] text-center text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {page + 1} / {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={() => onPageChange(Math.min(page + 1, totalPages - 1))}
                disabled={page >= totalPages - 1}
                className="h-9 rounded-full px-4"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default function TasksPage() {
  const { relationships, selectedCompanyId } = useCompany();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [taskRecords, setTaskRecords] = useState<WorkTask[]>(() => workTasks);
  const [workspaceMembers, setWorkspaceMembers] = useState<MemberRecord[]>(seededMembers);
  const [workspaceGroups, setWorkspaceGroups] = useState<GroupRecord[]>(seededGroups);
  const [completedHistoryOpen, setCompletedHistoryOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [taskFilters, setTaskFilters] = useState<TaskBoardFilters>(defaultTaskBoardFilters);
  const [taskView, setTaskView] = useState<TaskView>("board");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [questionnaireSearchQuery, setQuestionnaireSearchQuery] = useState("");
  const [questionnaireFilters, setQuestionnaireFilters] = useState<QuestionnaireBoardFilters>(
    defaultQuestionnaireBoardFilters
  );
  const [questionnairePage, setQuestionnairePage] = useState(0);
  const selectedQuestionnaireId = searchParams.get("questionnaire");

  const activeTab = useMemo(() => getWorkTabFromSlug(searchParams.get("tab")), [searchParams]);
  const archiveReferenceTimestamp = useMemo(() => Date.now(), []);
  const availableMemberAssignees = useMemo(() => {
    const nextAssignees = buildTaskAssigneesFromMembers(workspaceMembers);
    return nextAssignees.length ? nextAssignees : [defaultTaskAssignee];
  }, [workspaceMembers]);

  useEffect(() => {
    let isActive = true;

    void fetchWithAuthClient<CurrentUser>({
      path: "/api/user/me",
      method: "GET",
    }).then((result) => {
      if (!isActive || !result.ok) {
        return;
      }

      setCurrentUser(result.data);
    });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    const persistedPriorities = loadPersistedTaskPriorities();
    const persistedTaskDetails = loadPersistedTaskDetails();
    const storedMembers = parseStoredMembers() ?? seededMembers;
    const storedGroups = readStoredGroups() ?? seededGroups;
    const storedMemberAssignees = buildTaskAssigneesFromMembers(storedMembers);
    const hydratedTasks = applyPersistedTaskDetails(
      applyPersistedTaskPriorities(workTasks, persistedPriorities),
      persistedTaskDetails,
      storedMemberAssignees.length ? storedMemberAssignees : [defaultTaskAssignee]
    );

    setWorkspaceMembers(storedMembers);
    setWorkspaceGroups(storedGroups);
    setTaskRecords(
      hydratedTasks.map((task) => ({
        ...task,
        group: getGroupDisplayName(task.groupId, storedGroups),
      }))
    );
  }, []);

  useEffect(() => {
    const syncWorkspaceMembers = () => {
      setWorkspaceMembers(parseStoredMembers() ?? seededMembers);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncWorkspaceMembers();
      }
    };

    window.addEventListener("focus", syncWorkspaceMembers);
    window.addEventListener("storage", syncWorkspaceMembers);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", syncWorkspaceMembers);
      window.removeEventListener("storage", syncWorkspaceMembers);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    persistAnalyticsTaskRecords(taskRecords);
  }, [taskRecords]);

  const visibleTasks = useMemo(
    () => filterByCompany(taskRecords, selectedCompanyId),
    [selectedCompanyId, taskRecords]
  );
  const myOverviewTasks = useMemo(
    () =>
      visibleTasks.filter(
        (task) =>
          isTaskAssignedToCurrentUser(task, currentUser) &&
          (task.status === "todo" || task.status === "in-progress")
      ),
    [currentUser, visibleTasks]
  );

  const availableOrganizations = useMemo(
    () => getOrganizationOptions(relationships),
    [relationships]
  );
  const availableTaskGroups = useMemo(
    () => [...workspaceGroups].sort((left, right) => left.name.localeCompare(right.name)),
    [workspaceGroups]
  );
  const availableTaskAssignees = useMemo(
    () =>
      Array.from(
        new Set([
          ...availableMemberAssignees.map((assignee) => assignee.name),
          ...visibleTasks.map((task) => task.assigneeName),
        ])
      ).sort((left, right) => left.localeCompare(right)),
    [availableMemberAssignees, visibleTasks]
  );
  const availableTaskLabels = useMemo(
    () =>
      Array.from(
        new Set(
          taskRecords.flatMap((task) =>
            task.labels.map((label) => normalizeTaskLabel(label)).filter(Boolean)
          )
        )
      ).sort((left, right) => left.localeCompare(right)),
    [taskRecords]
  );

  const matchedTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return visibleTasks.filter((task) => {
      const assignedToCurrentUser = isTaskAssignedToCurrentUser(task, currentUser);
      const matchesOwner =
        taskFilters.owner === "all"
          ? true
          : taskFilters.owner === "mine"
            ? assignedToCurrentUser
            : !assignedToCurrentUser;
      const matchesOrganization =
        taskFilters.organizationId === "DEFAULT"
          ? true
          : task.companyId === taskFilters.organizationId;
      const matchesTaskGroup =
        taskFilters.groupId === "ALL" ? true : task.groupId === taskFilters.groupId;
      const matchesAssignee =
        taskFilters.assigneeName === "ALL" ? true : task.assigneeName === taskFilters.assigneeName;
      const matchesLabel =
        taskFilters.label === "ALL" ? true : task.labels.includes(taskFilters.label);
      const matchesStatus =
        taskFilters.status === "ALL" ? true : task.status === taskFilters.status;
      const matchesPriority =
        taskFilters.priority === "ALL" ? true : task.priority === taskFilters.priority;
      const matchesDue = matchesTaskDueFilter(task, taskFilters.due);
      const matchesQuery =
        normalizedQuery.length === 0 ||
        task.title.toLowerCase().includes(normalizedQuery) ||
        task.detail.toLowerCase().includes(normalizedQuery) ||
        task.assigneeName.toLowerCase().includes(normalizedQuery) ||
        task.group.toLowerCase().includes(normalizedQuery) ||
        task.labels.some((label) => label.toLowerCase().includes(normalizedQuery)) ||
        task.priority.toLowerCase().includes(normalizedQuery) ||
        getTaskStatusLabel(task.status).toLowerCase().includes(normalizedQuery) ||
        task.dueLabel.toLowerCase().includes(normalizedQuery);

      return (
        matchesOwner &&
        matchesTaskGroup &&
        matchesOrganization &&
        matchesAssignee &&
        matchesLabel &&
        matchesStatus &&
        matchesPriority &&
        matchesDue &&
        matchesQuery
      );
    });
  }, [currentUser, searchQuery, taskFilters, visibleTasks]);

  const completedTasks = useMemo(
    () => sortCompletedTasksByNewest(matchedTasks.filter((task) => task.status === "done")),
    [matchedTasks]
  );

  const recentCompletedTasks = useMemo(
    () =>
      completedTasks.filter((task) => !isArchivedCompletedTask(task, archiveReferenceTimestamp)),
    [archiveReferenceTimestamp, completedTasks]
  );

  const archivedCompletedTasks = useMemo(
    () => completedTasks.filter((task) => isArchivedCompletedTask(task, archiveReferenceTimestamp)),
    [archiveReferenceTimestamp, completedTasks]
  );

  const filteredTasks = useMemo(
    () =>
      matchedTasks.filter(
        (task) =>
          task.status !== "done" || !isArchivedCompletedTask(task, archiveReferenceTimestamp)
      ),
    [archiveReferenceTimestamp, matchedTasks]
  );

  const questionnaireRecords = useMemo(
    () =>
      buildLinkedQuestionnaires(
        taskRecords.filter(
          (task) =>
            task.status !== "done" || !isArchivedCompletedTask(task, archiveReferenceTimestamp)
        )
      ),
    [archiveReferenceTimestamp, taskRecords]
  );

  const visibleQuestionnaires = useMemo(
    () => filterByCompany(questionnaireRecords, selectedCompanyId),
    [questionnaireRecords, selectedCompanyId]
  );
  const availableQuestionnaireAssignees = useMemo(
    () =>
      Array.from(
        new Set(
          visibleQuestionnaires.map((questionnaire) => questionnaire.assigneeName).filter(Boolean)
        )
      ).sort((left, right) => left.localeCompare(right)),
    [visibleQuestionnaires]
  );

  const filteredQuestionnaires = useMemo(() => {
    const normalizedQuery = questionnaireSearchQuery.trim().toLowerCase();

    return visibleQuestionnaires.filter((questionnaire) => {
      const assignedToCurrentUser = isTaskAssignedToCurrentUser(questionnaire, currentUser);
      const matchesOwner =
        questionnaireFilters.owner === "all"
          ? true
          : questionnaireFilters.owner === "mine"
            ? assignedToCurrentUser
            : !assignedToCurrentUser;
      const matchesGroup =
        questionnaireFilters.groupId === "ALL"
          ? true
          : questionnaire.groupId === questionnaireFilters.groupId;
      const matchesOrganization =
        questionnaireFilters.organizationId === "DEFAULT"
          ? true
          : questionnaire.companyId === questionnaireFilters.organizationId;
      const matchesAssignee =
        questionnaireFilters.assigneeName === "ALL"
          ? true
          : questionnaire.assigneeName === questionnaireFilters.assigneeName;
      const matchesStatus =
        questionnaireFilters.status === "ALL"
          ? true
          : questionnaire.status === questionnaireFilters.status;
      const matchesPriority =
        questionnaireFilters.priority === "ALL"
          ? true
          : questionnaire.priority === questionnaireFilters.priority;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        questionnaire.title.toLowerCase().includes(normalizedQuery) ||
        questionnaire.referenceTitle.toLowerCase().includes(normalizedQuery) ||
        questionnaire.vendorName.toLowerCase().includes(normalizedQuery) ||
        questionnaire.summary.toLowerCase().includes(normalizedQuery) ||
        questionnaire.assigneeName.toLowerCase().includes(normalizedQuery) ||
        questionnaire.group.toLowerCase().includes(normalizedQuery) ||
        questionnaire.priority.toLowerCase().includes(normalizedQuery) ||
        getQuestionnaireStatusLabel(questionnaire.status).toLowerCase().includes(normalizedQuery);

      return (
        matchesOwner &&
        matchesGroup &&
        matchesOrganization &&
        matchesAssignee &&
        matchesStatus &&
        matchesPriority &&
        matchesQuery
      );
    });
  }, [currentUser, questionnaireFilters, questionnaireSearchQuery, visibleQuestionnaires]);
  const paginatedQuestionnaires = useMemo(
    () =>
      filteredQuestionnaires.slice(
        questionnairePage * questionnairePageSize,
        questionnairePage * questionnairePageSize + questionnairePageSize
      ),
    [filteredQuestionnaires, questionnairePage]
  );

  useEffect(() => {
    setQuestionnairePage(0);
  }, [questionnaireFilters, questionnaireSearchQuery]);

  useEffect(() => {
    const totalPages = Math.max(
      1,
      Math.ceil(filteredQuestionnaires.length / questionnairePageSize)
    );

    setQuestionnairePage((currentPage) => Math.min(currentPage, totalPages - 1));
  }, [filteredQuestionnaires.length]);

  const selectedTask = useMemo(() => {
    if (!selectedTaskId) {
      return null;
    }

    return taskRecords.find((task) => task.id === selectedTaskId) ?? null;
  }, [selectedTaskId, taskRecords]);

  const selectedQuestionnaire = useMemo(() => {
    if (!selectedQuestionnaireId) {
      return null;
    }

    return (
      visibleQuestionnaires.find((questionnaire) => questionnaire.id === selectedQuestionnaireId) ??
      questionnaireRecords.find((questionnaire) => questionnaire.id === selectedQuestionnaireId) ??
      null
    );
  }, [questionnaireRecords, selectedQuestionnaireId, visibleQuestionnaires]);
  const isQuestionnaireFullscreen = activeTab === "Questionnaires" && !!selectedQuestionnaire;

  const handleOverviewTaskOpen = (taskId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", workTabSlugs.Tasks);

    setCompletedHistoryOpen(false);
    setSelectedTaskId(taskId);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleOverviewViewAll = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", workTabSlugs.Tasks);

    setCompletedHistoryOpen(false);
    setSelectedTaskId(null);
    setSearchQuery("");
    setTaskFilters({
      ...defaultTaskBoardFilters,
      owner: "mine",
    });
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const renderActiveTab = () => {
    if (activeTab === "Overview") {
      return (
        <OverviewPanel
          currentUser={currentUser}
          tasks={myOverviewTasks}
          onOpenTask={handleOverviewTaskOpen}
          onViewAll={handleOverviewViewAll}
        />
      );
    }

    if (activeTab === "Tasks") {
      return (
        <TasksPanel
          availableAssignees={availableTaskAssignees}
          availableTaskGroups={availableTaskGroups}
          availableLabels={availableTaskLabels}
          availableOrganizations={availableOrganizations}
          filteredTasks={filteredTasks}
          completedTaskCount={completedTasks.length}
          filters={taskFilters}
          selectedTaskId={selectedTaskId}
          searchQuery={searchQuery}
          taskView={taskView}
          onClearFilters={() => {
            setSearchQuery("");
            setTaskFilters(defaultTaskBoardFilters);
          }}
          onFilterChange={(key, value) =>
            setTaskFilters((currentFilters) => ({
              ...currentFilters,
              [key]: value,
            }))
          }
          onOpenCompletedHistory={() => setCompletedHistoryOpen(true)}
          onOpenTask={setSelectedTaskId}
          onSearchQueryChange={setSearchQuery}
          onTaskViewChange={setTaskView}
          onTaskPriorityChange={handleTaskPriorityChange}
        />
      );
    }

    if (activeTab === "Questionnaires") {
      if (selectedQuestionnaire) {
        return (
          <QuestionnaireDetail
            key={selectedQuestionnaire.id}
            questionnaire={selectedQuestionnaire}
            onBack={handleQuestionnaireBack}
            fullscreen
          />
        );
      }

      return (
        <QuestionnairesPanel
          availableAssignees={availableQuestionnaireAssignees}
          availableQuestionnaireGroups={availableTaskGroups}
          availableOrganizations={availableOrganizations}
          questionnaires={paginatedQuestionnaires}
          filters={questionnaireFilters}
          page={questionnairePage}
          searchQuery={questionnaireSearchQuery}
          totalQuestionnaireCount={filteredQuestionnaires.length}
          onClearFilters={() => {
            setQuestionnaireSearchQuery("");
            setQuestionnaireFilters(defaultQuestionnaireBoardFilters);
          }}
          onFilterChange={(key, value) =>
            setQuestionnaireFilters((currentFilters) => ({
              ...currentFilters,
              [key]: value,
            }))
          }
          onPageChange={setQuestionnairePage}
          onSearchQueryChange={setQuestionnaireSearchQuery}
          onOpenQuestionnaire={handleQuestionnaireOpen}
        />
      );
    }

    if (activeTab === "Audit") {
      return (
        <PlaceholderPanel
          title="Audit"
          description="Audit activity and traceability will appear here."
          icon={FileText}
        />
      );
    }

    if (activeTab === "Chat") {
      return <ChatPanel />;
    }

    if (activeTab === "Files") {
      return <FilesPanel />;
    }

    return null;
  };

  const handleTabChange = (tab: WorkTab) => {
    const params = new URLSearchParams(searchParams.toString());

    if (tab !== "Tasks") {
      setSelectedTaskId(null);
      setCompletedHistoryOpen(false);
    }

    if (tab === "Overview") {
      params.delete("tab");
    } else {
      params.set("tab", workTabSlugs[tab]);
    }

    if (tab !== "Questionnaires") {
      params.delete("questionnaire");
    }

    const nextQuery = params.toString();
    const nextUrl = nextQuery ? `${pathname}?${nextQuery}` : pathname;
    router.push(nextUrl, { scroll: false });
  };

  const handleQuestionnaireOpen = (questionnaireId: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", workTabSlugs.Questionnaires);
    params.set("questionnaire", questionnaireId);

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleTaskQuestionnaireOpen = (task: WorkTask) => {
    const questionnairePool =
      visibleQuestionnaires.length > 0 ? visibleQuestionnaires : questionnaireRecords;
    const matchingQuestionnaire =
      questionnairePool.find(
        (questionnaire) => questionnaire.id === getLinkedQuestionnaireId(task.id)
      ) ??
      questionnaireRecords.find(
        (questionnaire) => questionnaire.id === getLinkedQuestionnaireId(task.id)
      ) ??
      null;

    if (!matchingQuestionnaire) {
      return;
    }

    setSelectedTaskId(null);
    handleQuestionnaireOpen(matchingQuestionnaire.id);
  };

  const handleCompletedTaskOpen = (taskId: string) => {
    setCompletedHistoryOpen(false);
    setSelectedTaskId(taskId);
  };

  const handleTaskPriorityChange = (taskId: string, priority: TaskPriority) => {
    setTaskRecords((currentTasks) => {
      const nextTasks = currentTasks.map((task) =>
        task.id === taskId ? { ...task, priority } : task
      );

      persistTaskPriorities(nextTasks);
      return nextTasks;
    });
  };

  const handleTaskAssigneeChange = (taskId: string, assigneeName: string) => {
    const nextAssignee = availableMemberAssignees.find(
      (assignee) => assignee.name === assigneeName
    );

    if (!nextAssignee) {
      return;
    }

    setTaskRecords((currentTasks) => {
      const nextTasks = currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              assigneeInitials: nextAssignee.initials,
              assigneeName: nextAssignee.name,
            }
          : task
      );

      persistTaskDetails(nextTasks);
      return nextTasks;
    });
  };

  const handleTaskGroupChange = (taskId: string, groupId: string) => {
    setTaskRecords((currentTasks) => {
      const nextTasks = currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              groupId,
              group: getGroupDisplayName(groupId, workspaceGroups),
            }
          : task
      );

      persistTaskDetails(nextTasks);
      return nextTasks;
    });
  };

  const handleTaskLabelsChange = (taskId: string, labels: string[]) => {
    setTaskRecords((currentTasks) => {
      const nextTasks = currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              labels,
            }
          : task
      );

      persistTaskDetails(nextTasks);
      return nextTasks;
    });
  };

  const handleQuestionnaireBack = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", workTabSlugs.Questionnaires);
    params.delete("questionnaire");

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div
      className={cn(
        "px-4 pb-10 pt-4 sm:px-6",
        isQuestionnaireFullscreen ? "lg:px-8 xl:px-10" : "lg:px-10"
      )}
    >
      <div
        className={cn(
          "mx-auto flex flex-col",
          isQuestionnaireFullscreen ? "max-w-[112rem] gap-0" : "max-w-7xl gap-10"
        )}
      >
        {!isQuestionnaireFullscreen ? (
          <section className="flex flex-col gap-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200 text-slate-900">
                <BriefcaseBusiness className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  Work
                </h1>
                <p className="max-w-2xl text-base text-muted-foreground">
                  Collaborative workspaces for managing and completing assigned work.
                </p>
              </div>
            </div>

            <nav className="border-b border-border">
              <ul className="flex flex-wrap gap-7 text-sm text-muted-foreground">
                {workTabs.map((tab) => (
                  <li key={tab}>
                    <button
                      type="button"
                      onClick={() => handleTabChange(tab)}
                      className={cn(
                        "flex items-center gap-2 border-b-2 px-0 pb-4 pt-1 text-base transition-colors",
                        tab === activeTab
                          ? "border-foreground font-medium text-foreground"
                          : "border-transparent hover:text-foreground"
                      )}
                    >
                      {(() => {
                        const Icon = getWorkTabIcon(tab);
                        return <Icon className="h-4 w-4" />;
                      })()}
                      {tab}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </section>
        ) : null}

        {renderActiveTab()}
      </div>

      <TaskDetailsSheet
        task={selectedTask}
        availableAssignees={availableMemberAssignees}
        availableTaskGroups={availableTaskGroups}
        availableLabels={availableTaskLabels}
        open={activeTab === "Tasks" && !!selectedTask}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedTaskId(null);
          }
        }}
        onAssigneeChange={handleTaskAssigneeChange}
        onGroupChange={handleTaskGroupChange}
        onLabelsChange={handleTaskLabelsChange}
        onOpenQuestionnaire={handleTaskQuestionnaireOpen}
        onPriorityChange={handleTaskPriorityChange}
      />

      <CompletedTasksSheet
        open={activeTab === "Tasks" && completedHistoryOpen}
        onOpenChange={setCompletedHistoryOpen}
        recentCompletedTasks={recentCompletedTasks}
        archivedCompletedTasks={archivedCompletedTasks}
        onOpenTask={handleCompletedTaskOpen}
      />
    </div>
  );
}
