import AdminTable from "@/components/admin/AdminTable";
import { fetchWithAuthServer } from "@/lib/fetch.server";

export default async function AdminPage() {
  //update the types later
  const data = await fetchWithAuthServer<any>({
    path: `/api/admin/users?clientSupplierId=4&page=0&size=30`, //hard coded id for now, will update later once backend is updated
    method: "GET",
  });
  if (!data.ok) {
    console.error("Failed to fetch admin users:", data.error);
    throw new Error("Failed to fetch admin users");
  }
  console.log("AdminPage fetched data:", data);
  return (
    <main className="p-4 mt-12">
      <h1 className="text-xl font-bold mb-4">User Management</h1>
      <AdminTable />
    </main>
  );
}
