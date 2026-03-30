import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCompany } from "@/components/context/CompanyContext";
import { ChevronDown, Filter } from "lucide-react";

type RiskLevel = "Low" | "Medium" | "High" | "Critical";

interface Product {
  id: string;
  name: string;
  category: string;
  supplier: string;
  riskLevel: RiskLevel;
  lastUpdated: string;
}

const mockProducts: Product[] = [
  { id: "1", name: "Part F95-OT65", category: "Mechanical", supplier: "Hilton", riskLevel: "Low", lastUpdated: "2025-11-01" },
  { id: "2", name: "Part AD1-2-12", category: "Electrical", supplier: "McDonald's", riskLevel: "High", lastUpdated: "2025-11-05" },
  { id: "3", name: "Part ZX3-4-56", category: "Hydraulic", supplier: "Tesco", riskLevel: "Medium", lastUpdated: "2025-10-28" },
  { id: "4", name: "Part QW7-8-90", category: "Mechanical", supplier: "Tesco", riskLevel: "Critical", lastUpdated: "2025-11-10" },
  { id: "5", name: "Part TR2-1-44", category: "Electrical", supplier: "Hilton", riskLevel: "Low", lastUpdated: "2025-11-12" },
  { id: "6", name: "Part BN9-3-21", category: "Structural", supplier: "McDonald's", riskLevel: "Medium", lastUpdated: "2025-10-30" },
  { id: "7", name: "Part KL4-7-88", category: "Hydraulic", supplier: "Tesco", riskLevel: "High", lastUpdated: "2025-11-08" },
  { id: "8", name: "Part MX6-5-33", category: "Structural", supplier: "Hilton", riskLevel: "Critical", lastUpdated: "2025-11-03" },
];

const riskLevelStyles: Record<RiskLevel, string> = {
  Low: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  Medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  High: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
  Critical: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

const riskLevels: RiskLevel[] = ["Low", "Medium", "High", "Critical"];

export default function ProductTable() {
  const { selectedCompanyId, setSelectedCompany, relationships } = useCompany();
  const navigate = useNavigate();
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedRisk, setSelectedRisk] = useState<RiskLevel | null>(null);

  const handleClientChange = async (companyId: string) => {
    await setSelectedCompany(companyId);
    navigate("/dashboard");
  };

  const filteredProducts = selectedRisk
    ? mockProducts.filter((p) => p.riskLevel === selectedRisk)
    : mockProducts;

  const selectedCompanyName =
    selectedCompanyId === "DEFAULT"
      ? "All Customers"
      : relationships.find((r) => r.clientId === selectedCompanyId)?.supplierName ?? selectedCompanyId;

  return (
    <div className="flex h-full w-full flex-col gap-6 p-6">
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold tracking-tight">Product Catalog</h1>

        <div className="flex items-center gap-3">
          {/* Client Switcher */}
          <div className="relative">
            <select
              className="appearance-none rounded-lg border border-border bg-background px-5 py-3 pr-10 text-base font-medium text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              value={selectedCompanyId}
              onChange={(e) => handleClientChange(e.target.value)}
            >
              <option value="DEFAULT">All Customers</option>
              {relationships.map((r) => (
                <option key={r.clientId} value={r.clientId}>
                  {r.supplierName}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          </div>

          {/* Filter Button */}
          <div className="relative">
            <button
              onClick={() => setFilterOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-3 text-base font-medium text-foreground shadow-sm hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <Filter className="h-5 w-5" />
              {selectedRisk ? `Risk: ${selectedRisk}` : "Filter by Risk"}
              <ChevronDown className={`h-4 w-4 transition-transform ${filterOpen ? "rotate-180" : ""}`} />
            </button>

            {filterOpen && (
              <div className="absolute right-0 z-50 mt-2 w-48 rounded-lg border border-border bg-background shadow-lg overflow-hidden">
                <button
                  onClick={() => { setSelectedRisk(null); setFilterOpen(false); }}
                  className={`w-full px-4 py-3 text-left text-base hover:bg-muted transition-colors ${selectedRisk === null ? "font-semibold text-primary" : ""}`}
                >
                  All Risk Levels
                </button>
                {riskLevels.map((level) => (
                  <button
                    key={level}
                    onClick={() => { setSelectedRisk(level); setFilterOpen(false); }}
                    className={`w-full px-4 py-3 text-left text-base hover:bg-muted transition-colors flex items-center gap-2 ${selectedRisk === level ? "font-semibold text-primary" : ""}`}
                  >
                    <span className={`inline-block px-2 py-0.5 rounded-full text-sm font-semibold ${riskLevelStyles[level]}`}>
                      {level}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active filter indicator */}
      {selectedRisk && (
        <div className="flex items-center gap-2 text-base text-muted-foreground">
          <span>Showing products with risk level:</span>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${riskLevelStyles[selectedRisk]}`}>
            {selectedRisk}
          </span>
          <button
            onClick={() => setSelectedRisk(null)}
            className="ml-1 text-sm text-primary hover:underline"
          >
            Clear
          </button>
        </div>
      )}

      {/* Table */}
      <div className="w-full overflow-hidden rounded-xl border border-border shadow-sm">
        <table className="w-full text-base">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-6 py-5 text-left text-base font-semibold text-muted-foreground uppercase tracking-wide">
                Product Name
              </th>
              <th className="px-6 py-5 text-left text-base font-semibold text-muted-foreground uppercase tracking-wide">
                Category
              </th>
              <th className="px-6 py-5 text-left text-base font-semibold text-muted-foreground uppercase tracking-wide">
                Supplier
              </th>
              <th className="px-6 py-5 text-left text-base font-semibold text-muted-foreground uppercase tracking-wide">
                Risk Level
              </th>
              <th className="px-6 py-5 text-left text-base font-semibold text-muted-foreground uppercase tracking-wide">
                Last Updated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center text-lg text-muted-foreground">
                  No products match the selected risk level.
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-5 text-base font-semibold text-blue-500 hover:text-blue-400 cursor-pointer">
                    {product.name}
                  </td>
                  <td className="px-6 py-5 text-base text-foreground">{product.category}</td>
                  <td className="px-6 py-5 text-base text-foreground">{product.supplier}</td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1.5 rounded-full text-sm font-semibold ${riskLevelStyles[product.riskLevel]}`}>
                      {product.riskLevel}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-base text-muted-foreground">
                    {new Date(product.lastUpdated).toLocaleDateString("en-US", {
                      month: "short", day: "numeric", year: "numeric",
                    })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
