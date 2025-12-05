import { CompanyProvider } from "@/components/context/CompanyContext";
import { AppSidebar } from "@/components/layout/AppSidebar";
import Header from "@/components/layout/Header";
import { SidebarProvider } from "@/components/ui/sidebar";
import { fetchWithAuthServer } from "@/lib/fetch.server";
import { Relationship } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AuthedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const relationshipsAndPermissions = await fetchWithAuthServer<Relationship[]>({
    path: `/api/permissions`,
    method: "GET",
  });
  console.log("Fetched relationships and permissions: ", relationshipsAndPermissions);

  if (!relationshipsAndPermissions.ok) {
    console.error("Failed to fetch admin status: ", relationshipsAndPermissions);
    throw new Error("Failed to fetch admin status");
  }

  const relationships = relationshipsAndPermissions.data;

  return (
    <CompanyProvider
      initialData={{}}
      defaultCompanyId={"DEFAULT"}
      initialRelationships={relationshipsAndPermissions.data}
    >
      <SidebarProvider>
        <div className="w-full flex flex-row min-h-screen overflow-hidden relative p-2">
          <AppSidebar className="fixed top-2 left-2 max-h-[calc(100vh-1rem)]" />
          <div className="flex flex-col flex-1">
            <Header />
            <main className="flex-1 ml-2">{children}</main>
          </div>
        </div>
      </SidebarProvider>
    </CompanyProvider>
  );
}
