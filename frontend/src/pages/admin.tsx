import AdminTable from "@/components/admin/AdminTable";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/utils/fetchWithAuth";
import { PaginatedUsersResponse } from "@/lib/types";

export default function AdminPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-users", 0],
    queryFn: () =>
      fetchWithAuth<PaginatedUsersResponse>({
        path: "/admin/users",
        params: {
          clientSupplierId: 3, // hard-coded clientSupplierId
          page: 0,
          size: 30,
        },
      }),
  });

  if (isLoading) {
    return <div className="p-6">Loading users...</div>;
  }

  if (error || !data) {
    return <div className="p-6 text-red-500">Failed to fetch admin users.</div>;
  }

  return (
    <main>
      <AdminTable initialMeta={data} clientSupplierId={3} />
    </main>
  );
}
