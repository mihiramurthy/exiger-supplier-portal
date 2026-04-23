"use client";

import { useState, useMemo } from "react";
import { useLocation } from "react-router-dom";
import {
  QuestionnairesPanel,
  QuestionnaireDetail,
  buildLinkedQuestionnaires,
  questionnaireTemplates,
} from "./questionnaires";
import type { QuestionnaireRecord } from "./questionnaires/questionnaire.types";
import type { WorkTask, TaskStatus } from "./tasks/TaskCard";

// ---------------------------------------------------------------------------
// Seed data (matching TasksTab structure)
// ---------------------------------------------------------------------------
const seededGroups = [
  { id: "1", name: "Risk & Compliance", handle: "risk-compliance" },
  { id: "2", name: "Procurement", handle: "procurement" },
  { id: "3", name: "Legal", handle: "legal" },
  { id: "4", name: "Engineering", handle: "engineering" },
  { id: "5", name: "Operations", handle: "operations" },
];

const seededAssignees = [
  { initials: "BG", name: "Brendan Galla" },
  { initials: "AB", name: "Andrew Brooks" },
  { initials: "MB", name: "Mike Bostedt" },
  { initials: "ES", name: "Evan Smiley" },
  { initials: "CD", name: "Crystal Davidson" },
  { initials: "MT", name: "Michael Thomas" },
];

const orgDisplayNames: Record<string, string> = {
  "test-client-1": "Test Client",
  "credit-suisse-group": "Credit Suisse Group",
  "goldman-sachs": "Goldman Sachs",
  google: "Google",
  "j-p-morgan": "J.P. Morgan",
  kpmg: "KPMG",
  pfizer: "Pfizer",
  nbcu: "NBCUniversal",
  "virgin-trains": "Virgin Trains",
  "volkswagen-ag": "Volkswagen AG",
};

function getOrgDisplayName(id: string) {
  return orgDisplayNames[id] ?? id;
}

function getGroupDisplayName(groupId: string) {
  return seededGroups.find((g) => g.id === groupId)?.name ?? "Unassigned group";
}

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------
const orgIds = Object.keys(orgDisplayNames) as string[];

function getStableHash(value: string) {
  let hash = 0;
  for (const ch of value) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return hash;
}

function getTaskOrgId(taskId: string) {
  return orgIds[getStableHash(taskId) % orgIds.length] ?? orgIds[0];
}

function getDefaultGroupId(taskId: string) {
  return seededGroups[getStableHash(taskId) % seededGroups.length]?.id ?? "2";
}

function createLinkedTask(
  id: string,
  status: TaskStatus,
  title: string,
  assignee: { initials: string; name: string },
  companyId?: string
): WorkTask {
  const cid = companyId ?? getTaskOrgId(id);
  const gid = getDefaultGroupId(id);
  return {
    id,
    companyId: cid,
    title,
    detail: "Linked task for questionnaire",
    priority: "Medium",
    labels: [],
    groupId: gid,
    assigneeInitials: assignee.initials,
    assigneeName: assignee.name,
    dueLabel: "3/27/2026",
    status,
    group: getGroupDisplayName(gid),
    owner: (Math.random() > 0.5 ? "mine" : "group") as "mine" | "group",
  };
}

function makeBulkQuestionnaires(count: number): QuestionnaireRecord[] {
  const linkedTasks = Array.from({ length: count }, (_, i) => {
    const statuses: TaskStatus[] = ["pending", "in-progress", "done", "blocked"];
    const status = statuses[i % statuses.length];
    const assignee = seededAssignees[i % seededAssignees.length] ?? seededAssignees[0];
    return createLinkedTask(`qa-task-${i}`, status, `Third Party Evaluation ${i}`, assignee);
  });

  return buildLinkedQuestionnaires(linkedTasks, questionnaireTemplates, getOrgDisplayName);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function QuestionnairesTab() {
  const location = useLocation();
  const seedQuestionnaires = useMemo(() => makeBulkQuestionnaires(12), []);
  const [questionnaires] = useState<QuestionnaireRecord[]>(seedQuestionnaires);
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState<QuestionnaireRecord | null>(
    (location.state as { questionnaire?: QuestionnaireRecord })?.questionnaire ?? null
  );

  if (selectedQuestionnaire) {
    return (
      <div className="w-full space-y-6">
        <QuestionnaireDetail
          questionnaire={selectedQuestionnaire}
          onBack={() => setSelectedQuestionnaire(null)}
          fullscreen
        />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <QuestionnairesPanel
        questionnaires={questionnaires}
        onSelectQuestionnaire={setSelectedQuestionnaire}
      />
    </div>
  );
}
