import { Relationship } from "@/lib/types";

export type OrganizationRecord = {
  id: string;
  optionId: string;
  name: string;
  legalName: string;
  country: string;
  website: string;
  industry: string;
  headquarters: string;
  yearEstablished: string;
  employees: string;
  typeLabel: string;
  supplierId: string;
  exigerId: string;
  dateAdded: string;
  lastUpdated: string;
  relationshipStatus: string;
  relationshipStatusTone: "amber" | "blue" | "green" | "slate";
  relationshipReason: string;
  annualContractValue: string;
  relationshipSince: string;
  primaryContact: {
    name: string;
    email: string;
    phone: string;
  };
  executives: {
    ceo: string;
    cfo: string;
  };
  productName: string;
  productCategory: string;
  aliases?: string[];
};

const primaryOrganizations: OrganizationRecord[] = [
  {
    id: "amazon",
    optionId: "test-client-1",
    name: "Amazon",
    legalName: "Amazon.com, Inc.",
    country: "United States",
    website: "https://www.amazon.com",
    industry: "Technology & Retail",
    headquarters: "Seattle, Washington, United States",
    yearEstablished: "1994-07-05",
    employees: "~1,525,000",
    typeLabel: "Marketplace",
    supplierId: "ORG-AMZ",
    exigerId: "EXG-1001",
    dateAdded: "Mar 24, 2026",
    lastUpdated: "Mar 24, 2026, 02:34 PM",
    relationshipStatus: "Active",
    relationshipStatusTone: "green",
    relationshipReason: "Strategic commerce and fulfillment relationship",
    annualContractValue: "$520.0M",
    relationshipSince: "2017-06-12",
    primaryContact: {
      name: "Emily Watson",
      email: "emily.watson@amazon.com",
      phone: "+1-206-555-0101",
    },
    executives: {
      ceo: "Andy Jassy",
      cfo: "Brian Olsavsky",
    },
    productName: "Fulfillment Services",
    productCategory: "Retail Operations",
    aliases: ["Amazon"],
  },
  {
    id: "mcdonalds",
    optionId: "Mcdonalds",
    name: "Mcdonalds",
    legalName: "McDonald's Corporation",
    country: "United States",
    website: "https://www.mcdonalds.com",
    industry: "Food Service",
    headquarters: "Chicago, Illinois, United States",
    yearEstablished: "1955-04-15",
    employees: "~150,000",
    typeLabel: "Restaurant",
    supplierId: "ORG-MCD",
    exigerId: "EXG-1002",
    dateAdded: "Mar 18, 2026",
    lastUpdated: "Mar 23, 2026, 11:10 AM",
    relationshipStatus: "In Review",
    relationshipStatusTone: "blue",
    relationshipReason: "Ongoing supplier and franchise oversight",
    annualContractValue: "$185.0M",
    relationshipSince: "2019-01-08",
    primaryContact: {
      name: "James Carter",
      email: "james.carter@mcdonalds.com",
      phone: "+1-312-555-0102",
    },
    executives: {
      ceo: "Chris Kempczinski",
      cfo: "Ian Borden",
    },
    productName: "Store Packaging",
    productCategory: "Food Service",
    aliases: ["McDonalds"],
  },
  {
    id: "hilton",
    optionId: "Hilton",
    name: "Hilton",
    legalName: "Hilton Worldwide Holdings Inc.",
    country: "United States",
    website: "https://www.hilton.com",
    industry: "Hospitality",
    headquarters: "McLean, Virginia, United States",
    yearEstablished: "1919-05-31",
    employees: "~181,000",
    typeLabel: "Hospitality",
    supplierId: "ORG-HLT",
    exigerId: "EXG-1003",
    dateAdded: "Mar 20, 2026",
    lastUpdated: "Mar 24, 2026, 09:45 AM",
    relationshipStatus: "In Onboarding",
    relationshipStatusTone: "amber",
    relationshipReason: "Pending onboarding approvals and data intake",
    annualContractValue: "$210.0M",
    relationshipSince: "2020-02-14",
    primaryContact: {
      name: "Sarah Connors",
      email: "sarah.connors@hilton.com",
      phone: "+1-703-555-0103",
    },
    executives: {
      ceo: "Christopher Nassetta",
      cfo: "Kevin Jacobs",
    },
    productName: "Guest Operations Platform",
    productCategory: "Hospitality Tech",
  },
  {
    id: "tesco",
    optionId: "Tesco",
    name: "Tesco",
    legalName: "Tesco PLC",
    country: "United Kingdom",
    website: "https://www.tesco.com",
    industry: "Retail",
    headquarters: "Welwyn Garden City, England",
    yearEstablished: "1919-01-01",
    employees: "~336,000",
    typeLabel: "Retailer",
    supplierId: "ORG-TSC",
    exigerId: "EXG-1004",
    dateAdded: "Mar 16, 2026",
    lastUpdated: "Mar 23, 2026, 04:20 PM",
    relationshipStatus: "Active",
    relationshipStatusTone: "green",
    relationshipReason: "Active sourcing and logistics relationship",
    annualContractValue: "$160.0M",
    relationshipSince: "2018-10-03",
    primaryContact: {
      name: "Olivia Reed",
      email: "olivia.reed@tesco.com",
      phone: "+44-20-5550-0104",
    },
    executives: {
      ceo: "Ken Murphy",
      cfo: "Imran Nawaz",
    },
    productName: "Distribution Services",
    productCategory: "Retail Logistics",
  },
  {
    id: "wework",
    optionId: "WeWork",
    name: "WeWork",
    legalName: "WeWork Companies LLC",
    country: "United States",
    website: "https://www.wework.com",
    industry: "Flexible Workspace",
    headquarters: "New York, New York, United States",
    yearEstablished: "2010-01-01",
    employees: "~2,900",
    typeLabel: "Workspace",
    supplierId: "ORG-WWK",
    exigerId: "EXG-1005",
    dateAdded: "Mar 12, 2026",
    lastUpdated: "Mar 22, 2026, 05:55 PM",
    relationshipStatus: "Pending",
    relationshipStatusTone: "slate",
    relationshipReason: "Awaiting commercial sign-off and compliance review",
    annualContractValue: "$42.0M",
    relationshipSince: "2021-07-09",
    primaryContact: {
      name: "Michael Turner",
      email: "michael.turner@wework.com",
      phone: "+1-646-555-0105",
    },
    executives: {
      ceo: "John Santora",
      cfo: "Amit Diwan",
    },
    productName: "Workspace Services",
    productCategory: "Facilities",
  },
  {
    id: "us-army",
    optionId: "US Army",
    name: "US Army",
    legalName: "United States Army",
    country: "United States",
    website: "https://www.army.mil",
    industry: "Government",
    headquarters: "Washington, D.C., United States",
    yearEstablished: "1775-06-14",
    employees: "~452,000",
    typeLabel: "Government",
    supplierId: "ORG-USA",
    exigerId: "EXG-1006",
    dateAdded: "Mar 10, 2026",
    lastUpdated: "Mar 21, 2026, 01:15 PM",
    relationshipStatus: "Active",
    relationshipStatusTone: "green",
    relationshipReason: "Established defense and operational relationship",
    annualContractValue: "$300.0M",
    relationshipSince: "2016-04-20",
    primaryContact: {
      name: "David Brooks",
      email: "david.brooks@army.mil",
      phone: "+1-202-555-0106",
    },
    executives: {
      ceo: "Army Leadership",
      cfo: "Finance Office",
    },
    productName: "Operational Support Services",
    productCategory: "Government Services",
  },
  {
    id: "dcsa",
    optionId: "DCSA",
    name: "DCSA",
    legalName: "Defense Counterintelligence and Security Agency",
    country: "United States",
    website: "https://www.dcsa.mil",
    industry: "Government Security",
    headquarters: "Quantico, Virginia, United States",
    yearEstablished: "2019-01-01",
    employees: "~12,000",
    typeLabel: "Agency",
    supplierId: "ORG-DCSA",
    exigerId: "EXG-1007",
    dateAdded: "Mar 09, 2026",
    lastUpdated: "Mar 20, 2026, 10:05 AM",
    relationshipStatus: "In Review",
    relationshipStatusTone: "blue",
    relationshipReason: "Security review and access validation in progress",
    annualContractValue: "$88.0M",
    relationshipSince: "2022-05-16",
    primaryContact: {
      name: "Laura Simmons",
      email: "laura.simmons@dcsa.mil",
      phone: "+1-571-555-0107",
    },
    executives: {
      ceo: "DCSA Leadership",
      cfo: "Program Finance Office",
    },
    productName: "Security Compliance Services",
    productCategory: "Government Security",
  },
  {
    id: "adidas",
    optionId: "Adidas",
    name: "Adidas",
    legalName: "adidas AG",
    country: "Germany",
    website: "https://www.adidas.com",
    industry: "Apparel",
    headquarters: "Herzogenaurach, Bavaria, Germany",
    yearEstablished: "1949-08-18",
    employees: "~59,000",
    typeLabel: "Brand",
    supplierId: "ORG-ADI",
    exigerId: "EXG-1008",
    dateAdded: "Mar 14, 2026",
    lastUpdated: "Mar 24, 2026, 08:15 AM",
    relationshipStatus: "Active",
    relationshipStatusTone: "green",
    relationshipReason: "Active distribution and logistics relationship",
    annualContractValue: "$140.0M",
    relationshipSince: "2018-03-15",
    primaryContact: {
      name: "Nina Keller",
      email: "nina.keller@adidas.com",
      phone: "+49-9132-555-0108",
    },
    executives: {
      ceo: "Bjørn Gulden",
      cfo: "Harm Ohlmeyer",
    },
    productName: "Logistics Network Services",
    productCategory: "Consumer Goods",
  },
];

const seededOrganizationNames = [
  "Credit Suisse Group",
  "BMO Harris, NA",
  "Goldman Sachs",
  "Groszko Enterprises",
  "BNP Paribas USA",
  "Sony records",
  "We are Toys",
  "J.P. Morgan",
  "Marsh & McLennan Co.",
  "Centerbridge Partners LP",
  "Doubleline LLC",
  "NBCU",
  "Pfizer",
  "Axel Inc",
  "UIP",
  "Google",
  "Virgin Trains",
  "KPMG",
  "Coach",
  "IHG",
  "Tullow Oil",
  "Bristow Group",
  "SOS International LLC",
  "Mott Macdonald",
  "Bruker",
  "Volkswagen AG",
  "Burger King Deutschland GmbH",
  "Terumo Europe",
  "PSG",
  "PSA",
  "Louvre Group Hotels",
  "Carlson Wagonlit Travel",
  "Antonio Third Party",
  "Green Plains Inc",
  "Port Authority of NY/NJ",
  "Aon Global",
  "Bourbon Offshore",
  "ATPI - Parent",
  "Lafarge Holcin",
  "NFL",
  "Dassault Systemes",
  "AMEC Foster Wheeler",
] as const;

const generatedRelationshipStates = [
  {
    relationshipStatus: "Active",
    relationshipStatusTone: "green" as const,
    relationshipReason: "Active supplier relationship with current operational coverage.",
  },
  {
    relationshipStatus: "In Review",
    relationshipStatusTone: "blue" as const,
    relationshipReason: "Profile review and due diligence are in progress.",
  },
  {
    relationshipStatus: "Pending",
    relationshipStatusTone: "slate" as const,
    relationshipReason: "Awaiting onboarding approval and vendor documentation.",
  },
  {
    relationshipStatus: "In Onboarding",
    relationshipStatusTone: "amber" as const,
    relationshipReason: "Commercial and compliance onboarding steps are underway.",
  },
];

function getOrganizationOptionId(name: string) {
  return name
    .toLowerCase()
    .replaceAll("&", " and ")
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/(^-+|-+$)/g, "");
}

function buildSeedOrganization(name: string, index: number): OrganizationRecord {
  const optionId = getOrganizationOptionId(name);
  const relationshipState = generatedRelationshipStates[index % generatedRelationshipStates.length];
  const contactSlug = optionId.replaceAll("-", ".");
  const contractValue = 35 + index * 4.5;
  const employeeEstimate = 18000 + index * 6200;

  return {
    id: optionId,
    optionId,
    name,
    legalName: name,
    country: "Global",
    website: `https://example.com/organizations/${optionId}`,
    industry: "Enterprise Services",
    headquarters: "Global HQ",
    yearEstablished: `${1985 + (index % 25)}-01-01`,
    employees: `~${employeeEstimate.toLocaleString()}`,
    typeLabel: "Organization",
    supplierId: `ORG-${optionId.replaceAll("-", "").toUpperCase().slice(0, 8)}`,
    exigerId: `EXG-${2000 + index}`,
    dateAdded: "Mar 27, 2026",
    lastUpdated: "Mar 27, 2026, 06:00 PM",
    relationshipStatus: relationshipState.relationshipStatus,
    relationshipStatusTone: relationshipState.relationshipStatusTone,
    relationshipReason: relationshipState.relationshipReason,
    annualContractValue: `$${contractValue.toFixed(1)}M`,
    relationshipSince: `${2016 + (index % 8)}-01-15`,
    primaryContact: {
      name: `${name} Partnerships`,
      email: `${contactSlug}@example.com`,
      phone: `+1-555-01${String(index).padStart(2, "0")}`,
    },
    executives: {
      ceo: "Not Provided",
      cfo: "Not Provided",
    },
    productName: "Enterprise Supplier Services",
    productCategory: "Third-Party Services",
    aliases: [name],
  };
}

export const organizationDirectory: OrganizationRecord[] = [
  ...primaryOrganizations,
  ...seededOrganizationNames.map((name, index) => buildSeedOrganization(name, index)),
];

const organizationLookup = new Map<string, OrganizationRecord>();

for (const organization of organizationDirectory) {
  organizationLookup.set(organization.id, organization);
  organizationLookup.set(organization.optionId, organization);
  organizationLookup.set(organization.name, organization);

  for (const alias of organization.aliases ?? []) {
    organizationLookup.set(alias, organization);
  }
}

export function getOrganizationDisplayName(organizationId: string | "DEFAULT") {
  if (organizationId === "DEFAULT") {
    return "All Organizations";
  }

  return organizationLookup.get(organizationId)?.name ?? organizationId;
}

export function getOrganizationOptions(relationships: Relationship[]) {
  const seenOrganizationIds = new Set<string>();

  return [
    ...relationships.map((relationship) => relationship.clientId),
    ...organizationDirectory.map((organization) => organization.optionId),
  ].filter((organizationId) => {
    if (seenOrganizationIds.has(organizationId)) {
      return false;
    }

    seenOrganizationIds.add(organizationId);
    return true;
  });
}

export function getOrganizationById(organizationId: string) {
  return (
    organizationLookup.get(organizationId) ??
    organizationLookup.get(decodeURIComponent(organizationId))
  );
}

export function getOrganizationByRouteId(routeId: string) {
  return getOrganizationById(routeId) ?? organizationDirectory[0];
}

export function getOrganizationManageHref(organizationId: string) {
  const organization = getOrganizationById(organizationId);
  const routeId = organization?.id ?? organizationId;

  return `/manage/organizations/${encodeURIComponent(routeId)}`;
}
