import { CompanyData, Relationship } from "@/lib/types";
import { createContext, useContext, useState, ReactNode, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

type CompanyContextType = {
  selectedCompanyId: string | "DEFAULT";
  setSelectedCompany: (companyId: string) => void;
  companyData: CompanyData | null;
  setCompanyData: (companyId: string, companyData: CompanyData) => void;
  relationships: Relationship[];
  setRelationships: (relationships: Relationship[]) => void;
};

const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

export const CompanyProvider = ({
  children,
  initialData,
  defaultCompanyId = "DEFAULT",
  initialRelationships = [],
}: {
  children: ReactNode;
  initialData: Record<string, CompanyData>;
  defaultCompanyId: string | "DEFAULT";
  initialRelationships?: Relationship[];
}) => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Initialize state from URL if present, otherwise fallback to default
  const urlParamId = searchParams.get("supplierClientId");
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | "DEFAULT">(
    urlParamId || defaultCompanyId
  );

  const [data, setData] = useState<Record<string, CompanyData>>({});
  const [relationships, setRelationships] = useState<Relationship[]>(initialRelationships);

  // Change URL
  useEffect(() => {
    const idFromUrl = searchParams.get("supplierClientId") || "DEFAULT";
    if (idFromUrl !== selectedCompanyId) {
      setSelectedCompanyId(idFromUrl);
    }
  }, [searchParams]);

  // Handle invalid IDs
  useEffect(() => {
    if (relationships.length > 0 && selectedCompanyId !== "DEFAULT") {
      const isValid = relationships.some((rel) => rel.clientId === selectedCompanyId);
      if (!isValid) {
        setSelectedCompany("DEFAULT");
      }
    }
  }, [relationships, selectedCompanyId]);

  const setSelectedCompany = (companyId: string) => {
    setSelectedCompanyId(companyId);

    // Update URL query params
    setSearchParams(
      (prevParams) => {
        if (companyId === "DEFAULT") {
          prevParams.delete("supplierClientId");
        } else {
          prevParams.set("supplierClientId", companyId);
        }
        return prevParams;
      },
      { replace: true }
    );
  };

  const companyData = useMemo(() => {
    if (!selectedCompanyId) return null;
    return data[selectedCompanyId] || null;
  }, [selectedCompanyId, data]);

  const setCompanyData = (companyId: string, companyData: CompanyData) => {
    setData((prevData) => ({
      ...prevData,
      [companyId]: companyData,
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