"use client";
import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { PaginatedUsersResponse, User } from "@/lib/types";
import { Button } from "@/components/ui/button";

const PAGE_SIZE = 30;

type SortField =
  | "firstName"
  | "lastName"
  | "userEmail"
  | "userRole"
  | "dateAccountCreated"
  | "dateAccessUpdated";

type SortOrder = "ascending" | "descending";

function generateMockUsers(count: number): User[] {
  const roles = ["ADMIN", "BASE", "INACTIVE"] as const;

  return Array.from({ length: count }, (_, i) => ({
    firstName: `First${i + 1}`,
    lastName: `Last${i + 1}`,
    userEmail: `user${i + 1}@example.com`,
    userRole: roles[i % roles.length],
    dateAccountCreated: `2024-01-${String((i % 28) + 1).padStart(2, "0")}`,
    dateAccessCreated: `2024-02-${String((i % 28) + 1).padStart(2, "0")}`,
    dateAccessUpdated: `2024-03-${String((i % 28) + 1).padStart(2, "0")}`,
  }));
}

const AdminTable = () => {
  const [usersPage, setUsersPage] = useState<PaginatedUsersResponse | null>(null);
  const [page, setPage] = useState(0);

  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>("ascending");

  // Mock data
  async function fetchUsers(pageNumber: number) {
    await new Promise((r) => setTimeout(r, 250)); // simulate delay

    const allUsers = generateMockUsers(62); // <-- create the dataset
    const start = pageNumber * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    const pageContent = allUsers.slice(start, end);

    const mock: PaginatedUsersResponse = {
      totalElements: allUsers.length,
      totalPages: Math.ceil(allUsers.length / PAGE_SIZE),
      size: PAGE_SIZE,
      number: pageNumber,
      first: pageNumber === 0,
      last: end >= allUsers.length,
      empty: pageContent.length === 0,
      content: pageContent,
    };

    setUsersPage(mock);
  }
  useEffect(() => {
    fetchUsers(page);
  }, [page]);

  // Sorting
  const sortedUsers = useMemo(() => {
    if (!usersPage) return [];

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

  return (
    <Card>
      <CardHeader className="text-xl">Users</CardHeader>
      <CardContent>
        {!usersPage ? (
          <p>Loading users...</p>
        ) : (
          <div className="overflow-x-auto">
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
                    <td className="p-2">{u.firstName}</td>
                    <td className="p-2">{u.lastName}</td>
                    <td className="p-2">{u.userEmail}</td>
                    <td className="p-2">{u.userRole}</td>
                    <td className="p-2">{u.dateAccountCreated}</td>
                    <td className="p-2">{u.dateAccessUpdated}</td>
                    <td className="p-2">
                      <Button>Edit</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* PAGINATION */}
            <div className="flex gap-4 mt-4">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="bg-[#8B6EFF] text-white px-3 py-1 border rounded disabled:opacity-50"
              >
                Previous
              </button>

              <button
                onClick={() =>
                  setPage((p) => (usersPage && p + 1 < usersPage.totalPages ? p + 1 : p))
                }
                disabled={page + 1 >= usersPage.totalPages}
                className="bg-[#8B6EFF] text-white px-3 py-1 border rounded disabled:opacity-50"
              >
                Next
              </button>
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
