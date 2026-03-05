import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowUp, ArrowDown, ArrowUpDown, Funnel } from "lucide-react";
import { PaginatedUsersResponse, User } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { fetchWithAuth } from "@/lib/utils/fetchWithAuth";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PreviousButton, NextButton } from "@/components/ui/page-nav";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import EditAdminForm from "./EditAdminForm";
import { toast } from "sonner";
import { AddUserDialog } from "../auth/AddUserDialog";
import { FilterBar } from "../auth/FilterBar";

// Backend sort field mapping
type BackendSortField =
  | "userAccount.firstName"
  | "userAccount.lastName"
  | "userAccount.userEmail"
  | "userRole"
  | "dateCreated"
  | "dateUpdated";

type SortOrder = "asc" | "desc";

interface AdminTableProps {
  initialMeta: PaginatedUsersResponse;
  clientSupplierId: number;
}

interface FilterState {
  firstName: string;
  lastName: string;
  email: string;
  userRole: string | undefined;
  pageSize: number;
}

const AdminTable = ({ initialMeta, clientSupplierId }: AdminTableProps) => {
  const [usersPage, setUsersPage] = useState<PaginatedUsersResponse>(initialMeta);
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState<BackendSortField>("userAccount.userEmail");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    firstName: "",
    lastName: "",
    email: "",
    userRole: undefined,
    pageSize: 25,
  });
  const initialFilters: FilterState = {
    firstName: "",
    lastName: "",
    email: "",
    userRole: "",
    pageSize: filters.pageSize,
  };

  async function fetchUsers() {
    try {
      const params: Record<string, string | number> = {
        clientSupplierId,
        page,
        size: filters.pageSize,
        sort: `${sortField},${sortOrder}`,
      };

      // Add filters only if they have values
      if (filters.firstName) params.firstName = filters.firstName;
      if (filters.lastName) params.lastName = filters.lastName;
      if (filters.email) params.email = filters.email;
      if (filters.userRole) params.userRole = filters.userRole;

      const response = await fetchWithAuth<PaginatedUsersResponse>({
        path: "/admin/users",
        params,
      });
      setUsersPage(response);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast.error(error instanceof Error ? error.message : "Failed to fetch users");
    }
  }

  // Fetch users whenever page, sort, or filters change
  useEffect(() => {
    fetchUsers();
  }, [page, sortField, sortOrder, filters]);

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters({ ...newFilters, pageSize: filters.pageSize });
    setPage(0); // Reset to first page when filters change
  };

  const handlePageSizeChange = (value: string) => {
    const updatedFilters = { ...filters, pageSize: parseInt(value) };
    setFilters(updatedFilters);
    setPage(0);
  };

  // Map frontend field names to backend field names
  const fieldMapping: Record<string, BackendSortField> = {
    firstName: "userAccount.firstName",
    lastName: "userAccount.lastName",
    userEmail: "userAccount.userEmail",
    userRole: "userRole",
    dateAccountCreated: "dateCreated",
    dateAccessUpdated: "dateUpdated",
  };

  function handleSort(field: string) {
    const backendField = fieldMapping[field];

    if (sortField === backendField) {
      // Toggle sort order if clicking the same field
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      // Set new field with ascending order
      setSortField(backendField);
      setSortOrder("asc");
    }
    setPage(0); // Reset to first page when sorting changes
  }

  function SortIcon({ field }: { field: string }) {
    const backendField = fieldMapping[field];

    if (sortField !== backendField) {
      return <ArrowUpDown className="w-4 h-4 opacity-40" />;
    }

    return sortOrder === "asc" ? (
      <ArrowUp className="w-4 h-4" />
    ) : (
      <ArrowDown className="w-4 h-4" />
    );
  }

  const [openDialogIndex, setOpenDialogIndex] = useState<number | null>(null);
  const filterFields: Record<string, string> = {
    // fields by which we filter, mapped to an appropriate label
    firstName: "First Name",
    lastName: "Last Name",
    userEmail: "Email",
    userRole: "Role",
    dateAccountCreated: "Created On",
    dateAccessUpdated: "Updated On",
  };

  const [filterBarActive, setFilterBarActive] = useState(true);

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <h2 className="text-3xl font-semibold">User Management</h2>
        <div className="flex items-center gap-2">
          {/* Filter Button */}
          <button
          className="flex items-center justify-center rounded-md border border-border bg-background p-2 text-muted-foreground hover:bg-primary/20 dark:hover:bg-primary/8 transition-colors"
          title="Filters"
          onClick={() => {
            setFilterBarActive(!filterBarActive);
            setFilters(initialFilters);
            }}>
          <Funnel className="h-4 w-4" />
          </button>
          {/* Add New User Button */}
          <Button onClick={() => setIsAddUserOpen(true)}>Add New User</Button>
          <AddUserDialog
            isOpen={isAddUserOpen}
            onClose={() => setIsAddUserOpen(false)}
            onSuccess={fetchUsers}
          />
        </div>
      </CardHeader>
      <CardContent>
        {!usersPage ? (
          <p>Loading users...</p>
        ) : (
          <div className="overflow-x-auto flex flex-col gap-5">
            {filterBarActive && (
              <FilterBar
                clientSupplierId={clientSupplierId}
                onFiltersChange={handleFiltersChange}
                pageSize={filters.pageSize}
              />
            )}

            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  {Object.entries(filterFields).map(([field, label]) => (
                    <HeaderButton
                      key={field}
                      field={field}
                      label={label}
                      onSort={handleSort}
                      SortIcon={SortIcon}
                    />
                  ))}
                  <th className="text-left p-2">Actions</th>
                </tr>
              </thead>

              <tbody>
                {usersPage.content?.map((u, i) => (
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
                        <Button className = "h-7" onClick={() => setOpenDialogIndex(i)}>EDIT</Button>
                        <DialogContent className="bg-card">
                          <DialogHeader>
                            <DialogTitle hidden>Edit User</DialogTitle>
                            <EditAdminForm
                              userInfo={u}
                              onSaved={() => {
                                toast.success("User updated successfully");
                                setOpenDialogIndex(null);
                                fetchUsers();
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

            {/* PAGINATION */}
            <div className="flex items-center justify-between">
              {/* Spacer to balance the right side */}
              <div className="flex-1" />

              {/* Page navigation*/}
              <div className="flex items-center gap-4">
                <PreviousButton
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                />
                <div className="text-sm text-muted-foreground whitespace-nowrap">
                  Page {page + 1} of {usersPage.totalPages} ({usersPage.totalElements} total{" "}
                  {usersPage.totalElements > 1 ? "users" : "user"})
                </div>
                <NextButton
                  onClick={() =>
                    setPage((p) => (usersPage && p + 1 < usersPage.totalPages ? p + 1 : p))
                  }
                  disabled={page + 1 >= usersPage.totalPages}
                />
              </div>

              {/* Results per page dropdown selector */}
              <div className="flex flex-1 items-center gap-2 justify-end">
                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  Results per page:
                </span>
                <Select value={filters.pageSize.toString()} onValueChange={handlePageSizeChange}>
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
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
  field: string;
  label: string;
  onSort: (f: string) => void;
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
