import { Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Briefcase, InfoIcon, LayoutGrid, ListCheck, PackageSearch, PanelsTopLeft, Send, TriangleAlert } from "lucide-react";

import { CompanyProvider } from "@/components/context/CompanyContext";
import { AppSidebar } from "@/components/layout/AppSidebar";
import Header from "@/components/layout/Header";
import { SidebarProvider } from "@/components/ui/sidebar";
import { fetchWithAuth } from "@/lib/utils/fetchWithAuth";
import { Relationship } from "@/lib/types";
import { ChatProvider } from "@/contexts/ChatContext";
import FloatingChatWidget from "@/components/work/chat/FloatingChatWidget";

const sidebarData = {
  navMain: [
    { title: "Dashboard", url: "/dashboard", icon: <LayoutGrid /> },
    { title: "Work", url: "/work", icon: <Briefcase /> },
    { title: "Tasks", url: "/tasks", icon: <ListCheck /> },
    { title: "Manage", url: "/manage", icon: <PanelsTopLeft /> },
    { title: "Orders", url: "/orders", icon: <PackageSearch /> },
    { title: "Risk Analysis", url: "/risk-analysis", icon: <TriangleAlert /> },
    { title: "Product Catalog", url: "/product-catalog", icon: <PackageSearch /> },
    { title: "About", url: "/about", icon: <InfoIcon /> },
  ],
};

//TODO update to get real logged in status and redirect to login if not logged in
export default function AuthedLayout() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["permissions"],
    queryFn: () =>
      fetchWithAuth<Relationship[]>({
        path: "/permissions",
        debug: true,
      }),
  });

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  if (error || !data) {
    return <div className="p-6 text-red-500">Failed to load permissions</div>;
  }

  console.log("Fetched relationships and permissions: ", data);

  return (
    <ChatProvider>
      <CompanyProvider initialData={{}} defaultCompanyId="DEFAULT" initialRelationships={data}>
        <SidebarProvider>
          <div className="relative flex min-h-screen w-full flex-row overflow-hidden p-2">
            <AppSidebar className="fixed left-2 top-2 max-h-[calc(100vh-1rem)]" data={sidebarData} />
            <div className="flex flex-1 flex-col">
              <Header />
              <main className="ml-2 flex-1">
                <Outlet />
              </main>
            </div>
          </div>
        </SidebarProvider>
      </CompanyProvider>
      {/* Floating chat widget — renders on every authenticated page */}
      <FloatingChatWidget />
    </ChatProvider>
  );
}
