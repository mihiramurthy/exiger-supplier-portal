"use client";
import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowUp, ArrowDown, ArrowUpDown, ChevronRight, ChevronLeft } from "lucide-react";
import { PaginatedUsersResponse, User } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { fetchWithAuthClient } from "@/lib/fetch.client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import EditAdminForm from "./EditAdminForm";
import { toast } from "sonner";
import { AddUserDialog } from "../auth/AddUserDialog";
import { FilterBar } from "../auth/FilterBar";

const PAGE_SIZE = 15;

type SortField =
  | "firstName"
  | "lastName"
  | "userEmail"
  | "userRole"
  | "dateAccountCreated"
  | "dateAccessUpdated";

type SortOrder = "ascending" | "descending";

interface AdminTableProps {
  initialMeta: PaginatedUsersResponse;
}

const AdminTable = ({ initialMeta }: AdminTableProps) => {
  const [usersPage, setUsersPage] = useState<PaginatedUsersResponse>(initialMeta);
  const [page, setPage] = useState(initialMeta.number);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>("ascending");

  async function fetchUsers(pageNumber: number) {
    const response = await fetchWithAuthClient<PaginatedUsersResponse>({
      path: `/api/admin/users?clientSupplierId=3&page=${pageNumber}&size=${PAGE_SIZE}`, // TODO: Update clientSupplierId later when it is un url
      method: "GET",
    });

    if (!response.ok) {
      console.error("Failed to fetch users:", response.error);
      return;
    }
    setUsersPage(response.data);
  }

  useEffect(() => {
    fetchUsers(page);
  }, [page]);

  // Sorting
  const sortedUsers = useMemo(() => {
    if (!usersPage?.content) return [];

    if (!sortField) return usersPage.content;

    return [...usersPage.content].sort((a, b) => {
      const valA = a[sortField] ?? "";
      const valB = b[sortField] ?? "";

      const result = sortField.includes("date")
        ? new Date(valA).getTime() - new Date(valB).getTime()
        : String(valA).localeCompare(String(valB));

      return sortOrder === "ascending" ? result : -result;
    });
  }, [usersPage, sortField, sortOrder]);

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4 opacity-40" />;

    return sortOrder === "ascending" ? (
      <ArrowUp className="w-4 h-4" />
    ) : (
      <ArrowDown className="w-4 h-4" />
    );
  }

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortOrder(sortOrder === "ascending" ? "descending" : "ascending");
    } else {
      setSortField(field);
      setSortOrder("ascending");
    }
  }

  const [openDialogIndex, setOpenDialogIndex] = useState<number | null>(null);

  return (
    <Card>
      <CardHeader className="text-xl font-bold">User Management</CardHeader>
      <CardContent>
        {!usersPage ? (
          <p>Loading users...</p>
        ) : (
          <div className="overflow-x-auto flex flex-col gap-5">
            <FilterBar />
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <HeaderButton
                    field="firstName"
                    label="First Name"
                    onSort={handleSort}
                    SortIcon={SortIcon}
                  />
                  <HeaderButton
                    field="lastName"
                    label="Last Name"
                    onSort={handleSort}
                    SortIcon={SortIcon}
                  />
                  <HeaderButton
                    field="userEmail"
                    label="Email"
                    onSort={handleSort}
                    SortIcon={SortIcon}
                  />
                  <HeaderButton
                    field="userRole"
                    label="Role"
                    onSort={handleSort}
                    SortIcon={SortIcon}
                  />
                  <HeaderButton
                    field="dateAccountCreated"
                    label="Created On"
                    onSort={handleSort}
                    SortIcon={SortIcon}
                  />
                  <HeaderButton
                    field="dateAccessUpdated"
                    label="Updated On"
                    onSort={handleSort}
                    SortIcon={SortIcon}
                  />
                  <th className="text-left p-2">Actions</th>
                </tr>
              </thead>

              <tbody>
                {sortedUsers.map((u, i) => (
                  <tr key={i} className="border-b hover:bg-muted/50">
                    <td className="p-1">{u.firstName}</td>
                    <td className="p-1">{u.lastName}</td>
                    <td className="p-1">{u.userEmail}</td>
                    <td className="p-1">{u.userRole}</td>
                    <td className="p-1">{new Date(u.dateAccountCreated).toLocaleString()}</td>
                    <td className="p-1">{new Date(u.dateAccessUpdated).toLocaleString()}</td>
                    <td className="p-1">
                      <Dialog
                        open={openDialogIndex === i}
                        onOpenChange={(v) => {
                          if (!v) setOpenDialogIndex(null);
                        }}
                      >
                        <Button onClick={() => setOpenDialogIndex(i)}>Edit</Button>
                        <DialogContent className="bg-card">
                          <DialogHeader>
                            <DialogTitle hidden>Edit User</DialogTitle>
                            <EditAdminForm
                              userInfo={u}
                              onSaved={() => {
                                toast.success("User updated successfully");
                                setOpenDialogIndex(null);
                                fetchUsers(page);
                              }}
                            />
                          </DialogHeader>
                        </DialogContent>
                      </Dialog>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-between mt-4">
              {/* PAGINATION */}
              <div className="flex gap-4">
                <Button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>
                  <ChevronLeft />
                  Previous
                </Button>

                <Button
                  onClick={() =>
                    setPage((p) => (usersPage && p + 1 < usersPage.totalPages ? p + 1 : p))
                  }
                  disabled={page + 1 >= usersPage.totalPages}
                >
                  Next
                  <ChevronRight />
                </Button>
              </div>
              <AddUserDialog />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Header button for user table
function HeaderButton({
  field,
  label,
  onSort,
  SortIcon,
}: {
  field: SortField;
  label: string;
  onSort: (f: SortField) => void;
  SortIcon: any;
}) {
  return (
    <th className="text-left p-2">
      <button
        onClick={() => onSort(field)}
        className="flex items-center gap-2 font-semibold hover:text-[#8B6EFF]"
      >
        {label}
        <SortIcon field={field} />
      </button>
    </th>
  );
}

export default AdminTable;
