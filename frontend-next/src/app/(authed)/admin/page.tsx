import AdminTable from "@/components/admin/AdminTable";
import { AddUserDialog } from "@/components/auth/AddUserDialog";
import { FilterBar } from "@/components/auth/FilterBar";
import { fetchWithAuthServer } from "@/lib/fetch.server";
import { PaginatedUsersResponse } from "@/lib/types";

export default async function AdminPage() {
  //update the types later
  const response = await fetchWithAuthServer<PaginatedUsersResponse>({
    path: `/api/admin/users?clientSupplierId=3&page=0&size=30`, //TODO: hard coded id for now, will update later once backend is updated
    method: "GET",
  });
  if (!response.ok) {
    console.error("Failed to fetch admin users:", response.error);
    throw new Error("Failed to fetch admin users");
  }

  const data = response.data;
  return (
    <main className="">
      <AdminTable initialMeta={data} />
    </main>
  );
}
