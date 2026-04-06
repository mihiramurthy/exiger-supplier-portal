import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCompany } from "@/components/context/CompanyContext";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown, ChevronRight, Filter, Search, LayoutList, Users } from "lucide-react";

type RiskLevel = "Low" | "Medium" | "High" | "Critical";

interface ClientProduct {
  clientName: string;
  clientLogo: string;
  madeProduct: string;
  partNumber: string;
}

interface Product {
  id: string;
  name: string;
  partNumber: string;
  type: string;
  clientCount: number;
  productCount: number;
  risk: RiskLevel;
  clients: ClientProduct[];
}

const clientLogos: Record<string, string> = {
  Hilton: "https://logo.clearbit.com/hilton.com",
  Tesco: "https://logo.clearbit.com/tesco.com",
  "McDonald's": "https://logo.clearbit.com/mcdonalds.com",
};

const mockProducts: Product[] = [
  {
    id: "1", name: "Front Pocket", partNumber: "FP-001", type: "Metal",
    clientCount: 3, productCount: 5, risk: "High",
    clients: [
      { clientName: "Hilton", clientLogo: clientLogos["Hilton"], madeProduct: "Luggage", partNumber: "FP-001-H" },
      { clientName: "Tesco", clientLogo: clientLogos["Tesco"], madeProduct: "Backpack", partNumber: "FP-001-T" },
      { clientName: "McDonald's", clientLogo: clientLogos["McDonald's"], madeProduct: "Carrying Case", partNumber: "FP-001-M" },
    ],
  },
  {
    id: "2", name: "Zipper", partNumber: "ZP-002", type: "Nylon",
    clientCount: 3, productCount: 5, risk: "High",
    clients: [
      { clientName: "Hilton", clientLogo: clientLogos["Hilton"], madeProduct: "Purse", partNumber: "ZP-002-H" },
      { clientName: "Tesco", clientLogo: clientLogos["Tesco"], madeProduct: "Backpack", partNumber: "ZP-002-T" },
      { clientName: "McDonald's", clientLogo: clientLogos["McDonald's"], madeProduct: "Jacket", partNumber: "ZP-002-M" },
    ],
  },
  {
    id: "3", name: "Sheet", partNumber: "SH-003", type: "Cotton",
    clientCount: 2, productCount: 3, risk: "Low",
    clients: [
      { clientName: "Hilton", clientLogo: clientLogos["Hilton"], madeProduct: "Bed sheet", partNumber: "SH-003-H" },
      { clientName: "Tesco", clientLogo: clientLogos["Tesco"], madeProduct: "Pillowcase", partNumber: "SH-003-T" },
    ],
  },
  {
    id: "4", name: "Pillow", partNumber: "PL-004", type: "Foam",
    clientCount: 2, productCount: 4, risk: "High",
    clients: [
      { clientName: "Hilton", clientLogo: clientLogos["Hilton"], madeProduct: "Pillowcase", partNumber: "PL-004-H" },
      { clientName: "McDonald's", clientLogo: clientLogos["McDonald's"], madeProduct: "Cushion", partNumber: "PL-004-M" },
    ],
  },
  {
    id: "5", name: "Button", partNumber: "BT-005", type: "Plastic",
    clientCount: 1, productCount: 2, risk: "Low",
    clients: [
      { clientName: "Tesco", clientLogo: clientLogos["Tesco"], madeProduct: "Shirt", partNumber: "BT-005-T" },
    ],
  },
  {
    id: "6", name: "Strap", partNumber: "ST-006", type: "Leather",
    clientCount: 3, productCount: 6, risk: "Medium",
    clients: [
      { clientName: "Hilton", clientLogo: clientLogos["Hilton"], madeProduct: "Bag", partNumber: "ST-006-H" },
      { clientName: "Tesco", clientLogo: clientLogos["Tesco"], madeProduct: "Watch Band", partNumber: "ST-006-T" },
      { clientName: "McDonald's", clientLogo: clientLogos["McDonald's"], madeProduct: "Belt", partNumber: "ST-006-M" },
    ],
  },
];

const allClients = Array.from(
  new Set(mockProducts.flatMap((p) => p.clients.map((c) => c.clientName)))
).map((clientName) => ({
  clientName,
  clientLogo: clientLogos[clientName] ?? "",
  parts: mockProducts
    .filter((p) => p.clients.some((c) => c.clientName === clientName))
    .map((p) => {
      const c = p.clients.find((c) => c.clientName === clientName)!;
      return { productId: p.id, productName: p.name, partNumber: p.partNumber, clientPartNumber: c.partNumber, type: p.type, risk: p.risk, madeProduct: c.madeProduct };
    }),
}));

const riskTextStyles: Record<RiskLevel, string> = {
  Low: "text-green-500", Medium: "text-yellow-500", High: "text-red-500", Critical: "text-red-700",
};
const riskDotStyles: Record<RiskLevel, string> = {
  Low: "bg-green-500", Medium: "bg-yellow-500", High: "bg-red-500", Critical: "bg-red-700",
};
const riskLevels: RiskLevel[] = ["Low", "Medium", "High", "Critical"];
type ViewMode = "product" | "client";

function ClientLogo({ src, name }: { src: string; name: string }) {
  return src ? (
    <img src={src} alt={name}
      className="h-6 w-6 rounded-full object-contain bg-white border border-border shrink-0"
      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
  ) : (
    <div className="h-6 w-6 rounded-full bg-muted border border-border flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
      {name[0]}
    </div>
  );
}

export default function ProductCatalogPage() {
  const { selectedCompanyId, setSelectedCompany, relationships } = useCompany();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<ViewMode>("product");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedRisk, setSelectedRisk] = useState<RiskLevel | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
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
        const nextClients = new Set(expandedClients);
        mockProducts.find((p) => p.id === id)?.clients.forEach((_, i) => nextClients.delete(`${id}-${i}`));
        setExpandedClients(nextClients);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleClient = (key: string) => {
    setExpandedClients((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return mockProducts.filter((p) => {
      const matchesRisk = !selectedRisk || p.risk === selectedRisk;
      const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.partNumber.toLowerCase().includes(q);
      return matchesRisk && matchesSearch;
    });
  }, [searchQuery, selectedRisk]);

  const filteredClients = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return allClients.map((client) => ({
      ...client,
      parts: client.parts.filter((part) => {
        const matchesRisk = !selectedRisk || part.risk === selectedRisk;
        const matchesSearch = !q || part.productName.toLowerCase().includes(q) || part.partNumber.toLowerCase().includes(q) || part.clientPartNumber.toLowerCase().includes(q);
        return matchesRisk && matchesSearch;
      }),
    })).filter((c) => c.parts.length > 0);
  }, [searchQuery, selectedRisk]);

  const hasActiveFilters = !!searchQuery || !!selectedRisk;

  return (
    <div className="flex h-full w-full flex-col gap-6 p-6">

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold tracking-tight">Product Catalog</h1>
        <div className="relative">
          <select
            className="appearance-none rounded-lg border border-border bg-background px-5 py-3 pr-10 text-base font-medium text-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            value={selectedCompanyId}
            onChange={(e) => handleClientChange(e.target.value)}
          >
            <option value="DEFAULT">All Customers</option>
            {relationships.map((r) => (
              <option key={r.clientId} value={r.clientId}>{r.supplierName}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      {/* Card — matches other pages in the app */}
      <Card className="flex-1 gap-0 overflow-hidden">
        <CardContent className="p-0 flex flex-col h-full">

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
            <div className="flex items-center rounded-lg border border-border bg-background p-1 shadow-sm shrink-0">
              <button
                onClick={() => { setViewMode("product"); setExpandedRows(new Set()); setExpandedClients(new Set()); }}
                className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  viewMode === "product" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutList className="h-4 w-4" />
                Product View
              </button>
              <button
                onClick={() => { setViewMode("client"); setExpandedRows(new Set()); setExpandedClients(new Set()); }}
                className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  viewMode === "client" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Users className="h-4 w-4" />
                Client View
              </button>
            </div>

            <div className="h-8 w-px bg-border shrink-0" />

            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by product name or part number…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="relative ml-auto shrink-0">
              <button
                onClick={() => setFilterOpen((p) => !p)}
                className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground shadow-sm hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <Filter className="h-4 w-4" />
                {selectedRisk ? `Risk: ${selectedRisk}` : "Filter by Risk"}
                <ChevronDown className={`h-4 w-4 transition-transform ${filterOpen ? "rotate-180" : ""}`} />
              </button>
              {filterOpen && (
                <div className="absolute right-0 z-50 mt-2 w-48 rounded-lg border border-border bg-background shadow-lg overflow-hidden">
                  <button onClick={() => { setSelectedRisk(null); setFilterOpen(false); }}
                    className={`w-full px-4 py-3 text-left text-sm hover:bg-muted transition-colors ${!selectedRisk ? "font-semibold text-primary" : ""}`}>
                    All Risk Levels
                  </button>
                  {riskLevels.map((level) => (
                    <button key={level} onClick={() => { setSelectedRisk(level); setFilterOpen(false); }}
                      className={`w-full px-4 py-3 text-left text-sm hover:bg-muted transition-colors flex items-center gap-2 ${selectedRisk === level ? "font-semibold text-primary" : ""}`}>
                      <span className={`inline-block h-2.5 w-2.5 rounded-full ${riskDotStyles[level]}`} />
                      <span className={riskTextStyles[level]}>{level}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Active Filters Strip */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 border-b border-border px-5 py-2.5 bg-muted/20">
              <span className="text-xs text-muted-foreground">Active filters:</span>
              {searchQuery && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  "{searchQuery}"
                  <button onClick={() => setSearchQuery("")} className="hover:opacity-70">×</button>
                </span>
              )}
              {selectedRisk && (
                <span className={`inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium ${riskTextStyles[selectedRisk]}`}>
                  <span className={`inline-block h-2 w-2 rounded-full ${riskDotStyles[selectedRisk]}`} />
                  {selectedRisk}
                  <button onClick={() => setSelectedRisk(null)} className="hover:opacity-70">×</button>
                </span>
              )}
              <button onClick={() => { setSearchQuery(""); setSelectedRisk(null); }}
                className="ml-auto text-xs text-muted-foreground hover:text-foreground hover:underline">
                Clear all
              </button>
            </div>
          )}

          {/* Table */}
          <div className="w-full overflow-auto flex-1">
            {viewMode === "product" ? (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="w-10 px-4 py-4" />
                    <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Part/Component</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Part Number</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Clients</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Products</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredProducts.length === 0 ? (
                    <tr><td colSpan={7} className="px-6 py-16 text-center text-sm text-muted-foreground">No products match the current filters.</td></tr>
                  ) : filteredProducts.map((product) => (
                    <>
                      <tr key={product.id} className="hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => toggleRow(product.id)}>
                        <td className="px-4 py-4 text-muted-foreground">
                          {expandedRows.has(product.id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </td>
                        <td className="px-6 py-4 text-sm font-semibold text-foreground">{product.name}</td>
                        <td className="px-6 py-4 text-sm font-mono text-muted-foreground">{product.partNumber}</td>
                        <td className="px-6 py-4 text-sm text-foreground">{product.type}</td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">{product.clientCount} Clients</td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">{product.productCount} Products</td>
                        <td className="px-6 py-4">
                          <span className={`flex items-center gap-2 text-sm font-semibold ${riskTextStyles[product.risk]}`}>
                            <span className={`inline-block h-2 w-2 rounded-full ${riskDotStyles[product.risk]}`} />
                            {product.risk}
                          </span>
                        </td>
                      </tr>
                      {expandedRows.has(product.id) && product.clients.map((client, idx) => {
                        const clientKey = `${product.id}-${idx}`;
                        return (
                          <>
                            <tr key={clientKey} className="bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer"
                              onClick={(e) => { e.stopPropagation(); toggleClient(clientKey); }}>
                              <td className="px-4 py-3" />
                              <td className="px-6 py-3 pl-10" colSpan={2}>
                                <div className="flex items-center gap-2.5 text-sm font-medium text-foreground">
                                  <span className="text-muted-foreground">
                                    {expandedClients.has(clientKey) ? <ChevronDown className="h-3.5 w-3.5 inline" /> : <ChevronRight className="h-3.5 w-3.5 inline" />}
                                  </span>
                                  <ClientLogo src={client.clientLogo} name={client.clientName} />
                                  {client.clientName}
                                </div>
                              </td>
                              <td colSpan={4} />
                            </tr>
                            {expandedClients.has(clientKey) && (
                              <tr key={`${clientKey}-detail`} className="bg-muted/10">
                                <td className="px-4 py-2.5" />
                                <td className="px-6 py-2.5 pl-20 text-sm" colSpan={6}>
                                  <div className="flex items-center gap-4">
                                    <span className="font-medium text-foreground">■ {client.madeProduct}</span>
                                    <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground">{client.partNumber}</span>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </>
                        );
                      })}
                    </>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="w-10 px-4 py-4" />
                    <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Client</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Parts Supplied</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Highest Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredClients.length === 0 ? (
                    <tr><td colSpan={4} className="px-6 py-16 text-center text-sm text-muted-foreground">No clients match the current filters.</td></tr>
                  ) : filteredClients.map((client) => {
                    const riskOrder: RiskLevel[] = ["Critical", "High", "Medium", "Low"];
                    const highestRisk = riskOrder.find((r) => client.parts.some((p) => p.risk === r)) as RiskLevel;
                    return (
                      <>
                        <tr key={client.clientName} className="hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => toggleRow(client.clientName)}>
                          <td className="px-4 py-4 text-muted-foreground">
                            {expandedRows.has(client.clientName) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2.5">
                              <ClientLogo src={client.clientLogo} name={client.clientName} />
                              <span className="text-sm font-semibold text-foreground">{client.clientName}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-muted-foreground">
                            {client.parts.length} {client.parts.length === 1 ? "Part" : "Parts"}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`flex items-center gap-2 text-sm font-semibold ${riskTextStyles[highestRisk]}`}>
                              <span className={`inline-block h-2 w-2 rounded-full ${riskDotStyles[highestRisk]}`} />
                              {highestRisk}
                            </span>
                          </td>
                        </tr>
                        {expandedRows.has(client.clientName) && client.parts.map((part) => (
                          <tr key={`${client.clientName}-${part.productId}`} className="bg-muted/20 hover:bg-muted/30 transition-colors">
                            <td className="px-4 py-3" />
                            <td className="px-6 py-3 pl-14 text-sm font-medium text-foreground">{part.productName}</td>
                            <td className="px-6 py-3">
                              <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                                <span>{part.madeProduct}</span>
                                <span className="text-muted-foreground/40">·</span>
                                <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">{part.partNumber}</span>
                                <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">{part.clientPartNumber}</span>
                                <span className="text-muted-foreground/40">·</span>
                                <span>{part.type}</span>
                              </div>
                            </td>
                            <td className="px-6 py-3">
                              <span className={`flex items-center gap-2 text-sm font-semibold ${riskTextStyles[part.risk]}`}>
                                <span className={`inline-block h-2 w-2 rounded-full ${riskDotStyles[part.risk]}`} />
                                {part.risk}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

        </CardContent>
      </Card>
    </div>
  );
}