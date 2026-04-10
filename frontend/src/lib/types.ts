export interface FetchWithAuthOptions {
  path: string;
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
}

export type FetchResult<T> = { ok: true; data: T } | { ok: false; error: string };

export type CompanyData = {
  coreData: CoreData;
  tasks: Task[];
  orders: Order[];
  lastFetched: string;
};

/**
 * Core data about a company such as name and logo
 */
export type CoreData = {
  companyName: string;
  companyID: string;
  logoUrl?: string;
};

/**
 * A task the user has been assigned
 * TODO: Expand as needed
 */
export type Task = {
  id: string;
  title: string;
  status: "not-started" | "completed" | "in-progress";
};

/**
 * Order information
 * TODO: Expand as needed
 */
export type Order = {
  id: string;
  title: string;
  description: string;
  details: {
    customerId: string;
    deliveryDate: "pending" | Date;
    shipVia: string;
    terms: string; // Might need to be a link to terms document - TBD
    orderNumber: string;
    itemName: string;
  };
  priceBreakdown: {
    price: number;
    quantity: number;
    total: number;
  };
  notes: string;
  approvalStatus: "pending" | "approved";
};

// the types below are from Exiger's API documentation
// TODO: improve the docs here based off of Exiger API docs

export type Relationship = {
  id: number;
  clientSupplierId: number;
  clientId: string;
  clientName: string;
  supplierId: string;
  supplierName: string;
  supplierStatus: "INVITED" | "ONBOARDING" | "APPROVED";
  userEmail: string;
  userRole: "BASE" | "ADMIN" | "DEACTIVATED";
};

export type ThirdPartyData = {
  // individual-level details
  email: string;
  employer: string;

  // company-level details
  id: number;
  name: string;
  insightScore: string;
  ddiqScore: "Low" | "Medium" | "High" | "Pending";
  insightScoreValue: number | null;
  website: string;
  exigerId: string;
  thirdPartyId: number;
  thirdPartyType: string;
  clientAccountId: number;
  relationshipStatus: RelationshipStatus;
  alternateNames: string[];
  corporateRegistrationNumber: string;
  address: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  dateUpdated: string;
  requestorFullName: string;
  requestorEmail: string;
  submissionType?: string;
};

// Possible values RelationshipStatus could have based off of Exiger API docs
export type RelationshipStatus =
  | "AcceptedWithSanctions"
  | "Approved"
  | "ApprovedPreDD"
  | "ApprovedWithConditions"
  | "ApprovedWithException"
  | "ApprovedWithRemediation"
  | "Denied"
  | "DeniedPreDD"
  | "DoNotUse"
  | "Duplicate"
  | "EscalatedForReview"
  | "Expired"
  | "IDDAmber"
  | "IDDBlack"
  | "IDDGreen"
  | "IDDRed"
  | "Inactive"
  | "Incomplete"
  | "NotApproved"
  | "OneTimeApproval"
  | "Pending"
  | "PendingApproval"
  | "PendingFollowingEscalation"
  | "PendingReapproval"
  | "PendingRefresh"
  | "PendingTermination"
  | "PreApproved"
  | "QuestionnaireOutstanding"
  | "RefreshPending"
  | "Rejected"
  | "Suspended"
  | "SuspendedUnderInvestigation"
  | "Terminated"
  | "UnderReview"
  | "Withdrawn";

export interface User {
  userEmail: string;
  firstName: string;
  lastName: string;
  userRole: "ADMIN" | "BASE" | "DEACTIVATED";
  dateAccountCreated: string;
  dateAccessCreated: string;
  dateAccessUpdated: string;
  userAccessId?: number;
  clientSupplierId?: number;
}

export type PaginatedUsersResponse = {
  totalElements: number;
  totalPages: number;
  size: number;
  content: User[];
  number: number; // current page index (0-based)
  first: boolean;
  last: boolean;
  empty: boolean;
};
