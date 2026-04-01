import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCompany } from "@/components/context/CompanyContext";
import { ChevronDown, ChevronRight, Filter } from "lucide-react";

type RiskLevel = "Low" | "Medium" | "High" | "Critical";

interface ClientProduct {
  clientName: string;
  madeProduct: string;
}

interface Product {
  id: string;
  name: string;
  type: string;
  clientCount: number;
  productCount: number;
  risk: RiskLevel;
  clients: ClientProduct[];
}

const mockProducts: Product[] = [
  { id: "1", name: "Front Pocket", type: "Metal", clientCount: 3, productCount: 5, risk: "High", clients: [{ clientName: "Hilton", madeProduct: "Luggage" }, { clientName: "Tesco", madeProduct: "Backpack" }, { clientName: "McDonald's", madeProduct: "Carrying Case" }] },
  { id: "2", name: "Zipper", type: "Nylon", clientCount: 3, productCount: 5, risk: "High", clients: [{ clientName: "Hilton", madeProduct: "Purse" }, { clientName: "Tesco", madeProduct: "Backpack" }, { clientName: "McDonald's", madeProduct: "Jacket" }] },
  { id: "3", name: "Sheet", type: "Cotton", clientCount: 2, productCount: 3, risk: "Low", clients: [{ clientName: "Hilton", madeProduct: "Bed sheet" }, { clientName: "Tesco", madeProduct: "Pillowcase" }] },
  { id: "4", name: "Pillow", type: "Foam", clientCount: 2, productCount: 4, risk: "High", clients: [{ clientName: "Hilton", madeProduct: "Pillowcase" }, { clientName: "McDonald's", madeProduct: "Cushion" }] },
  { id: "5", name: "Button", type: "Plastic", clientCount: 1, productCount: 2, risk: "Low", clients: [{ clientName: "Tesco", madeProduct: "Shirt" }] },
  { id: "6", name: "Strap", type: "Leather", clientCount: 3, productCount: 6, risk: "Medium", clients: [{ clientName: "Hilton", madeProduct: "Bag" }, { clientName: "Tesco", madeProduct: "Watch Band" }, { clientName: "McDonald's", madeProduct: "Belt" }] },
];

const riskLevelStyles: Record<RiskLevel, string> = {
  Low: "text-green-500",
  Medium: "text-yellow-500",
  High: "text-red-500",
  Critical: "text-red-700",
};

const riskDotStyles: Record<RiskLevel, string> = {
  Low: "bg-green-500",
  Medium: "bg-yellow-500",
  High: "bg-red-500",
  Critical: "bg-red-700",
};

const riskLevels: RiskLevel[] = ["Low", "Medium", "High", "Critical"];

export default function ProductTable() {
  const { selectedCompanyId, setSelectedCompany, relationships } = useCompany();
  const navigate = useNavigate();
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedRisk, setSelectedRisk] = useState<RiskLevel | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [expandedClients, setExpandedClients] = useState<Set<string>>(new Set());

  const handleClientChange = async (companyId: string) => {
    await setSelectedCompany(companyId);
    navigate("/dashboard");
  };

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        setExpandedClients((prevClients) => {
          const nextClients = new Set(prevClients);
          mockProducts.find((p) => p.id === id)?.clients.forEach((_, i) => nextClients.delete(`${id}-${i}`));
          return nextClients;
        });
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleClient = (key: string) => {
    setExpandedClients((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const filteredProducts = selectedRisk ? mockProducts.filter((p) => p.risk === selectedRisk) : mockProducts;

  return (
    <div className="flex h-full w-full flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold tracking-tight">Product Catalog</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select className="appearance-none rounded-lg border border-border bg-background px-5 py-3 pr-10 text-base font-medium text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer" value={selectedCompanyId} onChange={(e) => handleClientChange(e.target.value)}>
              <option value="DEFAULT">All Customers</option>
              {relationships.map((r) => (<option key={r.clientId} value={r.clientId}>{r.supplierName}</option>))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          </div>
          <div className="relative">
            <button onClick={() => setFilterOpen((prev) => !prev)} className="flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-3 text-base font-medium text-foreground shadow-sm hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary">
              <Filter className="h-5 w-5" />
              {selectedRisk ? `Risk: ${selectedRisk}` : "Filter by Risk"}
              <ChevronDown className={`h-4 w-4 transition-transform ${filterOpen ? "rotate-180" : ""}`} />
            </button>
            {filterOpen && (
              <div className="absolute right-0 z-50 mt-2 w-48 rounded-lg border border-border bg-background shadow-lg overflow-hidden">
                <button onClick={() => { setSelectedRisk(null); setFilterOpen(false); }} className={`w-full px-4 py-3 text-left text-base hover:bg-muted transition-colors ${selectedRisk === null ? "font-semibold text-primary" : ""}`}>All Risk Levels</button>
                {riskLevels.map((level) => (
                  <button key={level} onClick={() => { setSelectedRisk(level); setFilterOpen(false); }} className={`w-full px-4 py-3 text-left text-base hover:bg-muted transition-colors flex items-center gap-2 ${selectedRisk === level ? "font-semibold text-primary" : ""}`}>
                    <span className={`inline-block h-2.5 w-2.5 rounded-full ${riskDotStyles[level]}`} />
                    <span className={riskLevelStyles[level]}>{level}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedRisk && (
        <div className="flex items-center gap-2 text-base text-muted-foreground">
          <span>Showing products with risk level:</span>
          <span className={`flex items-center gap-1.5 font-semibold ${riskLevelStyles[selectedRisk]}`}>
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${riskDotStyles[selectedRisk]}`} />
            {selectedRisk}
          </span>
          <button onClick={() => setSelectedRisk(null)} className="ml-1 text-sm text-primary hover:underline">Clear</button>
        </div>
      )}

      <div className="w-full overflow-hidden rounded-xl border border-border shadow-sm">
        <table className="w-full text-base">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="w-10 px-4 py-5" />
              <th className="px-6 py-5 text-left text-base font-semibold text-muted-foreground uppercase tracking-wide">Product Name</th>
              <th className="px-6 py-5 text-left text-base font-semibold text-muted-foreground uppercase tracking-wide">Type</th>
              <th className="px-6 py-5 text-left text-base font-semibold text-muted-foreground uppercase tracking-wide">Client</th>
              <th className="px-6 py-5 text-left text-base font-semibold text-muted-foreground uppercase tracking-wide">Products</th>
              <th className="px-6 py-5 text-left text-base font-semibold text-muted-foreground uppercase tracking-wide">Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredProducts.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-16 text-center text-lg text-muted-foreground">No products match the selected risk level.</td></tr>
            ) : (
              filteredProducts.map((product) => (
                <>
                  <tr key={product.id} className="hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => toggleRow(product.id)}>
                    <td className="px-4 py-5 text-muted-foreground">{expandedRows.has(product.id) ? <ChevronDown className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}</td>
                    <td className="px-6 py-5 text-base font-semibold text-foreground">{product.name}</td>
                    <td className="px-6 py-5 text-base text-foreground">{product.type}</td>
                    <td className="px-6 py-5 text-base text-muted-foreground">{product.clientCount} Clients</td>
                    <td className="px-6 py-5 text-base text-muted-foreground">{product.productCount} Products</td>
                    <td className="px-6 py-5"><span className={`flex items-center gap-2 text-base font-semibold ${riskLevelStyles[product.risk]}`}><span className={`inline-block h-2.5 w-2.5 rounded-full ${riskDotStyles[product.risk]}`} />{product.risk}</span></td>
                  </tr>
                  {expandedRows.has(product.id) && product.clients.map((client, clientIdx) => {
                    const clientKey = `${product.id}-${clientIdx}`;
                    return (
                      <>
                        <tr key={clientKey} className="bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer" onClick={() => toggleClient(clientKey)}>
                          <td className="px-4 py-4" />
                          <td className="px-6 py-4 pl-12 text-base font-medium text-foreground" colSpan={5}>
                            <span className="flex items-center gap-2">
                              {expandedClients.has(clientKey) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                              {client.clientName}
                            </span>
                          </td>
                        </tr>
                        {expandedClients.has(clientKey) && (
                          <tr key={`${clientKey}-product`} className="bg-muted/10">
                            <td className="px-4 py-3" />
                            <td className="px-6 py-3 pl-20 text-base text-muted-foreground" colSpan={5}>■ {client.madeProduct}</td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
