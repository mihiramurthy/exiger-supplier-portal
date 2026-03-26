import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import type { TaskData, SortField, SortOrder } from "@/lib/types/componentTypes";

type TasksTableProps = {
  tasks: TaskData[];
  sortField: SortField | null;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
  onStatusChange: (taskId: string, newStatus: TaskData["status"]) => void;
};

const getStatusClasses = (status: TaskData["status"]) => {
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

function TasksTable({ tasks, sortField, sortOrder, onSort, onStatusChange }: TasksTableProps) {
  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-4 h-4 opacity-40" />;
    }

    return sortOrder === "ascending" ? (
      <ArrowUp className="w-4 h-4" />
    ) : (
      <ArrowDown className="w-4 h-4" />
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-2xl font-semibold">All Company Tasks</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => onSort("task")}
                    className="flex items-center gap-2 font-semibold hover:text-primary transition-colors"
                  >
                    Task
                    <SortIcon field="task" />
                  </button>
                </th>
                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => onSort("company")}
                    className="flex items-center gap-2 font-semibold hover:text-primary transition-colors"
                  >
                    Company
                    <SortIcon field="company" />
                  </button>
                </th>
                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => onSort("dueDate")}
                    className="flex items-center gap-2 font-semibold hover:text-primary transition-colors"
                  >
                    Due Date
                    <SortIcon field="dueDate" />
                  </button>
                </th>
                <th className="text-left py-3 px-4">
                  <button
                    onClick={() => onSort("status")}
                    className="flex items-center gap-2 font-semibold hover:text-primary transition-colors"
                  >
                    Status
                    <SortIcon field="status" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className="border-b hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4">{task.task}</td>
                  <td className="py-3 px-4">{task.company}</td>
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
                      onValueChange={(value) => onStatusChange(task.id, value as TaskData["status"])}
                    >
                      <SelectTrigger
                        className={`h-8 w-[140px] border-none px-3 py-1 rounded-full text-sm font-semibold focus:ring-0 focus:ring-offset-0 ${getStatusClasses(task.status)}`}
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

export default TasksTable;
