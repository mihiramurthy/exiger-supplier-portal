import { CompanyProvider } from "@/components/context/CompanyContext";
import { AppSidebar } from "@/components/layout/AppSidebar";
import Header from "@/components/layout/Header";
import { fetchWithAuthServer } from "@/lib/fetch.server";
import { Relationship } from "@/lib/types";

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

  return (
    <CompanyProvider
      initialData={{}}
      defaultCompanyId={"DEFAULT"}
      initialRelationships={relationships}
    >
      <div className="min-h-screen bg-background">
        <AppSidebar />
        <div className="flex min-h-screen min-w-0 flex-col pl-20 md:pl-[88px]">
          <div className="px-4 pt-4 md:px-6">
            <Header />
          </div>
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </CompanyProvider>
  );
}
