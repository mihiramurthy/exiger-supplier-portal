import AdminTable from "@/components/admin/AdminTable";

export default async function AdminPage() {
  return (
    <main className="p-4 mt-12">
      <h1 className="text-xl font-bold mb-4">User Management</h1>
      <AdminTable />
    </main>
  );
}
