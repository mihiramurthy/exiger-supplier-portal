import { Outlet } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { LayoutGrid, PackageSearch, TriangleAlert, ListCheck, Send, InfoIcon } from "lucide-react"

import { CompanyProvider } from "@/components/context/CompanyContext"
import { AppSidebar } from "@/components/layout/AppSidebar"
import Header from "@/components/layout/Header"
import { SidebarProvider } from "@/components/ui/sidebar"
import { fetchWithAuth } from "@/utils/fetchWithAuth"
import type { Relationship } from "@/lib/types"

const sidebarData = {
    navMain: [
        { title: "Dashboard", url: "/dashboard", icon: <LayoutGrid /> },
        { title: "Tasks", url: "/tasks", icon: <ListCheck /> },
        { title: "Orders", url: "/orders", icon: <PackageSearch /> },
        { title: "Risk Analysis", url: "/risk-analysis", icon: <TriangleAlert /> },
        { title: "Chat", url: "/chat", icon: <Send /> },
        { title: "About", url: "/about", icon: <InfoIcon /> },
    ],
}

export default function AuthedLayout() {
    const { data, isLoading, error } = useQuery({
        queryKey: ["permissions"],
        queryFn: () =>
            fetchWithAuth<Relationship[]>({
                path: "/api/permissions",
                method: "GET",
            }),
    })

    if (isLoading) {
        return <div className="p-6">Loading...</div>
    }

    if (error || !data?.ok) {
        return <div className="p-6 text-red-500">Failed to load permissions</div>
    }

    return (
        <CompanyProvider
            initialData={{}}
            defaultCompanyId="DEFAULT"
            initialRelationships={data.data}
        >
            <SidebarProvider>
                <div className="w-full flex flex-row min-h-screen overflow-hidden relative p-2">
                    <AppSidebar
                        className="fixed top-2 left-2 max-h-[calc(100vh-1rem)]"
                        data={sidebarData}
                    />
                    <div className="flex flex-col flex-1">
                        <Header />
                        <main className="flex-1 ml-2">
                            <Outlet />
                        </main>
                    </div>
                </div>
            </SidebarProvider>
        </CompanyProvider>
    )
}
