"use client";
import { useParams } from "next/navigation";

const mockTasks = {
    "1": {
        title: "Purchase order details",
        description: "Fill out all details related to your purchase orders for the quarter.",
        status: "In Progress",
    },
    "2": {
        title: "Legal agreement",
        description: "Upload signed copies of all required legal documents.",
        status: "Not Started",
    },
    "3": {
        title: "Supplier onboarding questionnaire",
        description: "Complete the supplier onboarding form to continue the process.",
        status: "Completed",
    },
    "4": {
        title: "Required documents",
        description: "Ensure all compliance documents are uploaded and verified.",
        status: "In Review",
    },
};

export default function TaskDetailPage() {
    const { id } = useParams(); // 👈 this grabs the dynamic task ID from the URL
    const task = mockTasks[id as keyof typeof mockTasks];

    if (!task) {
        return <div className="p-6">Task not found.</div>;
    }

    return (
        <div className="p-6 space-y-3">
            <h1 className="text-2xl font-semibold">{task.title}</h1>
            <p className="text-gray-500">Status: {task.status}</p>
            <p className="mt-2">{task.description}</p>
        </div>
    );
}
