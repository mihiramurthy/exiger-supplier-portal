import { useMemo, useState } from "react";

import { useCompany } from "@/components/context/CompanyContext";
import PurchaseOrdersCard from "@/components/dashboard/PurchaseOrdersCard";
import RiskHistoryCard from "@/components/dashboard/RiskHistoryCard";
import Tasks from "@/components/dashboard/TasksCard";
import TasksTable from "@/components/dashboard/TasksTable";
import { SortField, SortOrder, TaskData } from "@/lib/types/componentTypes";

const mockTaskData: TaskData[] = [
  {
    id: "1",
    task: "Purchase order details",
    company: "Hilton",
    dueDate: "2025-11-15",
    status: "pending",
  },
  {
    id: "2",
    task: "Legal agreement",
    company: "McDonald's",
    dueDate: "2025-11-20",
    status: "in-progress",
  },
  {
    id: "3",
    task: "Supplier billing questionnaire",
    company: "Tesco",
    dueDate: "2025-11-10",
    status: "completed",
  },
  {
    id: "4",
    task: "Required documents",
    company: "Tesco",
    dueDate: "2025-11-25",
    status: "pending",
  },
  {
    id: "5",
    task: "Onboarding questionnaire",
    company: "McDonald's",
    dueDate: "2025-11-18",
    status: "in-progress",
  },
];

export default function DashboardPage() {
  const { selectedCompanyId } = useCompany();
  const [tasks, setTasks] = useState<TaskData[]>(mockTaskData);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);

  const handleStatusChange = (taskId: string, newStatus: TaskData["status"]) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    );
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      if (sortOrder === "ascending") {
        setSortOrder("descending");
      } else if (sortOrder === "descending") {
        setSortOrder(null);
        setSortField(null);
      }
    } else {
      setSortField(field);
      setSortOrder("ascending");
    }
  };

  const sortedTasks = useMemo(() => {
    if (!sortField || !sortOrder) {
      return tasks;
    }

    return [...tasks].sort((task1, task2) => {
      let task1Value: string | number = task1[sortField];
      let task2Value: string | number = task2[sortField];

      if (sortField === "dueDate") {
        task1Value = new Date(task1Value).getTime();
        task2Value = new Date(task2Value).getTime();
      }

      if (task1Value < task2Value) {
        return sortOrder === "ascending" ? -1 : 1;
      }

      if (task1Value > task2Value) {
        return sortOrder === "ascending" ? 1 : -1;
      }

      return 0;
    });
  }, [tasks, sortField, sortOrder]);

  return (
    <div className="flex h-full w-full flex-col gap-4">
      {selectedCompanyId === "DEFAULT" ? (
        <TasksTable
          tasks={sortedTasks}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
          onStatusChange={handleStatusChange}
        />
      ) : (
        <Tasks />
      )}

      <div className="flex flex-row space-x-4">
        <RiskHistoryCard />
        <PurchaseOrdersCard />
      </div>
    </div>
  );
}
