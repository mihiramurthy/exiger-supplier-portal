import type { RiskLevel } from "@/components/ui/risk-badge";

export type { RiskLevel };

export type ClientUsage = {
    clientId: string;
    clientName: string;
    //url to the clients logo image
    clientLogoUrl?: string;
    //products this client uses the part for
    products: string[];
    //per-client risk ratings
    risk: RiskLevel;
    supplierRisk: RiskLevel;
};

//human readable part / SKU identifier shown in the ID search
export type ProductRow = {
    id: string;
    partId: string;
    partComponent: string;
    type: string;
    clients: ClientUsage[];
    risk: RiskLevel;
    supplierRisk: RiskLevel;
};

export type SortField =
    | "partComponent"
    | "type"
    | "clients"
    | "products"
    | "risk"
    | "supplierRisk";

export type SortOrder = "ascending" | "descending" | null;

export type ClientSortField = "clientName" | "products" | "risk" | "supplierRisk";

export const RISK_ORDER: Record<RiskLevel, number> = {
    None: 0,
    Low: 1,
    Medium: 2,
    High: 3,
};
