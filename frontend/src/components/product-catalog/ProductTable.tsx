import React, { useState, useMemo, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCompany } from "@/components/context/CompanyContext";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronDown, ChevronRight, Filter, Search, LayoutList, Users, X, Factory, Globe, Layers, Building2 } from "lucide-react";

type RiskLevel = "Low" | "Medium" | "High" | "Critical";
type Criticality = "Low" | "Medium" | "High" | "Critical";

interface ClientProduct {
  clientName: string;
  clientLogo: string;
  madeProduct: string;
  partNumber: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  partNumber: string;
  type: string;
  clientCount: number;
  productCount: number;
  risk: RiskLevel;
  riskScore: number;
  criticality: Criticality;
  category: string;
  manufacturerName: string;
  manufacturerCountry: string;
  componentCount: number;
  companyCount: number;
  imageUrl: string;
  clients: ClientProduct[];
}

const clientLogos: Record<string, string> = {
  Hilton: "https://logo.clearbit.com/hilton.com",
  Tesco: "https://logo.clearbit.com/tesco.com",
  "McDonald's": "https://logo.clearbit.com/mcdonalds.com",
};

const mockProducts: Product[] = [
  {
    id: "1", name: "Front Pocket", description: "Heavy-duty metal front pocket assembly designed for high-durability luggage and carrying cases. Constructed from aircraft-grade aluminum with anti-corrosion coating.",
    partNumber: "FP-001", type: "Metal", clientCount: 3, productCount: 5,
    risk: "High", riskScore: 74, criticality: "High",
    category: "Hardware", manufacturerName: "SteelCraft Co.", manufacturerCountry: "Germany",
    componentCount: 8, companyCount: 5,
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=120&h=120&fit=crop",
    clients: [
      { clientName: "Hilton", clientLogo: clientLogos["Hilton"], madeProduct: "Luggage", partNumber: "FP-001-H" },
      { clientName: "Tesco", clientLogo: clientLogos["Tesco"], madeProduct: "Backpack", partNumber: "FP-001-T" },
      { clientName: "McDonald's", clientLogo: clientLogos["McDonald's"], madeProduct: "Carrying Case", partNumber: "FP-001-M" },
    ],
  },
  {
    id: "2", name: "Zipper", description: "Industrial-grade nylon zipper with self-locking mechanism and reinforced pull tab. Rated for 10,000+ open/close cycles and tested for saltwater resistance.",
    partNumber: "ZP-002", type: "Nylon", clientCount: 3, productCount: 5,
    risk: "High", riskScore: 81, criticality: "Critical",
    category: "Fasteners", manufacturerName: "YKK Group", manufacturerCountry: "Japan",
    componentCount: 4, companyCount: 3,
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=120&h=120&fit=crop",
    clients: [
      { clientName: "Hilton", clientLogo: clientLogos["Hilton"], madeProduct: "Purse", partNumber: "ZP-002-H" },
      { clientName: "Tesco", clientLogo: clientLogos["Tesco"], madeProduct: "Backpack", partNumber: "ZP-002-T" },
      { clientName: "McDonald's", clientLogo: clientLogos["McDonald's"], madeProduct: "Jacket", partNumber: "ZP-002-M" },
    ],
  },
  {
    id: "3", name: "Sheet", description: "Premium 400-thread-count cotton sheet material, OEKO-TEX certified. Hypoallergenic weave suitable for hospitality and retail applications requiring high wash durability.",
    partNumber: "SH-003", type: "Cotton", clientCount: 2, productCount: 3,
    risk: "Low", riskScore: 22, criticality: "Low",
    category: "Textiles", manufacturerName: "CottonWorks Ltd.", manufacturerCountry: "India",
    componentCount: 2, companyCount: 2,
    imageUrl: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=120&h=120&fit=crop",
    clients: [
      { clientName: "Hilton", clientLogo: clientLogos["Hilton"], madeProduct: "Bed sheet", partNumber: "SH-003-H" },
      { clientName: "Tesco", clientLogo: clientLogos["Tesco"], madeProduct: "Pillowcase", partNumber: "SH-003-T" },
    ],
  },
  {
    id: "4", name: "Pillow", description: "Visco-elastic memory foam pillow core with CertiPUR-US certified foam. Features hypoallergenic cover and temperature-regulating gel infusion for extended comfort.",
    partNumber: "PL-004", type: "Foam", clientCount: 2, productCount: 4,
    risk: "High", riskScore: 68, criticality: "Medium",
    category: "Bedding", manufacturerName: "FoamTech Industries", manufacturerCountry: "China",
    componentCount: 6, companyCount: 4,
    imageUrl: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=120&h=120&fit=crop",
    clients: [
      { clientName: "Hilton", clientLogo: clientLogos["Hilton"], madeProduct: "Pillowcase", partNumber: "PL-004-H" },
      { clientName: "McDonald's", clientLogo: clientLogos["McDonald's"], madeProduct: "Cushion", partNumber: "PL-004-M" },
    ],
  },
  {
    id: "5", name: "Button", description: "18mm 4-hole flat plastic button manufactured from recycled polypropylene. UV-resistant coating ensures color stability through 50+ wash cycles.",
    partNumber: "BT-005", type: "Plastic", clientCount: 1, productCount: 2,
    risk: "Low", riskScore: 18, criticality: "Low",
    category: "Fasteners", manufacturerName: "PlastiParts Corp.", manufacturerCountry: "Taiwan",
    componentCount: 1, companyCount: 1,
    imageUrl: "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=120&h=120&fit=crop",
    clients: [
      { clientName: "Tesco", clientLogo: clientLogos["Tesco"], madeProduct: "Shirt", partNumber: "BT-005-T" },
    ],
  },
  {
    id: "6", name: "Strap", description: "Full-grain vegetable-tanned leather strap with solid brass hardware. Hand-finished edges and double-stitched seams rated for loads up to 15kg.",
    partNumber: "ST-006", type: "Leather", clientCount: 3, productCount: 6,
    risk: "Medium", riskScore: 45, criticality: "Medium",
    category: "Accessories", manufacturerName: "LeatherPro GmbH", manufacturerCountry: "Italy",
    componentCount: 5, companyCount: 4,
    imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=120&h=120&fit=crop",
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
      return {
        productId: p.id, productName: p.name, partNumber: p.partNumber,
        clientPartNumber: c.partNumber, type: p.type, risk: p.risk,
        riskScore: p.riskScore, criticality: p.criticality,
        madeProduct: c.madeProduct, imageUrl: p.imageUrl,
        description: p.description, category: p.category,
        manufacturerName: p.manufacturerName, manufacturerCountry: p.manufacturerCountry,
        componentCount: p.componentCount, companyCount: p.companyCount,
      };
    }),
}));

const riskTextStyles: Record<RiskLevel, string> = {
  Low: "text-emerald-500", Medium: "text-amber-500", High: "text-rose-500", Critical: "text-red-700",
};
const riskDotStyles: Record<RiskLevel, string> = {
  Low: "bg-emerald-500", Medium: "bg-amber-500", High: "bg-rose-500", Critical: "bg-red-700",
};
const riskScoreBg: Record<RiskLevel, string> = {
  Low: "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30",
  Medium: "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30",
  High: "bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30",
  Critical: "bg-red-700/15 text-red-400 ring-1 ring-red-700/30",
};
const criticalityBadge: Record<Criticality, string> = {
  Low: "bg-slate-500/15 text-slate-400 ring-1 ring-slate-500/20",
  Medium: "bg-blue-500/15 text-blue-400 ring-1 ring-blue-500/20",
  High: "bg-orange-500/15 text-orange-400 ring-1 ring-orange-500/20",
  Critical: "bg-purple-500/15 text-purple-400 ring-1 ring-purple-500/20",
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

interface PopoverData {
  name: string;
  partNumber: string;
  description: string;
  category: string;
  manufacturerName: string;
  manufacturerCountry: string;
  componentCount: number;
  companyCount: number;
  imageUrl: string;
  risk: RiskLevel;
  riskScore: number;
  criticality: Criticality;
}

function ProductPopover({ data, onClose, anchorRef }: {
  data: PopoverData;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        ref.current && !ref.current.contains(e.target as Node) &&
        anchorRef.current && !anchorRef.current.contains(e.target as Node)
      ) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div ref={ref}
      className="absolute left-0 top-full z-50 mt-2 w-80 rounded-2xl border border-border bg-background shadow-2xl overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative h-32 w-full overflow-hidden bg-muted">
        <img src={data.imageUrl} alt={data.name}
          className="h-full w-full object-cover opacity-60"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
        <button onClick={onClose}
          className="absolute right-3 top-3 rounded-full bg-background/60 p-1 text-muted-foreground hover:text-foreground backdrop-blur-sm transition-colors">
          <X className="h-3.5 w-3.5" />
        </button>
        <div className="absolute bottom-3 left-4 right-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{data.partNumber}</p>
          <p className="text-base font-bold text-foreground leading-tight">{data.name}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-muted/20">
        <span className={`inline-flex items-center justify-center rounded-md px-2.5 py-0.5 text-sm font-bold ${riskScoreBg[data.risk]}`}>
          {data.riskScore}
        </span>
        <span className={`flex items-center gap-1.5 text-xs font-semibold ${riskTextStyles[data.risk]}`}>
          <span className={`inline-block h-2 w-2 rounded-full ${riskDotStyles[data.risk]}`} />
          {data.risk} Risk
        </span>
        <span className={`ml-auto inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ${criticalityBadge[data.criticality]}`}>
          {data.criticality} Criticality
        </span>
      </div>
      <div className="px-4 py-3 border-b border-border">
        <p className="text-xs text-muted-foreground leading-relaxed">{data.description}</p>
      </div>
      <div className="px-4 py-3 flex flex-col gap-2.5">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted shrink-0">
            <Layers className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Category</p>
            <p className="text-sm font-medium text-foreground">{data.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted shrink-0">
            <Factory className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Manufacturer</p>
            <p className="text-sm font-medium text-foreground">{data.manufacturerName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted shrink-0">
            <Globe className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Country of Origin</p>
            <p className="text-sm font-medium text-foreground">{data.manufacturerCountry}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border mt-1">
          <div className="rounded-xl bg-muted/50 px-3 py-2.5 text-center">
            <p className="text-2xl font-bold text-foreground">{data.componentCount}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-0.5">Components</p>
          </div>
          <div className="rounded-xl bg-muted/50 px-3 py-2.5 text-center">
            <p className="text-2xl font-bold text-foreground">{data.companyCount}</p>
            <div className="flex items-center justify-center gap-1 mt-0.5">
              <Building2 className="h-3 w-3 text-muted-foreground" />
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Companies</p>
            </div>
          </div>
        </div>
      </div>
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
  const [openPopover, setOpenPopover] = useState<string | null>(null);
  const buttonRefs = useRef<Record<string, React.RefObject<HTMLButtonElement | null>>>({});

  const getButtonRef = (id: string) => {
    if (!buttonRefs.current[id]) {
      buttonRefs.current[id] = React.createRef<HTMLButtonElement>();
    }
    return buttonRefs.current[id];
  };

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
    <div className="flex w-full flex-col p-6">
      <Card className="overflow-hidden gap-0">
        <CardContent className="p-0 flex flex-col">

          {/* Header inside card */}
          <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border">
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

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center gap-3 border-b border-border px-5 py-4">
            <div className="flex items-center rounded-lg border border-border bg-background p-1 shadow-sm shrink-0">
              <button
                onClick={() => { setViewMode("product"); setExpandedRows(new Set()); setExpandedClients(new Set()); setOpenPopover(null); }}
                className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${viewMode === "product" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                <LayoutList className="h-4 w-4" />Product View
              </button>
              <button
                onClick={() => { setViewMode("client"); setExpandedRows(new Set()); setExpandedClients(new Set()); setOpenPopover(null); }}
                className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${viewMode === "client" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Users className="h-4 w-4" />Client View
              </button>
            </div>
            <div className="h-8 w-px bg-border shrink-0" />
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input type="text" placeholder="Search by product name or part number…" value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            </div>
            <div className="relative ml-auto shrink-0">
              <button onClick={() => setFilterOpen((p) => !p)}
                className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground shadow-sm hover:bg-muted transition-colors">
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

          {/* Active Filters */}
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
                className="ml-auto text-xs text-muted-foreground hover:text-foreground hover:underline">Clear all</button>
            </div>
          )}

          {/* Table */}
          <div className="w-full overflow-auto">
            {viewMode === "product" ? (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="w-10 px-4 py-3" />
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Part / Component</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Part Number</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Clients</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Risk Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredProducts.length === 0 ? (
                    <tr><td colSpan={6} className="px-6 py-16 text-center text-sm text-muted-foreground">No products match the current filters.</td></tr>
                  ) : filteredProducts.map((product) => {
                    const btnRef = getButtonRef(product.id);
                    return (
                      <React.Fragment key={product.id}>
                        <tr className="hover:bg-muted/30 transition-colors cursor-pointer"
                          onClick={() => { toggleRow(product.id); setOpenPopover(null); }}>
                          <td className="px-4 py-4 text-muted-foreground">
                            {expandedRows.has(product.id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          </td>
                          <td className="px-6 py-4">
                            <div className="relative flex items-center gap-3">
                              <div className="h-9 w-9 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
                                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover"
                                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                              </div>
                              <div>
                                <button ref={btnRef}
                                  onClick={(e) => { e.stopPropagation(); setOpenPopover(openPopover === product.id ? null : product.id); }}
                                  className="text-sm font-semibold text-foreground hover:text-primary transition-colors text-left">
                                  {product.name}
                                </button>
                                <p className="text-xs text-muted-foreground mt-0.5 max-w-[200px] truncate">{product.description}</p>
                              </div>
                              {openPopover === product.id && (
                                <ProductPopover data={product} onClose={() => setOpenPopover(null)} anchorRef={btnRef} />
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm font-mono text-muted-foreground">{product.partNumber}</td>
                          <td className="px-6 py-4 text-sm text-foreground">{product.type}</td>
                          <td className="px-6 py-4 text-sm text-muted-foreground">{product.clientCount} Clients</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2.5">
                              <span className={`inline-flex items-center justify-center rounded-md px-2.5 py-1 text-sm font-bold tabular-nums min-w-[3rem] ${riskScoreBg[product.risk]}`}>
                                {product.riskScore}
                              </span>
                              <span className={`flex items-center gap-1.5 text-xs font-semibold ${riskTextStyles[product.risk]}`}>
                                <span className={`inline-block h-2 w-2 rounded-full ${riskDotStyles[product.risk]}`} />
                                {product.risk}
                              </span>
                            </div>
                          </td>
                        </tr>
                        {expandedRows.has(product.id) && product.clients.map((client, idx) => {
                          const clientKey = `${product.id}-${idx}`;
                          return (
                            <React.Fragment key={clientKey}>
                              <tr className="bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer"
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
                                <td colSpan={3} />
                              </tr>
                              {expandedClients.has(clientKey) && (
                                <tr key={`${clientKey}-detail`} className="bg-muted/10">
                                  <td className="px-4 py-2.5" />
                                  <td className="px-6 py-2.5 pl-20 text-sm" colSpan={5}>
                                    <div className="flex items-center gap-3">
                                      <span className="font-medium text-foreground">{client.madeProduct}</span>
                                      <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground">{client.partNumber}</span>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="w-10 px-4 py-3" />
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Parts Supplied</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Highest Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredClients.length === 0 ? (
                    <tr><td colSpan={4} className="px-6 py-16 text-center text-sm text-muted-foreground">No clients match the current filters.</td></tr>
                  ) : filteredClients.map((client) => {
                    const riskOrder: RiskLevel[] = ["Critical", "High", "Medium", "Low"];
                    const highestRisk = riskOrder.find((r) => client.parts.some((p) => p.risk === r)) as RiskLevel;
                    return (
                      <React.Fragment key={client.clientName}>
                        <tr className="hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => toggleRow(client.clientName)}>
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
                            <div className="flex items-center gap-2.5">
                              <span className={`inline-flex items-center justify-center rounded-md px-2.5 py-1 text-sm font-bold tabular-nums min-w-[3rem] ${riskScoreBg[highestRisk]}`}>
                                {Math.max(...client.parts.map((p) => p.riskScore))}
                              </span>
                              <span className={`flex items-center gap-1.5 text-xs font-semibold ${riskTextStyles[highestRisk]}`}>
                                <span className={`inline-block h-2 w-2 rounded-full ${riskDotStyles[highestRisk]}`} />
                                {highestRisk}
                              </span>
                            </div>
                          </td>
                        </tr>
                        {expandedRows.has(client.clientName) && (
                          <tr className="bg-muted/30 border-b border-border">
                            <td className="px-4 py-2" />
                            <td className="px-6 py-2 pl-14">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">Product</span>
                            </td>
                            <td className="px-6 py-2">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">Product Details</span>
                            </td>
                            <td className="px-6 py-2">
                              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">Risk Score</span>
                            </td>
                          </tr>
                        )}
                        {expandedRows.has(client.clientName) && client.parts.map((part) => {
                          const partPopoverKey = `client-${client.clientName}-${part.productId}`;
                          const partBtnRef = getButtonRef(partPopoverKey);
                          return (
                            <tr key={`${client.clientName}-${part.productId}`} className="bg-muted/10 hover:bg-muted/20 transition-colors">
                              <td className="px-4 py-3" />
                              <td className="px-6 py-3 pl-14">
                                <div className="relative flex items-center gap-3">
                                  <div className="h-8 w-8 rounded-lg overflow-hidden bg-muted border border-border shrink-0">
                                    <img src={part.imageUrl} alt={part.productName} className="h-full w-full object-cover"
                                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                                  </div>
                                  <div>
                                    <button ref={partBtnRef}
                                      onClick={(e) => { e.stopPropagation(); setOpenPopover(openPopover === partPopoverKey ? null : partPopoverKey); }}
                                      className="text-sm font-medium text-foreground hover:text-primary transition-colors text-left">
                                      {part.productName}
                                    </button>
                                    <p className="text-xs text-muted-foreground font-mono mt-0.5">{part.partNumber}</p>
                                  </div>
                                  {openPopover === partPopoverKey && (
                                    <ProductPopover data={part as unknown as PopoverData} onClose={() => setOpenPopover(null)} anchorRef={partBtnRef} />
                                  )}
                                </div>
                              </td>
                              <td className="px-6 py-3">
                                <div className="flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                                  <span className="text-foreground font-medium">{part.madeProduct}</span>
                                  <span className="text-muted-foreground/40">·</span>
                                  <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">{part.clientPartNumber}</span>
                                  <span className="text-muted-foreground/40">·</span>
                                  <span>{part.type}</span>
                                </div>
                              </td>
                              <td className="px-6 py-3">
                                <div className="flex items-center gap-2.5">
                                  <span className={`inline-flex items-center justify-center rounded-md px-2.5 py-1 text-sm font-bold tabular-nums min-w-[3rem] ${riskScoreBg[part.risk]}`}>
                                    {part.riskScore}
                                  </span>
                                  <span className={`flex items-center gap-1.5 text-xs font-semibold ${riskTextStyles[part.risk]}`}>
                                    <span className={`inline-block h-2 w-2 rounded-full ${riskDotStyles[part.risk]}`} />
                                    {part.risk}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </React.Fragment>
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