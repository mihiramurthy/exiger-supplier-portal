import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BriefcaseBusiness,
  ClipboardList,
  FileText,
  FolderOpen,
  LayoutGrid,
  List,
  MessageSquare,
} from "lucide-react";
import OverviewTab from "@/components/work/OverviewTab";
import TasksTab from "@/components/work/TasksTab";
import QuestionnairesTab from "@/components/work/QuestionnairesTab";
import AuditTab from "@/components/work/AuditTab";
import ChatTab from "@/components/work/ChatTab";
import FilesTab from "@/components/work/FilesTab";

type WorkTab = "Overview" | "Tasks" | "Questionnaires" | "Audit" | "Chat" | "Files";

const WORK_TABS: WorkTab[] = [
  "Overview",
  "Tasks",
  "Questionnaires",
  "Audit",
  "Files",
  "Chat"
];

function getWorkTabIcon(tab: WorkTab) {
  switch (tab) {
    case "Overview":      return LayoutGrid;
    case "Tasks":         return List;
    case "Questionnaires": return ClipboardList;
    case "Audit":         return FileText;
    case "Chat":          return MessageSquare;
    case "Files":         return FolderOpen;
  }
}

function WorkTabContent({ tab }: { tab: WorkTab }) {
  switch (tab) {
    case "Overview":
      return <OverviewTab />;
    case "Tasks":
      return <TasksTab />;
    case "Questionnaires":
      return <QuestionnairesTab />;
    case "Audit":
      return <AuditTab />;
    case "Chat":
      return <ChatTab />;
    case "Files":
      return <FilesTab />;
    default:
      return null;
  }
}

export default function WorkPage() {
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab") as WorkTab | null;
  const initialTab: WorkTab =
    tabParam && WORK_TABS.includes(tabParam) ? tabParam : "Overview";

  const [activeTab, setActiveTab] = useState<WorkTab>(initialTab);

  //sync activeTab with URL param to handle navigation from external sources (like the chat widget)
  useEffect(() => {
    if (tabParam && WORK_TABS.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  return (
    <div className="px-4 pb-10 pt-4 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
        {/* Header */}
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

          {/* Tab nav */}
          <nav className="border-b border-border">
            <ul className="flex flex-wrap gap-7 text-sm text-muted-foreground">
              {WORK_TABS.map((tab) => {
                const Icon = getWorkTabIcon(tab);
                const isActive = tab === activeTab;
                return (
                  <li key={tab}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={[
                        "flex items-center gap-2 border-b-2 px-0 pb-4 pt-1 text-base transition-colors",
                        isActive
                          ? "border-foreground font-medium text-foreground"
                          : "border-transparent hover:text-foreground",
                      ].join(" ")}
                    >
                      <Icon className="h-4 w-4" />
                      {tab}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </section>

        {/* Tab content */}
        <WorkTabContent tab={activeTab} />
      </div>
    </div>
  );
}