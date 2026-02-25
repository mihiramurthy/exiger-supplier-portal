import { CompanyData, Relationship } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useMemo, useCallback } from "react";
import { fetchWithAuth } from "@/lib/utils/fetchWithAuth";
import { toast } from "sonner";

type CompanyContextType = {
  selectedCompanyId: string | "DEFAULT";
  setSelectedCompany: (companyId: string) => Promise<void>;
  companyData: CompanyData | null;
  setCompanyData: (companyId: string, companyData: CompanyData) => void;
  relationships: Relationship[];
  setRelationships: (relationships: Relationship[]) => void;
  isLoading: boolean;
};

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

const ENDPOINTS = {
  COMPANY_DETAILS: "/companies",
};

export const CompanyProvider = ({
  children,
  initialData = {},
  defaultCompanyId = "DEFAULT",
  initialRelationships = [],
}: {
  children: ReactNode;
  initialData?: Record<string, CompanyData>;
  defaultCompanyId?: string | "DEFAULT";
  initialRelationships?: Relationship[];
}) => {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | "DEFAULT">(defaultCompanyId);
  const [data, setData] = useState<Record<string, CompanyData>>(initialData);
  const [relationships, setRelationships] = useState<Relationship[]>(initialRelationships);
  const [isLoading, setIsLoading] = useState(false);

  const fetchCompanyDetails = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      const response = await fetchWithAuth<CompanyData>({
        path: `${ENDPOINTS.COMPANY_DETAILS}/${id}`,
      });
      setData((prev) => ({ ...prev, [id]: response }));
    } catch (error) {
      toast.error("Failed to load company details");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const setSelectedCompany = async (companyId: string) => {
    setSelectedCompanyId(companyId);
    if (companyId !== "DEFAULT" && !data[companyId]) {
      await fetchCompanyDetails(companyId);
    }
  };

  const companyData = useMemo(() => {
    if (selectedCompanyId === "DEFAULT") return null;
    return data[selectedCompanyId] || null;
  }, [selectedCompanyId, data]);

  const setCompanyData = (companyId: string, companyDetails: CompanyData) => {
    setData((prevData) => ({
      ...prevData,
      [companyId]: companyDetails,
    }));
  };

  return (
    <CompanyContext.Provider
      value={{
        selectedCompanyId,
        setSelectedCompany,
        companyData,
        setCompanyData,
        relationships,
        setRelationships,
        isLoading,
      }}
    >
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error("useCompany must be used within a CompanyProvider");
  }
  return context;
};
