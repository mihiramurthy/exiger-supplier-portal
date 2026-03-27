"use client";

import { type ComponentType, useMemo, useState } from "react";
import FilesPanel from "@/components/work/FilesPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompany } from "@/components/context/CompanyContext";
import { getOrganizationDisplayName, getOrganizationOptions } from "@/lib/organizations";
import { cn } from "@/lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AtSign,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileText,
  FolderOpen,
  GitBranch,
  LayoutGrid,
  List,
  MessageSquare,
  Search,
  Send,
} from "lucide-react";

type WorkTab = "Overview" | "Tasks" | "Questionnaires" | "Audit" | "Chat" | "Files";
type TaskScope = "mine" | "group";
type TaskView = "board" | "list";
type TaskStatus = "todo" | "in-progress" | "done" | "blocked";

type WorkItem = {
  id: string;
  companyId?: string;
};

type WorkTask = WorkItem & {
  title: string;
  detail: string;
  priority: "Low" | "Medium" | "High";
  assigneeInitials: string;
  assigneeName: string;
  dueLabel: string;
  status: TaskStatus;
  group: string;
  owner: "mine" | "group";
};

type QuestionnaireRecord = WorkItem & {
  title: string;
  vendorName: string;
  summary: string;
  listDescription: string;
  assigneeInitials: string;
  assigneeName: string;
  dueLabel: string;
  status: TaskStatus;
  group: string;
  owner: "mine" | "group";
  visibleQuestions: number;
  sectionCount: number;
  stageLabel: string;
  versionLabel: string;
  referenceTitle: string;
  description: string;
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

const taskBoardGroup = "Platform Admins";
const taskDueLabels = ["3/27/2026", "Today 2:15", "Fri 10:22", "3/29/2026", "Mon 9:00"];
const taskAssignees = [
  { initials: "AB", name: "Andrew Brooks" },
  { initials: "MB", name: "Mike Bostedt" },
  { initials: "MT", name: "Michael Thomas" },
  { initials: "CD", name: "Crystal Davidson" },
  { initials: "ES", name: "Evan Smiley" },
  { initials: "BG", name: "Brendan Galla" },
];
const fillerTaskTitles = {
  todo: ["Vendor Intake", "Document Review", "Communication", "Policy Review"],
  "in-progress": ["Approval", "Data Entry", "Follow Up", "Escalation Review"],
  done: ["Comms Review", "Approval", "Data Entry", "Manager Notice"],
  blocked: ["Blocked Review"],
} satisfies Record<TaskStatus, string[]>;
const fillerTaskDetails = [
  "Platform Admins",
  "Task Force",
  "E2E Comms Test",
  "File Management Demo",
  "Node refs test",
];
const questionnaireIntro =
  "The Third Party Risk Management Inherent Risk Questionnaire (IRQ) is a mechanism aimed to identify and evaluate the risks associated with AWS leveraging a supplier for the procurement of goods, services and software. The IRQ focuses on the unique aspects of the AWS-supplier relationship, including access to sensitive data, internal and external impact of supplier failure, supplier replaceability, and ongoing monitoring expectations.";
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

function createTask(
  id: string,
  status: TaskStatus,
  title: string,
  detail: string,
  assignee: { initials: string; name: string },
  dueLabel: string,
  owner: "mine" | "group" = "group"
): WorkTask {
  return {
    id,
    companyId: "test-client-1",
    title,
    detail,
    priority: "Medium",
    assigneeInitials: assignee.initials,
    assigneeName: assignee.name,
    dueLabel,
    status,
    group: taskBoardGroup,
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

function createQuestionnaire(
  id: string,
  status: TaskStatus,
  title: string,
  vendorName: string,
  assignee: { initials: string; name: string },
  dueLabel: string,
  owner: "mine" | "group" = "group",
  companyId = "test-client-1",
  visibleQuestions = 14,
  options?: Partial<
    Pick<
      QuestionnaireRecord,
      | "description"
      | "listDescription"
      | "referenceTitle"
      | "sectionCount"
      | "stageLabel"
      | "versionLabel"
    >
  >
): QuestionnaireRecord {
  return {
    id,
    companyId,
    title,
    vendorName,
    summary: `Assess inherent third-party risk exposure for ${vendorName}.`,
    listDescription: options?.listDescription ?? questionnaireIntro,
    assigneeInitials: assignee.initials,
    assigneeName: assignee.name,
    dueLabel,
    status,
    group: taskBoardGroup,
    owner,
    visibleQuestions,
    sectionCount: options?.sectionCount ?? 1,
    stageLabel: options?.stageLabel ?? "DRAFT",
    versionLabel: options?.versionLabel ?? "v1",
    referenceTitle: options?.referenceTitle ?? `${title} v5_Imported_2024-01-26T16:38:15.943`,
    description: options?.description ?? questionnaireIntro,
  };
}

const workTasks: WorkTask[] = [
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
];

const workQuestionnaires: QuestionnaireRecord[] = [
  createQuestionnaire(
    "irq-zhao",
    "todo",
    "Inherent Risk Questionnaire (IRQ)",
    "Zhao Manufacturing Ltd",
    { initials: "BG", name: "Brendan Galla" },
    "3/31/2026",
    "mine"
  ),
  createQuestionnaire(
    "sddq-novus",
    "todo",
    "Supplier Due Diligence Questionnaire",
    "Novus Cloud Systems",
    { initials: "AB", name: "Andrew Brooks" },
    "4/02/2026",
    "group",
    "test-client-1",
    4,
    {
      listDescription: "Initial due diligence review for supplier onboarding and risk intake.",
    }
  ),
  createQuestionnaire(
    "privacy-hilton",
    "in-progress",
    "Privacy Impact Questionnaire",
    "Hilton Supply Services",
    { initials: "ES", name: "Evan Smiley" },
    "Today 4:00",
    "mine",
    "Hilton",
    11,
    {
      listDescription:
        "Privacy review to confirm the categories of personal and regulated data the vendor may access.",
    }
  ),
  createQuestionnaire(
    "security-adidas",
    "in-progress",
    "Security Controls Questionnaire",
    "Adidas Logistics Group",
    { initials: "CD", name: "Crystal Davidson" },
    "4/04/2026",
    "group",
    "Adidas",
    16,
    {
      listDescription:
        "Security controls validation for hosted integrations and operational access.",
    }
  ),
  createQuestionnaire(
    "resilience-dcsa",
    "done",
    "Operational Resilience Questionnaire",
    "DCSA Facilities Network",
    { initials: "MT", name: "Michael Thomas" },
    "3/27/2026",
    "group",
    "DCSA",
    9,
    {
      listDescription:
        "Resilience review covering continuity planning and critical dependency management.",
    }
  ),
  createQuestionnaire(
    "ethics-amazon",
    "done",
    "Ethics & Compliance Questionnaire",
    "Amazon Devices",
    { initials: "MB", name: "Mike Bostedt" },
    "3/29/2026",
    "mine",
    "test-client-1",
    7,
    {
      listDescription: "Ethics and compliance attestation for supplier code-of-conduct alignment.",
      sectionCount: 2,
    }
  ),
];

const taskColumns = [
  { label: "Title", icon: ArrowUpDown },
  { label: "Status", icon: ArrowUpDown },
  { label: "Priority", icon: ArrowUpDown },
  { label: "Due", icon: ArrowUp },
  { label: "Command Center", icon: ArrowUpDown },
];

const swimlaneColumns: Array<{
  status: TaskStatus;
  label: string;
  dotClassName: string;
}> = [
  { status: "todo", label: "To Do", dotClassName: "bg-slate-400" },
  { status: "in-progress", label: "In Progress", dotClassName: "bg-amber-400" },
  { status: "done", label: "Done", dotClassName: "bg-green-500" },
  { status: "blocked", label: "Blocked", dotClassName: "bg-red-500" },
];

function filterByCompany<T extends WorkItem>(items: T[], selectedCompanyId: string | "DEFAULT") {
  if (selectedCompanyId === "DEFAULT") {
    return items;
  }

  const filtered = items.filter((item) => item.companyId === selectedCompanyId);
  return filtered.length > 0 ? filtered : items;
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-[1.9rem] font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="inline-flex items-center gap-2 text-base font-medium text-foreground">
        <span>View All</span>
        <ArrowRight className="h-4 w-4" />
      </div>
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
    case "High":
      return "bg-red-100 text-red-700";
    case "Low":
      return "bg-emerald-100 text-emerald-700";
    default:
      return "bg-slate-200 text-slate-700";
  }
}

function TaskCard({ task, onOpen }: { task: WorkTask; onOpen: (task: WorkTask) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(task)}
      className="w-full rounded-xl border border-border bg-card p-3 text-left shadow-sm transition-all hover:border-ring/40 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[1.02rem] font-medium text-foreground">{task.title}</h3>
          <p className="mt-2 truncate text-sm font-semibold text-slate-600">{task.detail}</p>
        </div>
        <GitBranch className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
      </div>

      <div className="mt-3">
        <span
          className={cn(
            "inline-flex rounded-md px-3 py-1 text-xs font-medium",
            getPriorityClasses(task.priority)
          )}
        >
          {task.priority}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-200 text-[0.65rem] font-semibold text-slate-700">
            {task.assigneeInitials}
          </span>
          <span className="truncate">{task.assigneeName}</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5" />
          <span>{task.dueLabel}</span>
        </div>
      </div>
    </button>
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
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "in-progress":
      return "border-sky-200 bg-sky-50 text-sky-700";
    case "done":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    default:
      return "border-red-200 bg-red-50 text-red-700";
  }
}

function QuestionnaireCard({
  questionnaire,
  onOpen,
}: {
  questionnaire: QuestionnaireRecord;
  onOpen: (id: string) => void;
}) {
  const questionnaireMeta = `${questionnaire.stageLabel} · ${questionnaire.versionLabel} · ${questionnaire.sectionCount} ${
    questionnaire.sectionCount === 1 ? "section" : "sections"
  } · ${questionnaire.visibleQuestions} ${
    questionnaire.visibleQuestions === 1 ? "question" : "questions"
  }`;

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

          <p className="text-sm text-muted-foreground">{questionnaireMeta}</p>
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

function QuestionnaireSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-[1.05rem] font-semibold leading-7 text-foreground">{title}</h3>
        <span className="block text-xl leading-none text-foreground">*</span>
      </div>
      {children}
    </section>
  );
}

function QuestionnaireDetail({
  questionnaire,
  onBack,
}: {
  questionnaire: QuestionnaireRecord;
  onBack: () => void;
}) {
  const [serviceType, setServiceType] = useState("");
  const [awsDataSelections, setAwsDataSelections] = useState<string[]>([]);
  const [dataCenterSelections, setDataCenterSelections] = useState<string[]>([]);
  const [criticality, setCriticality] = useState("");

  const toggleSelection = (
    selectedValues: string[],
    nextValue: string,
    onChange: (values: string[]) => void
  ) => {
    if (selectedValues.includes(nextValue)) {
      onChange(selectedValues.filter((value) => value !== nextValue));
      return;
    }

    onChange([...selectedValues, nextValue]);
  };

  return (
    <section className="space-y-8">
      <div className="space-y-5 border-b border-border pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <h2 className="text-[2.15rem] font-semibold tracking-[-0.04em] text-foreground">
              {questionnaire.referenceTitle}
            </h2>
            <p className="max-w-[78rem] text-base leading-8 text-muted-foreground">
              {questionnaire.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex shrink-0 items-center gap-2 self-start text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to questionnaires
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4 text-sm font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          <span>Page 1 of 1</span>
          <span>{questionnaire.visibleQuestions} visible questions</span>
        </div>
        <div className="h-2 rounded-full bg-slate-200">
          <div className="h-2 w-full rounded-full bg-primary" />
        </div>
      </div>

      <div className="mx-auto max-w-[860px] overflow-hidden rounded-[2rem] border border-border bg-card shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
        <div className="border-b border-border bg-gradient-to-r from-slate-100 via-slate-50 to-white px-6 py-6">
          <h3 className="text-[2rem] font-semibold tracking-[-0.03em] text-foreground">IRQ</h3>
        </div>

        <div className="space-y-10 px-6 py-10">
          <QuestionnaireSection title="What will the vendor primarily provide?">
            <select
              value={serviceType}
              onChange={(event) => setServiceType(event.target.value)}
              className="h-12 w-full appearance-none rounded-xl border border-border bg-background px-4 text-base text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-2 focus:ring-ring/30"
            >
              <option value="">Select...</option>
              {questionnaireServiceOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </QuestionnaireSection>

          <QuestionnaireSection title="Will the vendor have access to any of the following types of AWS data?">
            <div className="space-y-3">
              {questionnaireAwsDataOptions.map((option) => (
                <label
                  key={option}
                  className="flex items-start gap-3 text-[1.02rem] text-foreground"
                >
                  <input
                    type="checkbox"
                    checked={awsDataSelections.includes(option)}
                    onChange={() =>
                      toggleSelection(awsDataSelections, option, setAwsDataSelections)
                    }
                    className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-ring/30"
                  />
                  <span className="leading-7">{option}</span>
                </label>
              ))}
            </div>
          </QuestionnaireSection>

          <QuestionnaireSection title="Will the vendor require access to a data center?">
            <div className="space-y-3">
              {questionnaireDataCenterOptions.map((option) => (
                <label
                  key={option}
                  className="flex items-start gap-3 text-[1.02rem] text-foreground"
                >
                  <input
                    type="checkbox"
                    checked={dataCenterSelections.includes(option)}
                    onChange={() =>
                      toggleSelection(dataCenterSelections, option, setDataCenterSelections)
                    }
                    className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-ring/30"
                  />
                  <span className="leading-7">{option}</span>
                </label>
              ))}
            </div>
          </QuestionnaireSection>

          <QuestionnaireSection title='Will the vendor support a "critical business function," which is defined as an activity that if disrupted would interrupt the delivery of an AWS service to a customer, or have a significant negative impact on AWS operations or reputation?'>
            <select
              value={criticality}
              onChange={(event) => setCriticality(event.target.value)}
              className="h-12 w-full appearance-none rounded-xl border border-border bg-background px-4 text-base text-foreground outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-2 focus:ring-ring/30"
            >
              <option value="">Select...</option>
              {questionnaireCriticalityOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </QuestionnaireSection>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border bg-background px-2 pt-4">
        <Button variant="outline" onClick={onBack} className="rounded-md px-5">
          Back
        </Button>
        <Button className="rounded-md px-6">Submit</Button>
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
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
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

function OverviewPanel() {
  return (
    <section className="space-y-5">
      <SectionHeader title="My Tasks" />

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
              <tr className="border-t border-border">
                <td
                  colSpan={taskColumns.length}
                  className="px-4 py-12 text-center text-sm text-muted-foreground"
                >
                  No tasks assigned to you.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function WorkFilterBar({
  availableGroups,
  selectedGroup,
  searchQuery,
  scope,
  searchPlaceholder = "Search tasks...",
  primaryScopeLabel = "My tasks",
  onSearchQueryChange,
  onSelectedGroupChange,
  onScopeChange,
  endSlot,
}: {
  availableGroups: string[];
  selectedGroup: string | "DEFAULT";
  searchQuery: string;
  scope: TaskScope;
  searchPlaceholder?: string;
  primaryScopeLabel?: string;
  onSearchQueryChange: (value: string) => void;
  onSelectedGroupChange: (value: string) => void;
  onScopeChange: (value: TaskScope) => void;
  endSlot?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
      <div className="relative xl:max-w-[36rem] xl:flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(event) => onSearchQueryChange(event.target.value)}
          placeholder={searchPlaceholder}
          className="h-12 rounded-xl border-border bg-card pl-11 text-lg shadow-none"
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 lg:flex-row lg:items-center lg:justify-end">
        <div className="inline-flex rounded-xl border border-border bg-card p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => onScopeChange("mine")}
            className={cn(
              "rounded-[0.65rem] px-4 py-2.5 text-base transition-colors",
              scope === "mine"
                ? "bg-slate-100 text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {primaryScopeLabel}
          </button>
          <button
            type="button"
            onClick={() => onScopeChange("group")}
            className={cn(
              "rounded-[0.65rem] px-4 py-2.5 text-base transition-colors",
              scope === "group"
                ? "bg-slate-100 text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            By Org Group
          </button>
        </div>

        <div className="relative min-w-[14rem]">
          <select
            value={selectedGroup}
            onChange={(event) => onSelectedGroupChange(event.target.value)}
            className="h-12 w-full appearance-none rounded-xl border border-border bg-card px-4 pr-11 text-base text-muted-foreground shadow-sm outline-none transition-[border-color,box-shadow] focus:border-ring focus:ring-2 focus:ring-ring/30"
          >
            <option value="DEFAULT">All Org Groups</option>
            {availableGroups.map((group) => (
              <option key={group} value={group}>
                {getOrganizationDisplayName(group)}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>

        {endSlot}
      </div>
    </div>
  );
}

function TasksPanel({
  availableGroups,
  filteredTasks,
  selectedGroup,
  searchQuery,
  taskScope,
  taskView,
  onSearchQueryChange,
  onSelectedGroupChange,
  onTaskScopeChange,
  onTaskViewChange,
  onOpenTask,
}: {
  availableGroups: string[];
  filteredTasks: WorkTask[];
  selectedGroup: string;
  searchQuery: string;
  taskScope: TaskScope;
  taskView: TaskView;
  onSearchQueryChange: (value: string) => void;
  onSelectedGroupChange: (value: string) => void;
  onTaskScopeChange: (value: TaskScope) => void;
  onTaskViewChange: (value: TaskView) => void;
  onOpenTask: (task: WorkTask) => void;
}) {
  const renderTaskCanvas = () => {
    if (taskView === "list") {
      return (
        <div className="overflow-hidden rounded-[1.2rem] border border-border bg-card shadow-sm">
          <div className="grid grid-cols-[minmax(0,2fr)_140px_190px_160px] border-b border-border bg-slate-100/80 px-5 py-4 text-sm font-medium text-slate-600">
            <span>Task</span>
            <span>Status</span>
            <span>Assignee</span>
            <span>Group</span>
          </div>
          {filteredTasks.length === 0 ? (
            <div className="px-5 py-16 text-center text-lg text-muted-foreground">No tasks</div>
          ) : (
            <div className="divide-y divide-border">
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="grid grid-cols-[minmax(0,2fr)_140px_190px_160px] items-center gap-4 px-5 py-4 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{task.title}</p>
                    <p className="truncate text-muted-foreground">{task.detail}</p>
                  </div>
                  <span className="capitalize text-muted-foreground">
                    {task.status.replace("-", " ")}
                  </span>
                  <span className="truncate text-muted-foreground">{task.assigneeName}</span>
                  <span className="truncate text-muted-foreground">{task.group}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="grid gap-4 xl:grid-cols-4 md:grid-cols-2">
        {swimlaneColumns.map((column) => {
          const tasksInColumn = filteredTasks.filter((task) => task.status === column.status);

          return (
            <div
              key={column.status}
              className="flex min-h-[41rem] max-h-[41rem] flex-col overflow-hidden rounded-[1.2rem] border border-border bg-slate-100/80 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-4">
                <div className="flex items-center gap-3">
                  <span className={cn("h-2.5 w-2.5 rounded-full", column.dotClassName)} />
                  <span className="text-[1.05rem] font-semibold text-foreground">
                    {column.label}
                  </span>
                </div>
                <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-slate-200 px-2 text-sm text-muted-foreground">
                  {tasksInColumn.length}
                </span>
              </div>

              <div className="flex flex-1 flex-col px-3 py-3">
                {tasksInColumn.length === 0 ? (
                  <div className="flex flex-1 items-center justify-center px-6 text-center text-xl text-foreground/90">
                    <span>No tasks</span>
                  </div>
                ) : (
                  <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                    {tasksInColumn.map((task) => (
                      <TaskCard key={task.id} task={task} onOpen={onOpenTask} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <section className="space-y-5">
      <WorkFilterBar
        availableGroups={availableGroups}
        selectedGroup={selectedGroup}
        searchQuery={searchQuery}
        scope={taskScope}
        onSearchQueryChange={onSearchQueryChange}
        onSelectedGroupChange={onSelectedGroupChange}
        onScopeChange={onTaskScopeChange}
        endSlot={
          <div className="inline-flex rounded-xl border border-border bg-card p-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => onTaskViewChange("board")}
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-[0.65rem] transition-colors",
                taskView === "board"
                  ? "bg-slate-100 text-foreground"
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
                  ? "bg-slate-100 text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        }
      />

      <p className="text-xl font-medium text-foreground">{filteredTasks.length} tasks</p>

      {renderTaskCanvas()}
    </section>
  );
}

function QuestionnairesPanel({
  availableGroups,
  questionnaires,
  selectedGroup,
  searchQuery,
  scope,
  onSearchQueryChange,
  onSelectedGroupChange,
  onScopeChange,
  onOpenQuestionnaire,
}: {
  availableGroups: string[];
  questionnaires: QuestionnaireRecord[];
  selectedGroup: string | "DEFAULT";
  searchQuery: string;
  scope: TaskScope;
  onSearchQueryChange: (value: string) => void;
  onSelectedGroupChange: (value: string) => void;
  onScopeChange: (value: TaskScope) => void;
  onOpenQuestionnaire: (id: string) => void;
}) {
  return (
    <section className="space-y-5">
      <WorkFilterBar
        availableGroups={availableGroups}
        selectedGroup={selectedGroup}
        searchQuery={searchQuery}
        scope={scope}
        searchPlaceholder="Search questionnaires..."
        primaryScopeLabel="My questionnaires"
        onSearchQueryChange={onSearchQueryChange}
        onSelectedGroupChange={onSelectedGroupChange}
        onScopeChange={onScopeChange}
      />

      {questionnaires.length === 0 ? (
        <div className="flex min-h-[20rem] items-center justify-center rounded-[1.2rem] border border-border bg-card px-6 shadow-sm">
          <div className="max-w-xl space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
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
          {questionnaires.map((questionnaire) => (
            <QuestionnaireCard
              key={questionnaire.id}
              questionnaire={questionnaire}
              onOpen={onOpenQuestionnaire}
            />
          ))}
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
  const [searchQuery, setSearchQuery] = useState("");
  const [taskScope, setTaskScope] = useState<TaskScope>("group");
  const [taskView, setTaskView] = useState<TaskView>("board");
  const [selectedGroup, setSelectedGroup] = useState<string | "DEFAULT">("DEFAULT");
  const [questionnaireSearchQuery, setQuestionnaireSearchQuery] = useState("");
  const [questionnaireScope, setQuestionnaireScope] = useState<TaskScope>("group");
  const [selectedQuestionnaireGroup, setSelectedQuestionnaireGroup] = useState<string | "DEFAULT">(
    "DEFAULT"
  );
  const selectedQuestionnaireId = searchParams.get("questionnaire");

  const activeTab = useMemo(() => getWorkTabFromSlug(searchParams.get("tab")), [searchParams]);

  const visibleTasks = useMemo(
    () => filterByCompany(workTasks, selectedCompanyId),
    [selectedCompanyId]
  );

  const availableGroups = useMemo(() => getOrganizationOptions(relationships), [relationships]);

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return visibleTasks.filter((task) => {
      const matchesScope = taskScope === "group" ? true : task.owner === "mine";
      const matchesGroup = selectedGroup === "DEFAULT" ? true : task.companyId === selectedGroup;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        task.title.toLowerCase().includes(normalizedQuery) ||
        task.detail.toLowerCase().includes(normalizedQuery) ||
        task.assigneeName.toLowerCase().includes(normalizedQuery) ||
        task.group.toLowerCase().includes(normalizedQuery);

      return matchesScope && matchesGroup && matchesQuery;
    });
  }, [searchQuery, selectedGroup, taskScope, visibleTasks]);

  const visibleQuestionnaires = useMemo(
    () => filterByCompany(workQuestionnaires, selectedCompanyId),
    [selectedCompanyId]
  );

  const filteredQuestionnaires = useMemo(() => {
    const normalizedQuery = questionnaireSearchQuery.trim().toLowerCase();

    return visibleQuestionnaires.filter((questionnaire) => {
      const matchesScope = questionnaireScope === "group" ? true : questionnaire.owner === "mine";
      const matchesGroup =
        selectedQuestionnaireGroup === "DEFAULT"
          ? true
          : questionnaire.companyId === selectedQuestionnaireGroup;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        questionnaire.title.toLowerCase().includes(normalizedQuery) ||
        questionnaire.vendorName.toLowerCase().includes(normalizedQuery) ||
        questionnaire.summary.toLowerCase().includes(normalizedQuery) ||
        questionnaire.assigneeName.toLowerCase().includes(normalizedQuery) ||
        questionnaire.group.toLowerCase().includes(normalizedQuery);

      return matchesScope && matchesGroup && matchesQuery;
    });
  }, [
    questionnaireScope,
    questionnaireSearchQuery,
    selectedQuestionnaireGroup,
    visibleQuestionnaires,
  ]);

  const selectedQuestionnaire = useMemo(() => {
    if (!selectedQuestionnaireId) {
      return null;
    }

    return (
      visibleQuestionnaires.find((questionnaire) => questionnaire.id === selectedQuestionnaireId) ??
      workQuestionnaires.find((questionnaire) => questionnaire.id === selectedQuestionnaireId) ??
      null
    );
  }, [selectedQuestionnaireId, visibleQuestionnaires]);

  const renderActiveTab = () => {
    if (activeTab === "Overview") {
      return <OverviewPanel />;
    }

    if (activeTab === "Tasks") {
      return (
        <TasksPanel
          availableGroups={availableGroups}
          filteredTasks={filteredTasks}
          selectedGroup={selectedGroup}
          searchQuery={searchQuery}
          taskScope={taskScope}
          taskView={taskView}
          onSearchQueryChange={setSearchQuery}
          onSelectedGroupChange={setSelectedGroup}
          onTaskScopeChange={setTaskScope}
          onTaskViewChange={setTaskView}
          onOpenTask={handleTaskOpen}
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
          />
        );
      }

      return (
        <QuestionnairesPanel
          availableGroups={availableGroups}
          questionnaires={filteredQuestionnaires}
          selectedGroup={selectedQuestionnaireGroup}
          searchQuery={questionnaireSearchQuery}
          scope={questionnaireScope}
          onSearchQueryChange={setQuestionnaireSearchQuery}
          onSelectedGroupChange={setSelectedQuestionnaireGroup}
          onScopeChange={setQuestionnaireScope}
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

  const handleTaskOpen = (task: WorkTask) => {
    const questionnairePool =
      visibleQuestionnaires.length > 0 ? visibleQuestionnaires : workQuestionnaires;
    const matchingQuestionnaire =
      questionnairePool.find((questionnaire) => questionnaire.status === task.status) ??
      questionnairePool[0];

    if (!matchingQuestionnaire) {
      return;
    }

    handleQuestionnaireOpen(matchingQuestionnaire.id);
  };

  const handleQuestionnaireBack = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", workTabSlugs.Questionnaires);
    params.delete("questionnaire");

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="px-4 pb-10 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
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

        {renderActiveTab()}
      </div>
    </div>
  );
}
