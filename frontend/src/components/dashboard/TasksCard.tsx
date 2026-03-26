"use client";
import React, { useState, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { TaskData, SortField, SortOrder } from "@/lib/types/componentTypes";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useCompany } from "../context/CompanyContext";

// get status classes based on task status
const getStatusClasses = (status: string) => {
  switch (status.toLowerCase()) {
    case "completed":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100";
    case "in-progress":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100";
    case "not started":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100";
    case "pending":
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100";
  }
};

// copied and modified from the TasksTable component to remove Company column
const SortIcon = ({
  field,
  sortField,
  sortOrder,
}: {
  field: SortField;
  sortField: SortField | null;
  sortOrder: SortOrder;
}) => {
  if (sortField !== field) {
    return <ArrowUpDown className="w-4 h-4 opacity-40" />;
  }

  return sortOrder === "ascending" ? (
    <ArrowUp className="w-4 h-4" />
  ) : (
    <ArrowDown className="w-4 h-4" />
  );
};

const sortTasks = (tasks: TaskData[], field: SortField | null, order: SortOrder): TaskData[] => {
  if (!field) return tasks;

  const sorted = [...tasks].sort((a, b) => {
    if (field === "dueDate") {
      const aTime = new Date(a[field] as string).getTime();
      const bTime = new Date(b[field] as string).getTime();

      if (aTime < bTime) return order === "ascending" ? -1 : 1;
      if (aTime > bTime) return order === "ascending" ? 1 : -1;
      return 0;
    }

    const aStr = String(a[field] ?? "").toLowerCase();
    const bStr = String(b[field] ?? "").toLowerCase();

    if (aStr < bStr) return order === "ascending" ? -1 : 1;
    if (aStr > bStr) return order === "ascending" ? 1 : -1;
    return 0;
  });

  return sorted;
};

export const makePossessive = (name: string) => {
  if (name.endsWith("s")) {
    return `${name}'`;
  }
  return `${name}'s`;
};

function Tasks() {
  //mock data
  const [tasks, setTasks] = useState<TaskData[]>([
    {
      id: "1",
      task: "Purchase order details",
      company: "Company A",
      dueDate: "2025-11-20",
      status: "not started",
    },
    {
      id: "2",
      task: "Legal agreement",
      company: "Company B",
      dueDate: "2025-11-10",
      status: "completed",
    },
    {
      id: "3",
      task: "Supplier onboarding questionnaire",
      company: "Company C",
      dueDate: "2025-11-25",
      status: "in-progress",
    },
    {
      id: "4",
      task: "Required documents",
      company: "Company A",
      dueDate: "2025-11-15",
      status: "pending",
    },
  ]);

  //the sorting state
  const [sortField, setSortField] = useState<SortField | null>("dueDate");
  const [sortOrder, setSortOrder] = useState<SortOrder>("ascending");

  //the sorting handler
  const { selectedCompanyId, relationships } = useCompany();

  const activeRelationship = relationships.find(
    (rel) => rel.clientId === selectedCompanyId
  );

  // Determine what name to display
  const displayLabel =
    selectedCompanyId === "DEFAULT"
      ? "All Customers"
      : activeRelationship?.clientName || "Unknown Client";

  // handler to change task status
  const handleStatusChange = (taskId: string, newStatus: TaskData["status"]) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    );
  };

  // the sorting handler
  const handleSort = (field: SortField) => {
    setSortField((currentField) => {
      //toggle order if the same field is clicked
      if (currentField === field) {
        setSortOrder((currentOrder) => (currentOrder === "ascending" ? "descending" : "ascending"));
        return currentField;
      }
      // set new field and default to ascending order
      setSortOrder("ascending");
      return field;
    });
  };

  // get the sorted tasks
  const sortedTasks = useMemo(() => {
    if (!sortField || !sortOrder) {
      // Return the stateful tasks
      return tasks;
    }

    // Spread and sort the stateful tasks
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
    // Add tasks to dependency array so it recalculates when a status changes
  }, [tasks, sortField, sortOrder]);

  // copied and modified from TasksTable component to remove Company column
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-2xl font-semibold">
            {makePossessive(displayLabel)} Task Overview
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => handleSort("task" as SortField)}
                    className="flex items-center gap-2 font-semibold hover:text-primary transition-colors"
                  >
                    Task
                    <SortIcon
                      field={"task" as SortField}
                      sortField={sortField}
                      sortOrder={sortOrder}
                    />
                  </button>
                </th>

                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => handleSort("dueDate" as SortField)}
                    className="flex items-center gap-2 font-semibold hover:text-primary transition-colors"
                  >
                    Due Date
                    <SortIcon
                      field={"dueDate" as SortField}
                      sortField={sortField}
                      sortOrder={sortOrder}
                    />
                  </button>
                </th>

                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => handleSort("status" as SortField)}
                    className="flex items-center gap-2 font-semibold hover:text-primary transition-colors"
                  >
                    Status
                    <SortIcon
                      field={"status" as SortField}
                      sortField={sortField}
                      sortOrder={sortOrder}
                    />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedTasks.map((task) => (
                <tr key={task.id} className="border-b hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4">{task.task}</td>

                  <td className="py-3 px-4">
                    {new Date(task.dueDate).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>

                  <td className="py-3 px-4">
                    <Select
                      value={task.status}
                      onValueChange={(value) => handleStatusChange(task.id, value as TaskData["status"])}
                    >
                      <SelectTrigger
                        className={cn(
                          "h-8 w-[140px] border-none px-3 py-1 rounded-full text-sm font-semibold focus:ring-0 focus:ring-offset-0",
                          getStatusClasses(task.status)
                        )}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="not started">Not Started</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="in-progress">In-Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export default Tasks;
