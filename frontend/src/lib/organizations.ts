import { Relationship } from "@/lib/types";

const placeholderOrganizationIds = [
  "Mcdonalds",
  "Hilton",
  "Tesco",
  "WeWork",
  "US Army",
  "DCSA",
  "Adidas",
] as const;

const organizationDisplayNames: Record<string, string> = {
  "test-client-1": "Amazon",
};

export function getOrganizationDisplayName(organizationId: string | "DEFAULT") {
  if (organizationId === "DEFAULT") {
    return "All Organizations";
  }

  return organizationDisplayNames[organizationId] ?? organizationId;
}

export function getOrganizationOptions(relationships: Relationship[]) {
  const seenOrganizationIds = new Set<string>();

  return [...relationships.map((relationship) => relationship.clientId), ...placeholderOrganizationIds]
    .filter((organizationId) => {
      if (seenOrganizationIds.has(organizationId)) {
        return false;
      }

      seenOrganizationIds.add(organizationId);
      return true;
    });
}
