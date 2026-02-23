import { useSearchParams } from "react-router-dom";
import { CompanyData, Relationship } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useMemo } from "react";

type CompanyContextType = {
  selectedCompanyId: string | "DEFAULT";
  setSelectedCompany: (companyId: string) => void;
  companyData: CompanyData | null;
  setCompanyData: (companyId: string, companyData: CompanyData) => void;
  relationships: Relationship[];
  setRelationships: (relationships: Relationship[]) => void;
};

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

export const CompanyProvider = ({ children, initialRelationships = [] }: {
  children: ReactNode;
  initialRelationships?: Relationship[]
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<Record<string, CompanyData>>({});
  const [relationships, setRelationships] = useState<Relationship[]>(initialRelationships);

  // Read from URL. "DEFAULT" if query is missing or invalid.
  const selectedCompanyId = searchParams.get("supplierClientId") || "DEFAULT";

  const setSelectedCompany = (companyId: string) => {
    const newParams = new URLSearchParams(searchParams);

    if (companyId === "DEFAULT" || !companyId) {
      newParams.delete("supplierClientId");
    } else {
      newParams.set("supplierClientId", companyId);
    }

    // Update URL
    setSearchParams(newParams);
  };

  const companyData = useMemo(() => {
    if (selectedCompanyId === "DEFAULT") return null;
    return data[selectedCompanyId] || null;
  }, [selectedCompanyId, data]);

  const setCompanyData = (companyId: string, companyData: CompanyData) => {
    setData((prevData) => ({ ...prevData, [companyId]: companyData }));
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
      }}
    >
      {children}
    </CompanyContext.Provider>
  );
};

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) throw new Error("useCompany must be used within a CompanyProvider");
  return context;
};