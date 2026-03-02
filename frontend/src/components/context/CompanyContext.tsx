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
  initialData = {},
  defaultCompanyId = "DEFAULT",
  initialRelationships = [],
}: {
  children: ReactNode;
  initialData?: Record<string, CompanyData>;
  defaultCompanyId: string | "DEFAULT";
  initialRelationships?: Relationship[];
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<Record<string, CompanyData>>(initialData);
  const [relationships, setRelationships] = useState<Relationship[]>(initialRelationships);

  // Get ID from URL
  const urlIdRaw = searchParams.get("supplierClientId");

  // Validate against relationships (converting URL string to number for comparison)
  const validatedId = useMemo(() => {
    if (!urlIdRaw) return defaultCompanyId;

    const exists = relationships.some(
      (rel) => rel.clientSupplierId.toString() === urlIdRaw
    );

    return exists ? urlIdRaw : defaultCompanyId;
  }, [urlIdRaw, relationships, defaultCompanyId]);

  // Use the validated ID for the app state
  const selectedCompanyId = validatedId;

  // If URL has an invalid ID, remove it
  useEffect(() => {
    if (urlIdRaw && validatedId === defaultCompanyId && relationships.length > 0) {
      setSearchParams((prev) => {
        prev.delete("supplierClientId");
        return prev;
      }, { replace: true });
    }
  }, [urlIdRaw, validatedId, defaultCompanyId, relationships, setSearchParams]);

  const setSelectedCompany = (id: string) => {
    setSearchParams((prev) => {
      if (id === defaultCompanyId) {
        prev.delete("supplierClientId");
      } else {
        prev.set("supplierClientId", id);
      }
      return prev;
    });
  };

  const companyData = useMemo(() => {
    if (selectedCompanyId === defaultCompanyId) return null;
    return data[selectedCompanyId] || null;
  }, [selectedCompanyId, data, defaultCompanyId]);

  const setCompanyData = (id: string, companyData: CompanyData) => {
    setData((prev) => ({ ...prev, [id]: companyData }));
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
  if (!context) throw new Error("useCompany must be used within CompanyProvider");
  return context;
};