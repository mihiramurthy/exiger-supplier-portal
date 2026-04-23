import type { TaskStatus, TaskPriority } from "../tasks/TaskCard";

export type WorkItem = {
  id: string;
  taskId: string;
  companyId: string;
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

export type QuestionnaireRecord = WorkItem;

export type QuestionnaireBoardFilters = {
  owner: "all" | "mine" | "group";
  groupId: string | "ALL";
  organizationId: string | "DEFAULT";
  assigneeName: string | "ALL";
  status: TaskStatus | "ALL";
  priority: TaskPriority | "ALL";
};

export type QuestionnaireTemplate = {
  title: string;
  listDescription: string;
  visibleQuestions: number;
  sectionCount?: number;
  description?: string;
};

export type QuestionnaireFormState = {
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

export type QuestionnaireFieldKey = keyof QuestionnaireFormState;

export type QuestionnairePageDefinition = {
  id: string;
  title: string;
  description: string;
  questionCount: number;
  requiredFields: QuestionnaireFieldKey[];
};
