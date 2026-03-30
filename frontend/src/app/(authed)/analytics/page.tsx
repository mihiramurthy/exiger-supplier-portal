"use client";

import Link from "next/link";
import { type ComponentType, useEffect, useMemo, useState } from "react";

import {
  getGroupInitials,
  groupAvatarToneClasses,
  readStoredGroups,
  seededGroups,
  type GroupRecord,
} from "@/components/settings/groups-data";
import {
  avatarToneClasses,
  parseStoredMembers,
  seededMembers,
  type MemberRecord,
} from "@/components/settings/members-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOrganizationDisplayName } from "@/lib/organizations";
import { cn } from "@/lib/utils";
import {
  getAnalyticsTaskDueDate,
  isArchivedAnalyticsTask,
  readAnalyticsTaskRecords,
  workAnalyticsUpdatedEventName,
  workTaskDueReferenceDate,
  type AnalyticsTaskRecord,
} from "@/lib/work-analytics-store";
import {
  ArrowRight,
  Building2,
  ChartColumnIncreasing,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Users,
} from "lucide-react";

type RangeKey = "7d" | "30d";

type StatusDatum = {
  label: string;
  value: number;
  color: string;
  swatchClassName: string;
};

type PriorityDatum = {
  label: string;
  value: number;
  toneClassName: string;
};

type MemberWorkloadDatum = {
  key: string;
  name: string;
  email?: string;
  share: number;
  assigned: number;
  unassigned?: boolean;
};

type QuestionnaireProgressDatum = {
  id: string;
  title: string;
  done: number;
  inProgress: number;
  todo: number;
};

type GroupWorkloadDatum = {
  groupId: string;
  share: number;
  itemCount: number;
  dueSoon: number;
  questionnaireCount: number;
};

type OrganizationWorkloadDatum = {
  organizationId: string;
  share: number;
  itemCount: number;
  questionnaireCount: number;
  overdue: number;
};

type AnalyticsDataset = {
  statusOverview: StatusDatum[];
  priorityBreakdown: PriorityDatum[];
  memberWorkload: MemberWorkloadDatum[];
  questionnaireProgress: QuestionnaireProgressDatum[];
  groupWorkload: GroupWorkloadDatum[];
  organizationWorkload: OrganizationWorkloadDatum[];
};

type MetricCardData = {
  label: string;
  value: string;
  accentClass: string;
  valueClass: string;
};

type SummaryMetricData = {
  label: string;
  value: string;
};

type ActivityItem = {
  label: "Questionnaire" | "Done";
  timestamp: string;
};

const analyticsRangeWindowMs = 7 * 24 * 60 * 60 * 1000;
const memberWorkloadPageSize = 6;

const analyticsByRange: Record<RangeKey, AnalyticsDataset> = {
  "7d": {
    statusOverview: [
      { label: "To Do", value: 13, color: "#64748B", swatchClassName: "bg-slate-500" },
      { label: "In Progress", value: 14, color: "#F59E0B", swatchClassName: "bg-amber-500" },
      { label: "Done", value: 6, color: "#10B981", swatchClassName: "bg-emerald-500" },
      { label: "Blocked", value: 1, color: "#F43F5E", swatchClassName: "bg-rose-500" },
    ],
    priorityBreakdown: [
      { label: "Critical", value: 11, toneClassName: "bg-rose-500" },
      { label: "High", value: 36, toneClassName: "bg-orange-500" },
      { label: "Medium", value: 128, toneClassName: "bg-slate-500" },
      { label: "Low", value: 39, toneClassName: "bg-blue-500" },
    ],
    memberWorkload: [
      { key: "unassigned", name: "Unassigned", share: 52, assigned: 25, unassigned: true },
      {
        key: "suchit",
        name: "Suchit Gupta",
        email: "suchit.gupta@suppliercorp.com",
        share: 19,
        assigned: 9,
      },
      {
        key: "emma",
        name: "Emma Nguyen",
        email: "emma.nguyen2@supplycorp.com",
        share: 9,
        assigned: 4,
      },
      {
        key: "noah",
        name: "Noah Patel",
        email: "noah.patel3@supplycorp.com",
        share: 8,
        assigned: 4,
      },
      {
        key: "sophia",
        name: "Sophia Garcia",
        email: "sophia.garcia8@supplycorp.com",
        share: 7,
        assigned: 3,
      },
      {
        key: "maya",
        name: "Maya Bryant",
        email: "maya.bryant92@supplycorp.com",
        share: 5,
        assigned: 2,
      },
    ],
    questionnaireProgress: [
      { id: "IRQ-5816", title: "KTLO Q1 2026", done: 33, inProgress: 8, todo: 59 },
      { id: "TNS-5807", title: "Client Retention Q1 2026", done: 11, inProgress: 3, todo: 86 },
      {
        id: "TNS-4799",
        title: "Decisions Flow For Supplier Onboarding",
        done: 89,
        inProgress: 0,
        todo: 11,
      },
    ],
    groupWorkload: [
      { groupId: "2", share: 54, itemCount: 13, dueSoon: 4, questionnaireCount: 13 },
      { groupId: "3", share: 46, itemCount: 11, dueSoon: 3, questionnaireCount: 11 },
    ],
    organizationWorkload: [
      {
        organizationId: "goldman-sachs",
        share: 19,
        itemCount: 4,
        questionnaireCount: 4,
        overdue: 1,
      },
      {
        organizationId: "google",
        share: 14,
        itemCount: 3,
        questionnaireCount: 3,
        overdue: 0,
      },
      {
        organizationId: "credit-suisse-group",
        share: 14,
        itemCount: 3,
        questionnaireCount: 3,
        overdue: 0,
      },
      {
        organizationId: "amec-foster-wheeler",
        share: 10,
        itemCount: 2,
        questionnaireCount: 2,
        overdue: 0,
      },
      {
        organizationId: "burger-king-deutschland-gmbh",
        share: 10,
        itemCount: 2,
        questionnaireCount: 2,
        overdue: 0,
      },
    ],
  },
  "30d": {
    statusOverview: [
      { label: "To Do", value: 17, color: "#64748B", swatchClassName: "bg-slate-500" },
      { label: "In Progress", value: 21, color: "#F59E0B", swatchClassName: "bg-amber-500" },
      { label: "Done", value: 11, color: "#10B981", swatchClassName: "bg-emerald-500" },
      { label: "Blocked", value: 0, color: "#F43F5E", swatchClassName: "bg-rose-500" },
    ],
    priorityBreakdown: [
      { label: "Critical", value: 18, toneClassName: "bg-rose-500" },
      { label: "High", value: 84, toneClassName: "bg-orange-500" },
      { label: "Medium", value: 940, toneClassName: "bg-slate-500" },
      { label: "Low", value: 108, toneClassName: "bg-blue-500" },
    ],
    memberWorkload: [
      { key: "unassigned", name: "Unassigned", share: 71, assigned: 41, unassigned: true },
      {
        key: "suchit",
        name: "Suchit Gupta",
        email: "suchit.gupta@suppliercorp.com",
        share: 13,
        assigned: 7,
      },
      {
        key: "liam",
        name: "Liam Carter",
        email: "liam.carter1@supplycorp.com",
        share: 5,
        assigned: 3,
      },
      {
        key: "sophia",
        name: "Sophia Garcia",
        email: "sophia.garcia8@supplycorp.com",
        share: 4,
        assigned: 2,
      },
      {
        key: "maya",
        name: "Maya Bryant",
        email: "maya.bryant92@supplycorp.com",
        share: 4,
        assigned: 2,
      },
      {
        key: "samuel",
        name: "Samuel Lewis",
        email: "samuel.lewis23@supplycorp.com",
        share: 3,
        assigned: 1,
      },
    ],
    questionnaireProgress: [
      { id: "IRQ-5816", title: "KTLO Q1 2026", done: 33, inProgress: 8, todo: 59 },
      { id: "TNS-5807", title: "Client Retention Q1 2026", done: 11, inProgress: 3, todo: 86 },
      {
        id: "TNS-4799",
        title: "Decisions Flow For Supplier Onboarding and Refresh",
        done: 89,
        inProgress: 0,
        todo: 11,
      },
      { id: "QNR-6041", title: "Third-Party Renewal Sprint", done: 24, inProgress: 51, todo: 25 },
    ],
    groupWorkload: [
      { groupId: "2", share: 57, itemCount: 28, dueSoon: 8, questionnaireCount: 28 },
      { groupId: "3", share: 43, itemCount: 21, dueSoon: 6, questionnaireCount: 21 },
    ],
    organizationWorkload: [
      {
        organizationId: "goldman-sachs",
        share: 12,
        itemCount: 6,
        questionnaireCount: 6,
        overdue: 1,
      },
      {
        organizationId: "google",
        share: 10,
        itemCount: 5,
        questionnaireCount: 5,
        overdue: 0,
      },
      {
        organizationId: "credit-suisse-group",
        share: 10,
        itemCount: 5,
        questionnaireCount: 5,
        overdue: 0,
      },
      {
        organizationId: "amec-foster-wheeler",
        share: 8,
        itemCount: 4,
        questionnaireCount: 4,
        overdue: 0,
      },
      {
        organizationId: "burger-king-deutschland-gmbh",
        share: 8,
        itemCount: 4,
        questionnaireCount: 4,
        overdue: 0,
      },
      {
        organizationId: "test-client-1",
        share: 8,
        itemCount: 4,
        questionnaireCount: 4,
        overdue: 1,
      },
    ],
  },
};

const topMetricsByRange: Record<RangeKey, MetricCardData[]> = {
  "7d": [
    {
      label: "Tasks Assigned",
      value: "21",
      accentClass: "bg-indigo-500",
      valueClass: "text-indigo-500",
    },
    {
      label: "Tasks Open",
      value: "14",
      accentClass: "bg-amber-500",
      valueClass: "text-amber-500",
    },
    {
      label: "Tasks Completed",
      value: "6",
      accentClass: "bg-emerald-500",
      valueClass: "text-emerald-500",
    },
    {
      label: "Tasks Overdue",
      value: "2",
      accentClass: "bg-rose-500",
      valueClass: "text-rose-500",
    },
    {
      label: "Due Soon",
      value: "7",
      accentClass: "bg-orange-500",
      valueClass: "text-orange-500",
    },
    {
      label: "Questionnaires Assigned",
      value: "18",
      accentClass: "bg-violet-500",
      valueClass: "text-violet-500",
    },
    {
      label: "Questionnaires Submitted",
      value: "5",
      accentClass: "bg-cyan-500",
      valueClass: "text-cyan-500",
    },
    {
      label: "Questionnaires Overdue",
      value: "1",
      accentClass: "bg-red-500",
      valueClass: "text-red-500",
    },
  ],
  "30d": [
    {
      label: "Tasks Assigned",
      value: "49",
      accentClass: "bg-indigo-500",
      valueClass: "text-indigo-500",
    },
    {
      label: "Tasks Open",
      value: "38",
      accentClass: "bg-amber-500",
      valueClass: "text-amber-500",
    },
    {
      label: "Tasks Completed",
      value: "11",
      accentClass: "bg-emerald-500",
      valueClass: "text-emerald-500",
    },
    {
      label: "Tasks Overdue",
      value: "4",
      accentClass: "bg-rose-500",
      valueClass: "text-rose-500",
    },
    {
      label: "Due Soon",
      value: "16",
      accentClass: "bg-orange-500",
      valueClass: "text-orange-500",
    },
    {
      label: "Questionnaires Assigned",
      value: "49",
      accentClass: "bg-violet-500",
      valueClass: "text-violet-500",
    },
    {
      label: "Questionnaires Submitted",
      value: "18",
      accentClass: "bg-cyan-500",
      valueClass: "text-cyan-500",
    },
    {
      label: "Questionnaires Overdue",
      value: "3",
      accentClass: "bg-red-500",
      valueClass: "text-red-500",
    },
  ],
};

const summaryMetricsByRange: Record<RangeKey, SummaryMetricData[]> = {
  "7d": [
    {
      label: "Avg Task Response",
      value: "6.4h",
    },
    {
      label: "Avg Questionnaire Response",
      value: "12.0h",
    },
    {
      label: "Last Activity",
      value: "3/27/2026",
    },
  ],
  "30d": [
    {
      label: "Avg Task Response",
      value: "8.2h",
    },
    {
      label: "Avg Questionnaire Response",
      value: "17.0h",
    },
    {
      label: "Last Activity",
      value: "3/27/2026",
    },
  ],
};

const recentActivityByRange: Record<RangeKey, ActivityItem[]> = {
  "7d": [
    {
      label: "Questionnaire",
      timestamp: "3/27/2026, 10:29:58 AM",
    },
    {
      label: "Done",
      timestamp: "3/27/2026, 12:37:37 AM",
    },
    {
      label: "Done",
      timestamp: "3/26/2026, 6:24:50 PM",
    },
    {
      label: "Questionnaire",
      timestamp: "3/26/2026, 3:22:00 PM",
    },
  ],
  "30d": [
    {
      label: "Questionnaire",
      timestamp: "3/27/2026, 10:29:58 AM",
    },
    {
      label: "Done",
      timestamp: "3/27/2026, 12:37:37 AM",
    },
    {
      label: "Done",
      timestamp: "3/26/2026, 6:24:50 PM",
    },
    {
      label: "Questionnaire",
      timestamp: "3/26/2026, 3:22:00 PM",
    },
    {
      label: "Questionnaire",
      timestamp: "3/25/2026, 11:00:03 AM",
    },
    {
      label: "Done",
      timestamp: "3/24/2026, 4:14:07 PM",
    },
    {
      label: "Questionnaire",
      timestamp: "3/24/2026, 3:32:36 PM",
    },
    {
      label: "Done",
      timestamp: "3/22/2026, 7:45:34 AM",
    },
    {
      label: "Questionnaire",
      timestamp: "3/20/2026, 12:18:38 PM",
    },
  ],
};

function getAnalyticsShare(count: number, total: number) {
  if (total <= 0 || count <= 0) {
    return 0;
  }

  return Math.max(1, Math.round((count / total) * 100));
}

function getAnalyticsRangeTasks(tasks: AnalyticsTaskRecord[], selectedRange: RangeKey) {
  if (selectedRange === "30d") {
    return tasks;
  }

  const nextSevenDaysEnd = new Date(workTaskDueReferenceDate);
  nextSevenDaysEnd.setDate(nextSevenDaysEnd.getDate() + 7);
  const nowTimestamp = Date.now();

  return tasks.filter((task) => {
    if (task.status === "done" && task.completedAt) {
      return nowTimestamp - new Date(task.completedAt).getTime() < analyticsRangeWindowMs;
    }

    const dueDate = getAnalyticsTaskDueDate(task);
    return !dueDate || dueDate <= nextSevenDaysEnd;
  });
}

function buildDynamicStatusOverview(tasks: AnalyticsTaskRecord[]): StatusDatum[] {
  const statusCounts = new Map<AnalyticsTaskRecord["status"], number>([
    ["todo", 0],
    ["in-progress", 0],
    ["done", 0],
    ["blocked", 0],
  ]);

  for (const task of tasks) {
    statusCounts.set(task.status, (statusCounts.get(task.status) ?? 0) + 1);
  }

  return [
    {
      label: "To Do",
      value: statusCounts.get("todo") ?? 0,
      color: "#64748B",
      swatchClassName: "bg-slate-500",
    },
    {
      label: "In Progress",
      value: statusCounts.get("in-progress") ?? 0,
      color: "#F59E0B",
      swatchClassName: "bg-amber-500",
    },
    {
      label: "Done",
      value: statusCounts.get("done") ?? 0,
      color: "#10B981",
      swatchClassName: "bg-emerald-500",
    },
    {
      label: "Blocked",
      value: statusCounts.get("blocked") ?? 0,
      color: "#F43F5E",
      swatchClassName: "bg-rose-500",
    },
  ];
}

function buildDynamicPriorityBreakdown(tasks: AnalyticsTaskRecord[]): PriorityDatum[] {
  const priorityCounts = new Map<PriorityDatum["label"], number>([
    ["Critical", 0],
    ["High", 0],
    ["Medium", 0],
    ["Low", 0],
  ]);

  for (const task of tasks) {
    priorityCounts.set(task.priority, (priorityCounts.get(task.priority) ?? 0) + 1);
  }

  return [
    { label: "Critical", value: priorityCounts.get("Critical") ?? 0, toneClassName: "bg-rose-500" },
    { label: "High", value: priorityCounts.get("High") ?? 0, toneClassName: "bg-orange-500" },
    { label: "Medium", value: priorityCounts.get("Medium") ?? 0, toneClassName: "bg-slate-500" },
    { label: "Low", value: priorityCounts.get("Low") ?? 0, toneClassName: "bg-blue-500" },
  ];
}

function getPriorityTone(priority: PriorityDatum["label"]) {
  switch (priority) {
    case "Critical":
      return {
        barClassName: "bg-rose-500",
        surfaceClassName:
          "border-rose-200 bg-rose-50/80 dark:border-rose-500/20 dark:bg-rose-500/10",
        badgeClassName:
          "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-200",
        textClassName: "text-rose-700 dark:text-rose-200",
        guidance: "Immediate attention items that should be triaged first.",
      };
    case "High":
      return {
        barClassName: "bg-orange-500",
        surfaceClassName:
          "border-orange-200 bg-orange-50/80 dark:border-orange-500/20 dark:bg-orange-500/10",
        badgeClassName:
          "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-200",
        textClassName: "text-orange-700 dark:text-orange-200",
        guidance: "High-value work that should stay visible in daily execution.",
      };
    case "Low":
      return {
        barClassName: "bg-blue-500",
        surfaceClassName:
          "border-blue-200 bg-blue-50/80 dark:border-blue-500/20 dark:bg-blue-500/10",
        badgeClassName:
          "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-200",
        textClassName: "text-blue-700 dark:text-blue-200",
        guidance: "Lower urgency items that can absorb schedule changes more safely.",
      };
    default:
      return {
        barClassName: "bg-slate-500",
        surfaceClassName:
          "border-slate-200 bg-slate-50/80 dark:border-slate-500/20 dark:bg-slate-500/10",
        badgeClassName:
          "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-500/30 dark:bg-slate-500/15 dark:text-slate-200",
        textClassName: "text-slate-700 dark:text-slate-200",
        guidance: "The operational baseline where most routine work tends to accumulate.",
      };
  }
}

function buildDynamicMemberWorkload(
  tasks: AnalyticsTaskRecord[],
  workspaceMembers: MemberRecord[]
): MemberWorkloadDatum[] {
  const activeTasks = tasks.filter((task) => task.status !== "done");
  const totalTasks = activeTasks.length;
  const memberEmailByName = new Map(
    workspaceMembers.map(
      (member) => [`${member.firstName} ${member.lastName}`.trim(), member.email] as const
    )
  );
  const counts = new Map<string, number>();

  for (const task of activeTasks) {
    const assigneeName = task.assigneeName.trim() || "Unassigned";
    counts.set(assigneeName, (counts.get(assigneeName) ?? 0) + 1);
  }

  const sortedEntries = [...counts.entries()].sort((left, right) => right[1] - left[1]);
  const unassignedCount = counts.get("Unassigned") ?? 0;
  const memberRows: MemberWorkloadDatum[] = [];

  if (unassignedCount > 0) {
    memberRows.push({
      key: "unassigned",
      name: "Unassigned",
      share: getAnalyticsShare(unassignedCount, totalTasks),
      assigned: unassignedCount,
      unassigned: true,
    });
  }

  for (const [name, count] of sortedEntries) {
    if (name === "Unassigned") {
      continue;
    }

    memberRows.push({
      key: name.toLowerCase().replace(/\s+/g, "-"),
      name,
      email: memberEmailByName.get(name),
      share: getAnalyticsShare(count, totalTasks),
      assigned: count,
    });
  }

  return memberRows;
}

function buildDynamicGroupWorkload(tasks: AnalyticsTaskRecord[]): GroupWorkloadDatum[] {
  const totalTasks = tasks.length;
  const nextSevenDaysEnd = new Date(workTaskDueReferenceDate);
  nextSevenDaysEnd.setDate(nextSevenDaysEnd.getDate() + 7);
  const counts = new Map<string, { itemCount: number; dueSoon: number }>();

  for (const task of tasks) {
    const currentCount = counts.get(task.groupId) ?? { itemCount: 0, dueSoon: 0 };
    const dueDate = getAnalyticsTaskDueDate(task);
    const dueSoon =
      task.status !== "done" && dueDate !== null && dueDate.getTime() <= nextSevenDaysEnd.getTime();

    counts.set(task.groupId, {
      itemCount: currentCount.itemCount + 1,
      dueSoon: currentCount.dueSoon + (dueSoon ? 1 : 0),
    });
  }

  return [...counts.entries()]
    .sort((left, right) => right[1].itemCount - left[1].itemCount)
    .slice(0, 6)
    .map(([groupId, value]) => ({
      groupId,
      share: getAnalyticsShare(value.itemCount, totalTasks),
      itemCount: value.itemCount,
      dueSoon: value.dueSoon,
      questionnaireCount: value.itemCount,
    }));
}

function buildDynamicOrganizationWorkload(
  tasks: AnalyticsTaskRecord[]
): OrganizationWorkloadDatum[] {
  const totalTasks = tasks.length;
  const counts = new Map<string, { itemCount: number; overdue: number }>();
  const startOfToday = new Date(workTaskDueReferenceDate);
  startOfToday.setHours(0, 0, 0, 0);

  for (const task of tasks) {
    const organizationId = task.companyId ?? "DEFAULT";
    const currentCount = counts.get(organizationId) ?? { itemCount: 0, overdue: 0 };
    const dueDate = getAnalyticsTaskDueDate(task);
    const overdue =
      task.status !== "done" && dueDate !== null && dueDate.getTime() < startOfToday.getTime();

    counts.set(organizationId, {
      itemCount: currentCount.itemCount + 1,
      overdue: currentCount.overdue + (overdue ? 1 : 0),
    });
  }

  return [...counts.entries()]
    .sort((left, right) => right[1].itemCount - left[1].itemCount)
    .slice(0, 6)
    .map(([organizationId, value]) => ({
      organizationId,
      share: getAnalyticsShare(value.itemCount, totalTasks),
      itemCount: value.itemCount,
      questionnaireCount: value.itemCount,
      overdue: value.overdue,
    }));
}

function buildDynamicTopMetrics(tasks: AnalyticsTaskRecord[]): MetricCardData[] {
  const startOfToday = new Date(workTaskDueReferenceDate);
  startOfToday.setHours(0, 0, 0, 0);
  const nextSevenDaysEnd = new Date(startOfToday);
  nextSevenDaysEnd.setDate(nextSevenDaysEnd.getDate() + 7);

  const openTasks = tasks.filter((task) => task.status !== "done").length;
  const completedTasks = tasks.filter((task) => task.status === "done").length;
  const overdueTasks = tasks.filter((task) => {
    const dueDate = getAnalyticsTaskDueDate(task);
    return task.status !== "done" && dueDate !== null && dueDate.getTime() < startOfToday.getTime();
  }).length;
  const dueSoonTasks = tasks.filter((task) => {
    const dueDate = getAnalyticsTaskDueDate(task);
    return (
      task.status !== "done" &&
      dueDate !== null &&
      dueDate.getTime() >= startOfToday.getTime() &&
      dueDate.getTime() < nextSevenDaysEnd.getTime()
    );
  }).length;

  return [
    {
      label: "Tasks Assigned",
      value: tasks.length.toLocaleString(),
      accentClass: "bg-indigo-500",
      valueClass: "text-indigo-500",
    },
    {
      label: "Tasks Open",
      value: openTasks.toLocaleString(),
      accentClass: "bg-amber-500",
      valueClass: "text-amber-500",
    },
    {
      label: "Tasks Completed",
      value: completedTasks.toLocaleString(),
      accentClass: "bg-emerald-500",
      valueClass: "text-emerald-500",
    },
    {
      label: "Tasks Overdue",
      value: overdueTasks.toLocaleString(),
      accentClass: "bg-rose-500",
      valueClass: "text-rose-500",
    },
    {
      label: "Due Soon",
      value: dueSoonTasks.toLocaleString(),
      accentClass: "bg-orange-500",
      valueClass: "text-orange-500",
    },
    {
      label: "Questionnaires Assigned",
      value: tasks.length.toLocaleString(),
      accentClass: "bg-violet-500",
      valueClass: "text-violet-500",
    },
    {
      label: "Questionnaires Submitted",
      value: completedTasks.toLocaleString(),
      accentClass: "bg-cyan-500",
      valueClass: "text-cyan-500",
    },
    {
      label: "Questionnaires Overdue",
      value: overdueTasks.toLocaleString(),
      accentClass: "bg-red-500",
      valueClass: "text-red-500",
    },
  ];
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "NA";
}

function AnalyticsCardHeader({
  icon: Icon,
  title,
  description,
  href,
  linkLabel,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <CardHeader className="space-y-3 px-6 pb-0 pt-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-muted/60 text-muted-foreground">
              <Icon className="h-5 w-5" />
            </span>
            <CardTitle className="text-[1.35rem] font-semibold tracking-[-0.03em] text-foreground">
              {title}
            </CardTitle>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
        </div>

        <Link
          href={href}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-3 py-2 text-sm font-medium text-primary transition-colors hover:border-primary/30 hover:bg-primary/5"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </CardHeader>
  );
}

function MetricCard({ metric }: { metric: MetricCardData }) {
  return (
    <Card className="gap-0 overflow-hidden border border-border py-0 shadow-none">
      <div className={cn("h-1.5 w-full", metric.accentClass)} />
      <div className="flex min-h-[118px] flex-col items-center justify-center gap-3 px-5 py-5 text-center">
        <p
          className={cn(
            "text-[2.5rem] font-semibold leading-none tracking-[-0.05em]",
            metric.valueClass
          )}
        >
          {metric.value}
        </p>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          {metric.label}
        </p>
      </div>
    </Card>
  );
}

function SummaryCard({ metric }: { metric: SummaryMetricData }) {
  return (
    <Card className="gap-0 border border-border py-0 shadow-none">
      <CardContent className="px-5 py-6 text-center">
        <p className="text-[2rem] font-semibold tracking-[-0.04em] text-foreground">
          {metric.value}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{metric.label}</p>
      </CardContent>
    </Card>
  );
}

function ActivityBadge({ label }: { label: ActivityItem["label"] }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted/60 px-3 py-1.5 text-xs font-medium text-foreground">
      <span className="flex h-4 w-3 items-end gap-[2px]">
        <span className="h-3 w-[3px] rounded-full bg-emerald-400" />
        <span className="h-4 w-[3px] rounded-full bg-blue-400" />
        <span className="h-2 w-[3px] rounded-full bg-rose-400" />
      </span>
      {label}
    </span>
  );
}

function StatusOverviewCard({ items }: { items: StatusDatum[] }) {
  const radius = 82;
  const circumference = 2 * Math.PI * radius;
  const total = items.reduce((sum, item) => sum + item.value, 0);
  let accumulated = 0;

  return (
    <Card className="border border-border py-0 shadow-none">
      <AnalyticsCardHeader
        icon={Gauge}
        title="Status overview"
        description="Get a snapshot of the status of your work items across the supplier workspace."
        href="/work?tab=tasks"
        linkLabel="View all work items"
      />

      <CardContent className="px-6 pb-6 pt-6">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)] xl:items-center">
          <div className="flex items-center justify-center">
            <div className="relative flex h-[260px] w-[260px] items-center justify-center">
              <svg viewBox="0 0 220 220" className="h-full w-full">
                <circle
                  cx="110"
                  cy="110"
                  r={radius}
                  fill="none"
                  stroke="hsl(var(--muted))"
                  strokeWidth="22"
                />
                {items.map((item) => {
                  const segmentLength = total === 0 ? 0 : (item.value / total) * circumference;
                  const circle = (
                    <circle
                      key={item.label}
                      cx="110"
                      cy="110"
                      r={radius}
                      fill="none"
                      stroke={item.color}
                      strokeWidth="22"
                      strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                      strokeDashoffset={-accumulated}
                      strokeLinecap="butt"
                      transform="rotate(-90 110 110)"
                    />
                  );

                  accumulated += segmentLength;
                  return circle;
                })}
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <p className="text-[2.55rem] font-semibold tracking-[-0.05em] text-foreground">
                  {total.toLocaleString()}
                </p>
                <p className="max-w-[10rem] text-sm font-medium leading-5 text-muted-foreground">
                  Total work items
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-2xl border border-border bg-background/80 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className={cn("h-3 w-3 rounded-sm", item.swatchClassName)} />
                  <span className="text-sm font-medium text-foreground">{item.label}</span>
                </div>
                <span className="text-sm font-semibold text-muted-foreground">
                  {item.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PriorityBreakdownCard({ items }: { items: PriorityDatum[] }) {
  const sortedItems = useMemo(
    () => [...items].sort((leftItem, rightItem) => rightItem.value - leftItem.value),
    [items]
  );
  const total = sortedItems.reduce((sum, item) => sum + item.value, 0);
  const [activeLabel, setActiveLabel] = useState<PriorityDatum["label"]>(
    sortedItems[0]?.label ?? "Medium"
  );

  useEffect(() => {
    if (!sortedItems.some((item) => item.label === activeLabel)) {
      setActiveLabel(sortedItems[0]?.label ?? "Medium");
    }
  }, [activeLabel, sortedItems]);

  if (!sortedItems.length) {
    return null;
  }

  return (
    <Card className="border border-border py-0 shadow-none">
      <AnalyticsCardHeader
        icon={ChartColumnIncreasing}
        title="Priority breakdown"
        description="Get a holistic view of how work is being prioritized before it moves through review and delivery."
        href="/work?tab=tasks"
        linkLabel="Open task board"
      />

      <CardContent className="px-6 pb-6 pt-6">
        <div className="rounded-[1.5rem] border border-border bg-background/70 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Live Distribution
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Hover or click a priority to inspect how work is concentrated.
              </p>
            </div>
            <span className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
              {total.toLocaleString()} tasks
            </span>
          </div>

          <div className="mb-5 flex h-4 overflow-hidden rounded-full bg-muted">
            {items.map((item) => {
              const share = getAnalyticsShare(item.value, total);
              const tone = getPriorityTone(item.label);

              return (
                <button
                  key={item.label}
                  type="button"
                  onMouseEnter={() => setActiveLabel(item.label)}
                  onFocus={() => setActiveLabel(item.label)}
                  onClick={() => setActiveLabel(item.label)}
                  className={cn(
                    "h-full transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                    tone.barClassName,
                    activeLabel === item.label ? "opacity-100" : "opacity-80"
                  )}
                  style={{ width: `${Math.max(share, item.value > 0 ? 6 : 0)}%` }}
                  aria-label={`${item.label}: ${item.value} tasks`}
                />
              );
            })}
          </div>

          <div className="space-y-3">
            {sortedItems.map((item) => {
              const share = getAnalyticsShare(item.value, total);
              const tone = getPriorityTone(item.label);
              const isActive = item.label === activeLabel;

              return (
                <button
                  key={item.label}
                  type="button"
                  onMouseEnter={() => setActiveLabel(item.label)}
                  onFocus={() => setActiveLabel(item.label)}
                  onClick={() => setActiveLabel(item.label)}
                  className={cn(
                    "w-full rounded-[1.15rem] border px-4 py-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
                    isActive
                      ? tone.surfaceClassName
                      : "border-border bg-card/70 hover:border-border/80 hover:bg-background"
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className={cn("h-3 w-3 rounded-full", tone.barClassName)} />
                      <span className="truncate text-sm font-semibold text-foreground">
                        {item.label}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em]",
                          tone.badgeClassName
                        )}
                      >
                        {share}%
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-foreground">
                      {item.value.toLocaleString()}
                    </span>
                  </div>

                  <div className="mt-3 h-2.5 rounded-full bg-muted">
                    <div
                      className={cn("h-2.5 rounded-full", tone.barClassName)}
                      style={{ width: `${Math.max(share, item.value > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MemberAvatar({
  member,
  label,
  unassigned = false,
}: {
  member: MemberRecord | null;
  label: string;
  unassigned?: boolean;
}) {
  if (unassigned) {
    return (
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground">
        <Users className="h-4 w-4" />
      </span>
    );
  }

  if (member?.avatarImageDataUrl) {
    return (
      <img
        src={member.avatarImageDataUrl}
        alt={label}
        className="h-10 w-10 rounded-full object-cover"
      />
    );
  }

  return (
    <span
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white",
        member ? avatarToneClasses[member.avatarTone] : "bg-slate-500"
      )}
    >
      {getInitials(label)}
    </span>
  );
}

function MemberWorkloadCard({
  items,
  workspaceMembers,
}: {
  items: MemberWorkloadDatum[];
  workspaceMembers: MemberRecord[];
}) {
  const memberLookup = useMemo(
    () => new Map(workspaceMembers.map((member) => [member.email.toLowerCase(), member] as const)),
    [workspaceMembers]
  );
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(items.length / memberWorkloadPageSize));

  useEffect(() => {
    if (page > totalPages - 1) {
      setPage(Math.max(totalPages - 1, 0));
    }
  }, [page, totalPages]);

  const paginatedItems = useMemo(() => {
    const pageStart = page * memberWorkloadPageSize;
    return items.slice(pageStart, pageStart + memberWorkloadPageSize);
  }, [items, page]);

  const pageStart = items.length === 0 ? 0 : page * memberWorkloadPageSize + 1;
  const pageEnd =
    items.length === 0 ? 0 : Math.min((page + 1) * memberWorkloadPageSize, items.length);

  return (
    <Card className="border border-border py-0 shadow-none">
      <AnalyticsCardHeader
        icon={Users}
        title="Member workload"
        description="Monitor the current distribution of work so reassignment decisions are visible before queues bottleneck."
        href="/settings/members"
        linkLabel="Review members"
      />

      <CardContent className="px-6 pb-6 pt-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-sm text-muted-foreground">
            <span>
              Showing {pageStart}-{pageEnd} of {items.length} assignees with active work
            </span>

            {items.length > memberWorkloadPageSize ? (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-full px-3"
                  onClick={() => setPage((currentPage) => Math.max(currentPage - 1, 0))}
                  disabled={page === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </Button>
                <span className="min-w-[4.5rem] text-center text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Page {page + 1} / {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-full px-3"
                  onClick={() =>
                    setPage((currentPage) => Math.min(currentPage + 1, totalPages - 1))
                  }
                  disabled={page >= totalPages - 1}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] gap-4 px-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <span>Assignee</span>
            <span>Work distribution</span>
            <span>Assigned</span>
          </div>

          <div className="space-y-4">
            {paginatedItems.map((item) => {
              const member = item.email
                ? (memberLookup.get(item.email.toLowerCase()) ?? null)
                : null;

              return (
                <div
                  key={item.key}
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] items-center gap-4"
                >
                  <div className="flex items-center gap-3">
                    <MemberAvatar member={member} label={item.name} unassigned={item.unassigned} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.unassigned
                          ? "Needs routing"
                          : (member?.jobTitle ?? "Workspace member")}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-full bg-muted">
                    <div
                      className="flex h-7 items-center rounded-full bg-slate-500 px-3 text-xs font-semibold text-white"
                      style={{ width: `${Math.max(item.share, 8)}%` }}
                    >
                      {item.share}%
                    </div>
                  </div>

                  <span className="text-sm font-semibold text-foreground">{item.assigned}</span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function GroupWorkloadCard({
  items,
  workspaceGroups,
}: {
  items: GroupWorkloadDatum[];
  workspaceGroups: GroupRecord[];
}) {
  const groupLookup = useMemo(
    () => new Map(workspaceGroups.map((group) => [group.id, group] as const)),
    [workspaceGroups]
  );

  return (
    <Card className="border border-border py-0 shadow-none">
      <AnalyticsCardHeader
        icon={Users}
        title="Group workload"
        description="Compare workload concentration across groups so routing and ownership stay balanced."
        href="/settings/groups"
        linkLabel="Open groups"
      />

      <CardContent className="px-6 pb-6 pt-6">
        <div className="space-y-4">
          {items.map((item) => {
            const group = groupLookup.get(item.groupId);
            const groupName = group?.name ?? `Group ${item.groupId}`;

            return (
              <div
                key={item.groupId}
                className="rounded-[1.25rem] border border-border bg-background/70 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        "inline-flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-white",
                        group ? groupAvatarToneClasses[group.avatarTone] : "bg-slate-500"
                      )}
                    >
                      {getGroupInitials(groupName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{groupName}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {group?.members.length ?? 0} members
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">{item.itemCount} items</p>
                    <p className="text-xs text-muted-foreground">
                      {item.questionnaireCount} questionnaires
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="h-3 rounded-full bg-muted">
                    <div
                      className="h-3 rounded-full bg-slate-600"
                      style={{ width: `${Math.max(item.share, 10)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{item.share}% of active workload</span>
                    <span>{item.dueSoon} due soon</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

function OrganizationWorkloadCard({ items }: { items: OrganizationWorkloadDatum[] }) {
  return (
    <Card className="border border-border py-0 shadow-none">
      <AnalyticsCardHeader
        icon={Building2}
        title="Organization workload"
        description="See which supplier organizations are currently driving the highest amount of work and questionnaire volume."
        href="/manage"
        linkLabel="Open organizations"
      />

      <CardContent className="px-6 pb-6 pt-6">
        <div className="space-y-4">
          {items.map((item) => {
            const organizationName = getOrganizationDisplayName(item.organizationId);

            return (
              <div
                key={item.organizationId}
                className="rounded-[1.25rem] border border-border bg-background/70 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {organizationName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.itemCount} work items · {item.questionnaireCount} questionnaires
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">{item.share}%</p>
                    <p className="text-xs text-muted-foreground">{item.overdue} overdue</p>
                  </div>
                </div>

                <div className="mt-4 h-3 rounded-full bg-muted">
                  <div
                    className="h-3 rounded-full bg-blue-600"
                    style={{ width: `${Math.max(item.share, 8)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

export default function AnalyticsPage() {
  const [selectedRange, setSelectedRange] = useState<RangeKey>("30d");
  const [workspaceMembers, setWorkspaceMembers] = useState<MemberRecord[]>(seededMembers);
  const [workspaceGroups, setWorkspaceGroups] = useState<GroupRecord[]>(seededGroups);
  const [liveTaskRecords, setLiveTaskRecords] = useState<AnalyticsTaskRecord[]>([]);

  useEffect(() => {
    setWorkspaceMembers(parseStoredMembers() ?? seededMembers);
    setWorkspaceGroups(readStoredGroups() ?? seededGroups);
  }, []);

  useEffect(() => {
    const syncTaskRecords = () => {
      setLiveTaskRecords(readAnalyticsTaskRecords() ?? []);
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncTaskRecords();
      }
    };

    syncTaskRecords();
    window.addEventListener("focus", syncTaskRecords);
    window.addEventListener("storage", syncTaskRecords);
    window.addEventListener(workAnalyticsUpdatedEventName, syncTaskRecords as EventListener);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", syncTaskRecords);
      window.removeEventListener("storage", syncTaskRecords);
      window.removeEventListener(workAnalyticsUpdatedEventName, syncTaskRecords as EventListener);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const fallbackDataset = analyticsByRange[selectedRange];
  const visibleLiveTasks = useMemo(
    () => liveTaskRecords.filter((task) => !isArchivedAnalyticsTask(task)),
    [liveTaskRecords]
  );
  const rangeLiveTasks = useMemo(
    () => getAnalyticsRangeTasks(visibleLiveTasks, selectedRange),
    [selectedRange, visibleLiveTasks]
  );

  const dataset = useMemo(() => {
    if (rangeLiveTasks.length === 0) {
      return fallbackDataset;
    }

    return {
      ...fallbackDataset,
      statusOverview: buildDynamicStatusOverview(rangeLiveTasks),
      priorityBreakdown: buildDynamicPriorityBreakdown(rangeLiveTasks),
      memberWorkload: buildDynamicMemberWorkload(rangeLiveTasks, workspaceMembers),
      groupWorkload: buildDynamicGroupWorkload(rangeLiveTasks),
      organizationWorkload: buildDynamicOrganizationWorkload(rangeLiveTasks),
    };
  }, [fallbackDataset, rangeLiveTasks, workspaceMembers]);

  const topMetrics = useMemo(
    () =>
      rangeLiveTasks.length > 0
        ? buildDynamicTopMetrics(rangeLiveTasks)
        : topMetricsByRange[selectedRange],
    [rangeLiveTasks, selectedRange]
  );
  const summaryMetrics = summaryMetricsByRange[selectedRange];
  const recentActivity = recentActivityByRange[selectedRange];
  const totalWorkItems =
    rangeLiveTasks.length > 0
      ? rangeLiveTasks.length
      : dataset.statusOverview.reduce((sum, item) => sum + item.value, 0);
  const activeAssignees = dataset.memberWorkload.filter((item) => !item.unassigned).length;
  const questionnairesInFlight =
    rangeLiveTasks.length > 0
      ? rangeLiveTasks.filter((task) => task.status !== "done").length
      : dataset.questionnaireProgress.filter((item) => item.done < 100).length;

  return (
    <main className="px-4 pb-10 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-[1500px] flex-col gap-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3">
            <h1 className="text-[2.2rem] font-semibold tracking-[-0.04em] text-foreground">
              Analytics
            </h1>
            <p className="max-w-3xl text-base leading-7 text-muted-foreground">
              Supplier workspace telemetry for status, prioritization, member capacity, and
              questionnaire execution.
            </p>
            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
              <span className="rounded-full border border-border bg-card px-3 py-1.5">
                {totalWorkItems.toLocaleString()} tracked items
              </span>
              <span className="rounded-full border border-border bg-card px-3 py-1.5">
                {activeAssignees} active assignees
              </span>
              <span className="rounded-full border border-border bg-card px-3 py-1.5">
                {questionnairesInFlight} questionnaires in flight
              </span>
            </div>
          </div>

          <div className="inline-flex w-fit rounded-xl border border-border bg-muted/50 p-1">
            {(["7d", "30d"] as const).map((range) => {
              const active = selectedRange === range;

              return (
                <Button
                  key={range}
                  type="button"
                  onClick={() => setSelectedRange(range)}
                  aria-pressed={active}
                  variant="ghost"
                  className={cn(
                    "h-9 rounded-lg px-5 text-sm font-medium transition-colors",
                    active
                      ? "bg-background text-foreground shadow-sm hover:bg-background"
                      : "text-muted-foreground hover:bg-background/80 hover:text-foreground"
                  )}
                >
                  {range === "7d" ? "7 Days" : "30 Days"}
                </Button>
              );
            })}
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          {topMetrics.map((metric) => (
            <MetricCard key={metric.label} metric={metric} />
          ))}
        </section>

        <section className="grid gap-4 xl:grid-cols-3">
          {summaryMetrics.map((metric) => (
            <SummaryCard key={metric.label} metric={metric} />
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.08fr_0.92fr]">
          <StatusOverviewCard items={dataset.statusOverview} />
          <PriorityBreakdownCard items={dataset.priorityBreakdown} />
        </section>

        <section>
          <MemberWorkloadCard items={dataset.memberWorkload} workspaceMembers={workspaceMembers} />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <GroupWorkloadCard items={dataset.groupWorkload} workspaceGroups={workspaceGroups} />
          <OrganizationWorkloadCard items={dataset.organizationWorkload} />
        </section>

        <Card className="gap-4 border border-border py-5 shadow-none">
          <CardHeader className="flex flex-row items-start justify-between gap-4 px-5 pb-0">
            <CardTitle className="text-[1.15rem] font-semibold tracking-[-0.02em]">
              Recent Activity
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {recentActivity.length} events in the selected range
            </p>
          </CardHeader>

          <CardContent className="px-5">
            <div className="overflow-hidden rounded-xl border border-border">
              {recentActivity.map((item, index) => (
                <div
                  key={`${item.label}-${item.timestamp}`}
                  className={cn(
                    "flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between",
                    index !== recentActivity.length - 1 && "border-b border-border"
                  )}
                >
                  <ActivityBadge label={item.label} />
                  <p className="text-sm text-muted-foreground">{item.timestamp}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
