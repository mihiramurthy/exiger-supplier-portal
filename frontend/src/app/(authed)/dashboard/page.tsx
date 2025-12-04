"use client";
import CustomerDropdown from "@/components/auth/CustomerDropdown";
import { useCompany } from "@/components/context/CompanyContext";
import MetricsCard from "@/components/dashboard/MetricsCard";
import PurchaseOrdersCard from "@/components/dashboard/PurchaseOrdersCard";
import Tasks from "@/components/dashboard/TasksCard";
import TasksTable from "@/components/dashboard/TasksTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskData, SortField, SortOrder } from "@/lib/types/componentTypes";
import { useMemo, useState } from "react";

const mockTaskData: TaskData[] = [
  {
    id: "1",
    task: "Purchase order details",
    company: "Acme Corp",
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
    company: "Global Supplies",
    dueDate: "2025-11-10",
    status: "completed",
  },
  {
    id: "4",
    task: "Required documents",
    company: "Acme Corp",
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
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);
  const metricsPercentages = [26.72, 4.72, -32.1, 56.72, 41.01];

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
      return mockTaskData;
    }

    const sorted = [...mockTaskData].sort((task1, task2) => {
      // access field by which we are sorting for both tasks
      let task1Value: string | number = task1[sortField];
      let task2Value: string | number = task2[sortField];

      // special handling for dates
      if (sortField === "dueDate") {
        task1Value = new Date(task1Value).getTime();
        task2Value = new Date(task2Value).getTime();
      }

      if (task1Value < task2Value) {
        // if ascending, task1 comes first, otherwise task2 comes first
        return sortOrder === "ascending" ? -1 : 1;
      }

      if (task1Value > task2Value) {
        // if ascending, task2 comes first, otherwise task1 comes first
        return sortOrder === "ascending" ? 1 : -1;
      }
      // equal, maintain original order
      return 0;
    });

    return sorted;
  }, [sortField, sortOrder]); // re-calculate sortedTasks when sortField or sortOrder changes, otherwise use cached value

  return (
    <div className="flex flex-col w-full h-full gap-4">
      {selectedCompanyId === "DEFAULT" && (
        <TasksTable
          tasks={sortedTasks}
          sortField={sortField}
          sortOrder={sortOrder}
          onSort={handleSort}
        />
      )}

      <iframe
        className="h-[40rem]"
        src="https://decisions-staging.oneexiger.com/Primary/?FlowId=01KBGQW6S1MP4CGTNVN0YPK75C&sessionid=01KBND48QMGWB2TAQ154T4FW9E&ForceFormat=true&testinput=StringValue&Location=Maximized&Chrome=Off"
      ></iframe>

      {/* Row 1: My Tasks */}
      <Tasks />

      {/* Row 2 */}
      <div className="flex flex-row space-x-4">
        {/* Purchase Orders */}
        <PurchaseOrdersCard />
        {/* <Card className="flex-1">
          <CardHeader>
            <CardTitle>
              <h2 className="text-2xl font-semibold">Purchase Orders</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>Purchase Orders for {selectedCompanyId} here</p>
          </CardContent>
        </Card> */}

        {/* Risk History */}
        <Card className="flex-1">
          <CardHeader>
            <CardTitle>
              <h2 className="text-2xl font-semibold">Risk History</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>Risk History for {selectedCompanyId} here</p>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Metrics */}
      <div className="flex flex-row space-x-6">
        {metricsPercentages.map((percentage, index) => {
          return <MetricsCard key={index} percentage={percentage}></MetricsCard>;
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2 className="text-2xl font-semibold">Products</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="pl-6 mb-4 space-y-4">
            <li>
              <h4>Purchase order details</h4>
            </li>
            <li>
              <h4>Legal agreement</h4>
            </li>
            <li>
              <h4>Supplier billing and invoicing questionnaire</h4>
            </li>
            <li>
              <h4>Required documents</h4>
            </li>
            <li>
              <h4>Supplier onboarding questionnaire</h4>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
