"use client";
import { useCompany } from "@/components/context/CompanyContext";
import MetricsCard from "@/components/dashboard/MetricsCard";
import Tasks from "@/components/dashboard/TasksCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { useRouter } from "next/navigation";
//import { useCompany } from "@/components/context/CompanyContext";
import { useEffect, useState } from "react";

type Task = {
    id: string;
    title: string;
    status: string;
    description?: string;
    companyId?: string;
};

export default function TasksPage() {
    const router = useRouter();
    const { selectedCompanyId } = useCompany();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Mock data
        const timer = setTimeout(() => {
            const mockTasks: Task[] = [
                { id: "1", title: "Purchase order details", status: "In Progress", companyId: "abc" },
                { id: "2", title: "Legal agreement", status: "Not Started", companyId: "abc" },
                { id: "3", title: "Supplier onboarding questionnaire", status: "Completed", companyId: "abc" },
                { id: "4", title: "Required documents", status: "In Review", companyId: "abc" },
            ];

            // Filter tasks for the selected company (if any)
            const filtered = selectedCompanyId
                ? mockTasks.filter((task) => task.companyId === selectedCompanyId)
                : mockTasks;

            setTasks(filtered);
            setLoading(false);
        }, 500); // simulate loading delay

        return () => clearTimeout(timer);
    }, [selectedCompanyId]);

    if (loading) return <div className="p-4">Loading tasks...</div>;

    return (
        <div className="p-6 space-y-4">
            <h1 className="text-2xl font-bold">Tasks</h1>
            {tasks.length === 0 ? (
                <p>No tasks found for this company.</p>
            ) : (
                <ul className="divide-y divide-gray-200 rounded-md border border-gray-200">
                    {tasks.map((task) => (
                        <li
                            key={task.id}
                            className="p-4 cursor-pointer hover:bg-gray-50"
                            onClick={() => router.push(`/tasks/${task.id}`)}
                        >
                            <div className="flex justify-between items-center">
                                <span className="font-medium">{task.title}</span>
                                <span className="text-sm text-gray-500">{task.status}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}