export type WorkspaceRole = "ADMIN" | "MAKER" | "VIEWER";

export const workspaceRoleOptions: Array<{ value: WorkspaceRole; label: string }> = [
  { value: "ADMIN", label: "Admin (Full Access)" },
  { value: "MAKER", label: "Contributor (Create and Modify)" },
  { value: "VIEWER", label: "Viewer (Read only)" },
];

export function getWorkspaceRoleName(role: WorkspaceRole) {
  if (role === "ADMIN") {
    return "Admin";
  }

  if (role === "MAKER") {
    return "Contributor";
  }

  return "Viewer";
}

export function getWorkspaceRoleLabel(role: WorkspaceRole) {
  return workspaceRoleOptions.find((option) => option.value === role)?.label ?? role;
}

export function normalizeAccountRoleLabel(value: string | null | undefined) {
  const normalizedValue = value?.trim().toLowerCase();

  if (!normalizedValue) {
    return "Contributor (Create and Modify)";
  }

  if (
    normalizedValue === "admin" ||
    normalizedValue === "admin (full access)" ||
    normalizedValue === "admin - full access"
  ) {
    return "Admin (Full Access)";
  }

  if (
    normalizedValue === "maker" ||
    normalizedValue === "maker (create and modify)" ||
    normalizedValue === "maker - create & modify" ||
    normalizedValue === "contributor" ||
    normalizedValue === "contributor (create and modify)"
  ) {
    return "Contributor (Create and Modify)";
  }

  if (
    normalizedValue === "viewer" ||
    normalizedValue === "viewer (read only)" ||
    normalizedValue === "viewer - read only"
  ) {
    return "Viewer (Read only)";
  }

  return value?.trim() ?? "Contributor (Create and Modify)";
}
