import React, { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// ─── Types ────────────────────────────────────────────────────────────────────

export type RiskLevel = "High" | "Medium" | "Low" | "None";

export type ClientUsage = {
  clientId: string;
  clientName: string;
  /** URL or path to the client's logo image */
  clientLogoUrl?: string;
  /** Products this client uses the part for */
  products: string[];
  /** Per-client risk ratings */
  risk: RiskLevel;
  supplierRisk: RiskLevel;
};

export type ProductRow = {
  id: string;
  partComponent: string;
  type: string;
  clients: ClientUsage[];
  risk: RiskLevel;
  supplierRisk: RiskLevel;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const RISK_DOT: Record<RiskLevel, string> = {
  High: "bg-red-500",
  Medium: "bg-yellow-400",
  Low: "bg-green-500",
  None: "bg-gray-300",
};

function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`inline-block h-2.5 w-2.5 rounded-full shrink-0 ${RISK_DOT[level]}`} />
      <span className="text-sm font-medium">{level}</span>
    </span>
  );
}

function SortableHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <TableHead
      className={`text-muted-foreground font-semibold select-none ${className ?? ""}`}
    >
      <span className="flex items-center gap-1 cursor-pointer hover:text-foreground transition-colors">
        {children}
        <ChevronDown className="h-3.5 w-3.5 opacity-60" />
      </span>
    </TableHead>
  );
}

// ─── Sub-header row shown when a part is expanded ─────────────────────────────

function ExpansionSubHeader() {
  return (
    <TableRow className="bg-muted/50 hover:bg-muted/50 border-b border-border/60">
      {/* col 1: checkbox spacer */}
      <TableCell className="py-2" />
      {/* col 2: Part/Component → shows "Client" label */}
      <TableCell className="py-2">
        <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide pl-6">
          Client
          <ChevronDown className="h-3 w-3 opacity-60" />
        </span>
      </TableCell>
      {/* col 3: Type → empty */}
      <TableCell className="py-2" />
      {/* col 4: Client (main header) → empty */}
      <TableCell className="py-2" />
      {/* col 5: Products */}
      <TableCell className="py-2">
        <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Products
          <ChevronDown className="h-3 w-3 opacity-60" />
        </span>
      </TableCell>
      {/* col 6: Risk */}
      <TableCell className="py-2">
        <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Risk
          <ChevronDown className="h-3 w-3 opacity-60" />
        </span>
      </TableCell>
      {/* col 7: Supplier Risk */}
      <TableCell className="py-2">
        <span className="flex items-center gap-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Supplier Risk
          <ChevronDown className="h-3 w-3 opacity-60" />
        </span>
      </TableCell>
    </TableRow>
  );
}

// ─── Client row in the expanded section ───────────────────────────────────────

function ClientExpansionRow({ client }: { client: ClientUsage }) {
  return (
    <TableRow className="bg-background hover:bg-muted/20 transition-colors border-b border-border/40">
      {/* col 1: checkbox spacer */}
      <TableCell />

      {/* col 2: Part/Component → client logo + name */}
      <TableCell>
        <div className="flex items-center gap-3 pl-6">
          <div className="h-9 w-9 rounded border bg-muted flex items-center justify-center overflow-hidden shrink-0">
            {client.clientLogoUrl ? (
              <img
                src={client.clientLogoUrl}
                alt={`${client.clientName} logo`}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="text-xs font-bold text-muted-foreground">
                {client.clientName.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <span className="font-medium text-sm">{client.clientName}</span>
        </div>
      </TableCell>

      {/* col 3: Type → empty */}
      <TableCell />

      {/* col 4: Client (main header) → empty */}
      <TableCell />

      {/* col 5: Products */}
      <TableCell>
        <div className="flex flex-col gap-1">
          {client.products.map((product) => (
            <span key={product} className="text-sm text-foreground/80">
              {product}
            </span>
          ))}
        </div>
      </TableCell>

      {/* col 6: Risk */}
      <TableCell>
        <RiskBadge level={client.risk} />
      </TableCell>

      {/* col 7: Supplier Risk */}
      <TableCell>
        <RiskBadge level={client.supplierRisk} />
      </TableCell>
    </TableRow>
  );
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const DEFAULT_ROWS: ProductRow[] = [
  {
    id: "1",
    partComponent: "Front Pocket",
    type: "Metal",
    risk: "High",
    supplierRisk: "Medium",
    clients: [
      {
        clientId: "c1",
        clientName: "Hilton Hotels",
        products: ["Amenity Kit A", "Travel Pouch XL", "Minibar Caddy"],
        risk: "High",
        supplierRisk: "Medium",
      },
      {
        clientId: "c2",
        clientName: "Marriott",
        products: ["Executive Kit", "Welcome Bag"],
        risk: "Medium",
        supplierRisk: "Low",
      },
      {
        clientId: "c3",
        clientName: "Hyatt",
        products: ["Spa Kit"],
        risk: "Low",
        supplierRisk: "Medium",
      },
    ],
  },
  {
    id: "2",
    partComponent: "Side Pocket",
    type: "Nylon",
    risk: "High",
    supplierRisk: "Medium",
    clients: [
      {
        clientId: "c1",
        clientName: "Hilton Hotels",
        products: ["Minibar Caddy", "Pool Bag", "Key Card Holder"],
        risk: "High",
        supplierRisk: "Medium",
      },
      {
        clientId: "c4",
        clientName: "IHG",
        products: ["Compact Kit", "Overnight Bag"],
        risk: "Medium",
        supplierRisk: "Medium",
      },
      {
        clientId: "c5",
        clientName: "Accor",
        products: ["Standard Kit"],
        risk: "Low",
        supplierRisk: "Low",
      },
    ],
  },
  {
    id: "3",
    partComponent: "Zipper",
    type: "Metal",
    risk: "High",
    supplierRisk: "Medium",
    clients: [
      {
        clientId: "c1",
        clientName: "Hilton Hotels",
        products: ["Amenity Kit A", "Travel Pouch XL"],
        risk: "High",
        supplierRisk: "Medium",
      },
      {
        clientId: "c2",
        clientName: "Marriott",
        products: ["Executive Kit", "Welcome Bag", "Suite Bag"],
        risk: "High",
        supplierRisk: "High",
      },
      {
        clientId: "c3",
        clientName: "Hyatt",
        products: ["Spa Kit", "Pool Bag", "Golf Kit", "Business Kit"],
        risk: "Medium",
        supplierRisk: "Medium",
      },
    ],
  },
  {
    id: "4",
    partComponent: "Zipper",
    type: "Metal",
    risk: "Low",
    supplierRisk: "Medium",
    clients: [
      {
        clientId: "c6",
        clientName: "Best Western",
        products: ["Budget Kit", "Overnight Bag"],
        risk: "Low",
        supplierRisk: "Medium",
      },
      {
        clientId: "c7",
        clientName: "Radisson",
        products: ["Comfort Kit", "Travel Set"],
        risk: "Low",
        supplierRisk: "Low",
      },
      {
        clientId: "c8",
        clientName: "Wyndham",
        products: ["Standard Kit"],
        risk: "Low",
        supplierRisk: "Medium",
      },
    ],
  },
];

// ─── Main component ───────────────────────────────────────────────────────────

interface ProductTableProps {
  rows?: ProductRow[];
}

export default function ProductTable({ rows = DEFAULT_ROWS }: ProductTableProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
    // Mirror expand/collapse to checkbox state
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (!selectedIds.has(id)) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selectedIds.size === rows.length) {
      setSelectedIds(new Set());
      setExpandedIds(new Set());
    } else {
      setSelectedIds(new Set(rows.map((r) => r.id)));
      setExpandedIds(new Set(rows.map((r) => r.id)));
    }
  }

  const allSelected = selectedIds.size === rows.length && rows.length > 0;

  return (
    <div className="w-full rounded-xl border bg-card shadow-sm overflow-hidden">
      <Table>
        {/* ── Main header ── */}
        <TableHeader>
          <TableRow className="bg-muted/30 hover:bg-muted/30">
            <TableHead className="w-10">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                className="h-4 w-4 rounded border-gray-300 accent-primary cursor-pointer"
                aria-label="Select all rows"
              />
            </TableHead>
            <TableHead className="font-semibold text-muted-foreground">Part/Component</TableHead>
            <TableHead className="font-semibold text-muted-foreground">Type</TableHead>
            <SortableHeader>Client</SortableHeader>
            <SortableHeader>Products</SortableHeader>
            <SortableHeader>Risk</SortableHeader>
            <SortableHeader>Supplier Risk</SortableHeader>
          </TableRow>
        </TableHeader>

        <TableBody>
          {rows.map((row) => {
            const isExpanded = expandedIds.has(row.id);
            const isSelected = selectedIds.has(row.id);
            const clientCount = row.clients.length;
            const productCount = row.clients.reduce((sum, c) => sum + c.products.length, 0);

            return (
              <React.Fragment key={row.id}>
                {/* ── Main part/component row ── */}
                <TableRow
                  className={`cursor-pointer transition-colors ${isExpanded ? "bg-muted/20" : "hover:bg-muted/10"
                    }`}
                  onClick={() => toggleExpand(row.id)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(row.id)}
                      className="h-4 w-4 rounded border-gray-300 accent-primary cursor-pointer"
                      aria-label={`Select ${row.partComponent}`}
                    />
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2 font-medium">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                      {row.partComponent}
                    </div>
                  </TableCell>

                  <TableCell className="text-muted-foreground">{row.type}</TableCell>

                  <TableCell className="text-muted-foreground">
                    {clientCount} {clientCount === 1 ? "Client" : "Clients"}
                  </TableCell>

                  <TableCell className="text-muted-foreground">
                    {productCount} {productCount === 1 ? "Product" : "Products"}
                  </TableCell>

                  <TableCell>
                    <RiskBadge level={row.risk} />
                  </TableCell>

                  <TableCell>
                    <RiskBadge level={row.supplierRisk} />
                  </TableCell>
                </TableRow>

                {/* ── Expanded section: sub-header + client rows ── */}
                {isExpanded && (
                  <>
                    <ExpansionSubHeader />
                    {row.clients.map((client) => (
                      <ClientExpansionRow key={client.clientId} client={client} />
                    ))}
                  </>
                )}
              </React.Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
