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

<<<<<<< HEAD
  if (!res.ok) {
    console.error("Failed to fetch relationships:", res);
    return <div>Failed to load relationships</div>;
  }

  const relationships = res.data;

  const adminRes = await fetchWithAuthServer<PermissionResponse>({
    path: `/api/permissions`,
    method: "GET"
  });

  if (!adminRes.ok) {
    console.error("Failed to fetch admin status: ", adminRes)
=======
  if (!relationshipsAndPermissions.ok) {
    console.error("Failed to fetch admin status: ", relationshipsAndPermissions);
>>>>>>> 349302e0b11fdf1fa19a2aabfa7b03ece2db9013
    return <div>Failed to load admin status</div>;
  }

  console.log(isAdmin);

  return (
    <CompanyProvider
      initialData={{}}
      defaultCompanyId={"DEFAULT"}
      initialRelationships={relationshipsAndPermissions.data}
    >
      <SidebarProvider>
        <div className="w-full flex flex-row min-h-screen overflow-hidden relative p-2">
<<<<<<< HEAD
          <AppSidebar isAdmin={true} className="fixed top-2 left-2 max-h-[calc(100vh-1rem)]" />
=======
          <AppSidebar className="fixed top-2 left-2 max-h-[calc(100vh-1rem)]" />
>>>>>>> 349302e0b11fdf1fa19a2aabfa7b03ece2db9013
          <div className="flex flex-col flex-1">
            <Header />
            <main className="flex-1 ml-2">{children}</main>
          </div>
        </div>
      </SidebarProvider>
    </CompanyProvider>
  );
}
