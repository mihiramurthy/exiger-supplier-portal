import type { TaskStatus, WorkTask } from "../tasks/TaskCard";
import type { QuestionnaireFormState, QuestionnaireFieldKey, QuestionnaireRecord } from "./questionnaire.types";

export function getQuestionnaireStatusLabel(status: TaskStatus) {
  switch (status) {
    case "pending":
      return "To-Do";
    case "in-progress":
      return "In progress";
    case "done":
      return "Done";
    default:
      return "Blocked";
  }
}

export function getQuestionnaireStatusClasses(status: TaskStatus) {
  switch (status) {
    case "pending":
      return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-200";
    case "in-progress":
      return "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-200";
    case "done":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200";
    default:
      return "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-200";
  }
}

export function getQuestionnaireFormErrors(formState: QuestionnaireFormState) {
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

export function formatQuestionnaireCompletedTimestamp(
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

export function getLinkedQuestionnaireId(taskId: string) {
  return `questionnaire-${taskId}`;
}

function getStableHash(value: string) {
  let hash = 0;

  for (const character of value) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }

  return hash;
}

export function getDefaultQuestionnairePriority(status: TaskStatus) {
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

export function createQuestionnaireFromTask(
  task: WorkTask,
  template: { title: string; listDescription: string; visibleQuestions: number; sectionCount?: number; description?: string },
  getOrganizationDisplayName: (id: string) => string
): QuestionnaireRecord {
  const companyId = task.companyId ?? "DEFAULT";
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

export function buildLinkedQuestionnaires(
  tasks: WorkTask[],
  templates: { title: string; listDescription: string; visibleQuestions: number; sectionCount?: number; description?: string }[],
  getOrganizationDisplayName: (id: string) => string
) {
  return tasks.map((task) => {
    const template =
      templates[getStableHash(task.id) % templates.length] ??
      templates[0];

    return createQuestionnaireFromTask(task, template, getOrganizationDisplayName);
  });
}
