import { CompanyProvider } from "@/components/context/CompanyContext";
import { AppSidebar } from "@/components/layout/AppSidebar";
import Header from "@/components/layout/Header";
import { SidebarProvider } from "@/components/ui/sidebar";
import { fetchWithAuthServer } from "@/lib/fetch.server";
import { Relationship, PermissionResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AuthedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const res = await fetchWithAuthServer<Relationship[]>({
    path: "/api/relationship/my-relationships",
    method: "GET",
  });

  if (!res.ok) {
    console.error("Failed to fetch relationships:", res);
    return <div>Failed to load relationships</div>;
  }

  const relationships = res.data;

  const adminRes = await fetchWithAuthServer<PermissionResponse>({
    path: `${process.env.NEXT_PUBLIC_API_URL}/api/permissions`,
    method: "GET"
  });

  if (!adminRes.ok) {
    console.error("Failed to fetch admin status: ", adminRes)
    return <div>Failed to load admin status</div>;
  } 
  
  const isAdmin = adminRes.data.userRole === 'ADMIN'

  return (
    <CompanyProvider
      initialData={{}}
      defaultCompanyId={"DEFAULT"}
      initialRelationships={relationships}
    >
      <SidebarProvider>
        <div className="w-full flex flex-row min-h-screen overflow-hidden relative p-2">
          <AppSidebar isAdmin={isAdmin} className="fixed top-2 left-2 max-h-[calc(100vh-1rem)]" />
          <div className="flex flex-col flex-1">
            <Header />
            <main className="flex-1 ml-2">{children}</main>
          </div>
        </div>
      </SidebarProvider>
    </CompanyProvider>
  );
}
