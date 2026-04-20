export interface FetchWithAuthOptions {
  path: string;
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
}

export type FetchResult<T> = 
  | { ok: true; data: T } 
  | { ok: false; error: string };


export type CompanyData = {
  coreData: CoreData;
  tasks: Task[];
  orders: Order[];
  lastFetched: string;
};

export type CoreData = {
  companyName: string;
  companyID: string;
  logoUrl?: string;
};

export type Relationship = {
  id: number;
  clientSupplierId: number;
  clientId: string;
  supplierId: string;
  supplierName: string;
  supplierStatus: "INVITED" | "ONBOARDING" | "APPROVED";
  userEmail: string;
  userRole: "BASE" | "ADMIN" | "INACTIVE";
  createdAt?: string; 
  updatedAt?: string;
};

export interface User {
  userEmail: string;
  firstName: string;
  lastName: string;
  userRole: "ADMIN" | "BASE" | "INACTIVE";
  dateAccountCreated: string;
  dateAccessCreated: string;
  dateAccessUpdated: string;
  userAccessId?: number;
  clientSupplierId?: number;
}

export type PaginatedUsersResponse = {
  content: User[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number; 
  first: boolean;
  last: boolean;
  empty: boolean;
};


export type Task = {
  id: string;
  title: string;
  status: "not-started" | "completed" | "in-progress";
  dueDate?: string;
  description?: string;
};

export type Order = {
  id: string;
  title: string;
  description: string;
  details: {
    customerId: string;
    deliveryDate: "pending" | string; // Date strings from JSON
    shipVia: string;
    terms: string; 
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

export type RelationshipStatus =
  | "AcceptedWithSanctions" | "Approved" | "ApprovedPreDD" | "Denied" 
  | "Incomplete" | "Pending" | "UnderReview" | "Withdrawn"; 

export type ThirdPartyData = {
  email: string;
  employer: string;
  id: number;
  name: string;
  insightScore: string;
  ddiqScore: "Low" | "Medium" | "High" | "Pending";
  insightScoreValue: number | null;
  website: string;
  exigerId: string;
  thirdPartyId: number;
  address: string;
  city: string;
  region: string;
  country: string;
  dateUpdated: string;
};