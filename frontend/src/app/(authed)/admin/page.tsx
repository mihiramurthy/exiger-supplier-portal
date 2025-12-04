import AdminTable from "@/components/admin/AdminTable";
import { fetchWithAuthServer } from "@/lib/fetch.server";
import { PaginatedUsersResponse } from "@/lib/types";

export default async function AdminPage() {
  //update the types later
  const response = await fetchWithAuthServer<PaginatedUsersResponse>({
    path: `/api/admin/users?clientSupplierId=4&page=0&size=30`, //hard coded id for now, will update later once backend is updated
    method: "GET",
  });
  if (!response.ok) {
    console.error("Failed to fetch admin users:", response.error);
    throw new Error("Failed to fetch admin users");
  }
  console.log("AdminPage fetched data:", response);

  const data = response.data;
  return (
    <main className="p-4 mt-12">
      <h1 className="text-xl font-bold mb-4">User Management</h1>
      <AdminTable initialData={data.content} initialMeta={{
        totalElements: data.totalElements,
        totalPages: data.totalPages,
        size: data.size,
        number: data.number,
        first: data.first,
        last: data.last,
        empty: data.empty,
        content: data.content,
      }} />
    </main>
  );
}
