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

export type Relationship = {
  id: number;
<<<<<<< HEAD
  clientId: string;
  supplierId: string;
  status: "INVITED" | "ONBOARDED" | "APPROVED";
  supplierName: string;
};

<<<<<<< HEAD
export type PermissionResponse = {
  id: number;
=======
>>>>>>> 349302e0b11fdf1fa19a2aabfa7b03ece2db9013
  clientSupplierId: number;
  clientId: string;
  supplierId: string;
  supplierName: string;
  supplierStatus: "INVITED" | "ONBOARDING" | "APPROVED";
  userEmail: string;
<<<<<<< HEAD
  userRole: "BASE" | "ADMIN"
}
=======
=======
  userRole: "BASE" | "ADMIN" | "INACTIVE";
};

>>>>>>> 349302e0b11fdf1fa19a2aabfa7b03ece2db9013
export type ThirdPartyData = {
  // individual-level details
  email: string;
  employer: string;

  // company-level details
  website: string;
  exigerId: string;
  thirdPartyId: number;
  name: string;
  thirdPartyType: string;
  clientAccountId: number;
  relationshipStatus: RelationshipStatus;
};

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
  userRole: "ADMIN" | "BASE" | "INACTIVE";
  dateAccountCreated: string;
  dateAccessCreated: string;
  dateAccessUpdated: string;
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
<<<<<<< HEAD
>>>>>>> 9f62006d3536cf3b52f0a7d18d4ad7ca7ef33925
=======
>>>>>>> 349302e0b11fdf1fa19a2aabfa7b03ece2db9013
