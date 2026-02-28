import React, { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronDown, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/ui/table";
import { RiskBadge } from "@/components/ui/risk-badge";
import { AlphabetFilter } from "./AlphabetFilter";
import { CatalogSearchBar } from "./CatalogSearchBar";
import {
  type RiskLevel,
  type ClientUsage,
  type ProductRow,
  type SortField,
  type SortOrder,
  type ClientSortField,
  RISK_ORDER,
} from "./types";

export type { RiskLevel, ClientUsage, ProductRow, SortField, SortOrder, ClientSortField };


//implement clickable column header that cycles none -> ascending -> descending
//similar to the filters in other pages
function SortableHead({
  field,
  label,
  sortField,
  sortOrder,
  onSort,
}: {
  field: SortField;
  label: string;
  sortField: SortField | null;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
}) {
  const isActive = sortField === field;

  const Icon = isActive
    ? sortOrder === "ascending"
      ? ArrowUp
      : ArrowDown
    : ArrowUpDown;

  return (
    <TableHead>
      <button
        onClick={() => onSort(field)}
        className="flex items-center gap-1 font-semibold text-muted-foreground hover:text-foreground transition-colors select-none"
      >
        {label}
        <Icon className={`w-4 h-4 ${isActive ? "opacity-100" : "opacity-40"}`} />
      </button>
    </TableHead>
  );
}

//clickable cell for the expanded sub-header row
function ClientSortableCell({
  field,
  label,
  sortField,
  sortOrder,
  onSort,
  className,
}: {
  field: ClientSortField;
  label: string;
  sortField: ClientSortField | null;
  sortOrder: SortOrder;
  onSort: (field: ClientSortField) => void;
  className?: string;
}) {
  const isActive = sortField === field;
  const Icon = isActive
    ? sortOrder === "ascending"
      ? ArrowUp
      : ArrowDown
    : ArrowUpDown;

  return (
    <TableCell className={`py-2 ${className ?? ""}`}>
      <button
        onClick={() => onSort(field)}
        className="flex items-center gap-1 text-xs font-semibold text-muted-foreground uppercase tracking-wide hover:text-foreground transition-colors select-none"
      >
        {label}
        <Icon className={`w-3 h-3 ${isActive ? "opacity-100" : "opacity-40"}`} />
      </button>
    </TableCell>
  );
}

//upon expansion, this sub-header appears with sortable columns
function ExpansionSubHeader({
  sortField,
  sortOrder,
  onSort,
}: {
  sortField: ClientSortField | null;
  sortOrder: SortOrder;
  onSort: (field: ClientSortField) => void;
}) {
  return (
    <TableRow className="bg-muted/50 hover:bg-muted/50 border-b border-border/60">
      {/* empty cells */}
      <TableCell className="py-2" />
      {/* client name column */}
      <ClientSortableCell
        field="clientName"
        label="Client"
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={onSort}
        className="pl-0"
      />
      {/* empty cells 3-4 */}
      <TableCell className="py-2" />
      <TableCell className="py-2" />
      {/* products column */}
      <ClientSortableCell
        field="products"
        label="Products"
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={onSort}
      />
      {/* risk column */}
      <ClientSortableCell
        field="risk"
        label="Risk"
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={onSort}
      />
      {/* supplier risk column */}
      <ClientSortableCell
        field="supplierRisk"
        label="Supplier Risk"
        sortField={sortField}
        sortOrder={sortOrder}
        onSort={onSort}
      />
    </TableRow>
  );
}

//single client row inside an expanded part section
function ClientExpansionRow({ client }: { client: ClientUsage }) {
  return (
    <TableRow className="bg-background hover:bg-muted/20 border-b border-border/40">
      <TableCell />

      {/* client logo and name */}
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

      {/* empty column "Type" */}
      <TableCell />

      {/* empty column "Client" */}
      <TableCell />

      {/* products list */}
      <TableCell>
        <div className="flex flex-col gap-1">
          {client.products.map((product) => (
            <span key={product} className="text-sm text-foreground/80">
              {product}
            </span>
          ))}
        </div>
      </TableCell>

      {/* risk */}
      <TableCell>
        <RiskBadge level={client.risk} />
      </TableCell>

      {/* supplier risk */}
      <TableCell>
        <RiskBadge level={client.supplierRisk} />
      </TableCell>
    </TableRow>
  );
}

//Mock data
const DEFAULT_ROWS: ProductRow[] = [
  {
    id: "1",
    partId: "PKT-001",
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
    partId: "PKT-002",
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
    partId: "ZIP-001",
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
    partId: "ZIP-002",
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


//main table
interface ProductTableProps {
  rows?: ProductRow[];
}

export default function ProductTable({ rows = DEFAULT_ROWS }: ProductTableProps) {
  const [keyword, setKeyword] = useState("");
  const [idSearch, setIdSearch] = useState("");
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [sortAlpha, setSortAlpha] = useState(false);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);
  const [clientSortMap, setClientSortMap] = useState<
    Map<string, { field: ClientSortField; order: SortOrder }>
  >(new Map());
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  function handleSort(field: SortField) {
    if (sortField !== field) {
      setSortField(field);
      setSortOrder("ascending");
    } else if (sortOrder === "ascending") {
      setSortOrder("descending");
    } else if (sortOrder === "descending") {
      setSortField(null);
      setSortOrder(null);
    } else {
      setSortOrder("ascending");
    }
  }

  function handleClientSort(rowId: string, field: ClientSortField) {
    setClientSortMap((prev) => {
      const next = new Map(prev);
      const current = next.get(rowId);
      if (!current || current.field !== field) {
        next.set(rowId, { field, order: "ascending" });
      } else if (current.order === "ascending") {
        next.set(rowId, { field, order: "descending" });
      } else {
        next.delete(rowId);
      }
      return next;
    });
  }

  function sortClients(rowId: string, clients: ClientUsage[]): ClientUsage[] {
    const sort = clientSortMap.get(rowId);
    if (!sort || !sort.order) return clients;
    const { field, order } = sort;
    return [...clients].sort((a, b) => {
      let cmp = 0;
      switch (field) {
        case "clientName":
          cmp = a.clientName.localeCompare(b.clientName);
          break;
        case "products":
          cmp = a.products.length - b.products.length;
          break;
        case "risk":
          cmp = RISK_ORDER[a.risk] - RISK_ORDER[b.risk];
          break;
        case "supplierRisk":
          cmp = RISK_ORDER[a.supplierRisk] - RISK_ORDER[b.supplierRisk];
          break;
      }
      return order === "ascending" ? cmp : -cmp;
    });
  }

  const visibleRows = useMemo(() => {
    let result = rows;

    if (keyword.trim()) {
      const kw = keyword.trim().toLowerCase();
      result = result.filter(
        (r) =>
          r.partComponent.toLowerCase().includes(kw) ||
          r.type.toLowerCase().includes(kw) ||
          r.clients.some(
            (c) =>
              c.clientName.toLowerCase().includes(kw) ||
              c.products.some((p) => p.toLowerCase().includes(kw))
          )
      );
    }

    if (idSearch.trim()) {
      const q = idSearch.trim().toLowerCase();
      result = result.filter((r) => r.partId.toLowerCase().includes(q));
    }

    if (activeLetter) {
      result = result.filter((r) =>
        r.partComponent.toUpperCase().startsWith(activeLetter)
      );
    }

    //column sort: applied after filters, overrides the A-Z toggle
    if (sortField && sortOrder) {
      result = [...result].sort((a, b) => {
        let cmp = 0;
        switch (sortField) {
          case "partComponent":
            cmp = a.partComponent.localeCompare(b.partComponent);
            break;
          case "type":
            cmp = a.type.localeCompare(b.type);
            break;
          case "clients":
            cmp = a.clients.length - b.clients.length;
            break;
          case "products":
            cmp =
              a.clients.reduce((s, c) => s + c.products.length, 0) -
              b.clients.reduce((s, c) => s + c.products.length, 0);
            break;
          case "risk":
            cmp = RISK_ORDER[a.risk] - RISK_ORDER[b.risk];
            break;
          case "supplierRisk":
            cmp = RISK_ORDER[a.supplierRisk] - RISK_ORDER[b.supplierRisk];
            break;
        }
        return sortOrder === "ascending" ? cmp : -cmp;
      });
    } else if (sortAlpha) {
      result = [...result].sort((a, b) =>
        a.partComponent.localeCompare(b.partComponent)
      );
    }

    return result;
  }, [rows, keyword, idSearch, activeLetter, sortAlpha, sortField, sortOrder]);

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
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (!selectedIds.has(id)) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selectedIds.size === visibleRows.length) {
      setSelectedIds(new Set());
      setExpandedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleRows.map((r) => r.id)));
      setExpandedIds(new Set(visibleRows.map((r) => r.id)));
    }
  }

  const allSelected =
    visibleRows.length > 0 && selectedIds.size === visibleRows.length;

  const filtersActive = !!(keyword || idSearch || activeLetter);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="text-2xl font-semibold">Product Catalog</h2>
        </CardTitle>

        <AlphabetFilter
          sortAlpha={sortAlpha}
          onToggleSort={() => setSortAlpha((v) => !v)}
          activeLetter={activeLetter}
          onLetterClick={(letter) =>
            setActiveLetter((prev) => (prev === letter ? null : letter))
          }
        />

        <CatalogSearchBar
          keyword={keyword}
          onKeywordChange={setKeyword}
          idSearch={idSearch}
          onIdSearchChange={setIdSearch}
          resultCount={visibleRows.length}
          filtersActive={filtersActive}
          onClearFilters={() => {
            setKeyword("");
            setIdSearch("");
            setActiveLetter(null);
          }}
        />
      </CardHeader>

      <CardContent className="px-0 pb-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="w-10 px-4">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="h-4 w-4 rounded border-gray-300 accent-primary cursor-pointer"
                  aria-label="Select all rows"
                />
              </TableHead>
              <SortableHead field="partComponent" label="Part/Component" sortField={sortField} sortOrder={sortOrder} onSort={handleSort} />
              <SortableHead field="type" label="Type" sortField={sortField} sortOrder={sortOrder} onSort={handleSort} />
              <SortableHead field="clients" label="Client" sortField={sortField} sortOrder={sortOrder} onSort={handleSort} />
              <SortableHead field="products" label="Products" sortField={sortField} sortOrder={sortOrder} onSort={handleSort} />
              <SortableHead field="risk" label="Risk" sortField={sortField} sortOrder={sortOrder} onSort={handleSort} />
              <SortableHead field="supplierRisk" label="Supplier Risk" sortField={sortField} sortOrder={sortOrder} onSort={handleSort} />
            </TableRow>
          </TableHeader>

          <TableBody>
            {visibleRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-12 text-center text-muted-foreground text-sm"
                >
                  No parts match your search.
                </TableCell>
              </TableRow>
            ) : (
              visibleRows.map((row) => {
                const isExpanded = expandedIds.has(row.id);
                const isSelected = selectedIds.has(row.id);
                const clientCount = row.clients.length;
                const productCount = row.clients.reduce(
                  (sum, c) => sum + c.products.length,
                  0
                );

                return (
                  <React.Fragment key={row.id}>
                    <TableRow
                      className={`cursor-pointer transition-colors ${isExpanded ? "bg-muted/20" : ""
                        }`}
                      onClick={() => toggleExpand(row.id)}
                    >
                      <TableCell
                        className="px-4"
                        onClick={(e) => e.stopPropagation()}
                      >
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

                      <TableCell className="text-muted-foreground">
                        {row.type}
                      </TableCell>

                      <TableCell className="text-muted-foreground">
                        {clientCount} {clientCount === 1 ? "Client" : "Clients"}
                      </TableCell>

                      <TableCell className="text-muted-foreground">
                        {productCount}{" "}
                        {productCount === 1 ? "Product" : "Products"}
                      </TableCell>

                      <TableCell>
                        <RiskBadge level={row.risk} />
                      </TableCell>

                      <TableCell>
                        <RiskBadge level={row.supplierRisk} />
                      </TableCell>
                    </TableRow>

                    {/* expanded section */}
                    {isExpanded && (() => {
                      const rowSort = clientSortMap.get(row.id);
                      return (
                        <>
                          <ExpansionSubHeader
                            sortField={rowSort?.field ?? null}
                            sortOrder={rowSort?.order ?? null}
                            onSort={(field) => handleClientSort(row.id, field)}
                          />
                          {sortClients(row.id, row.clients).map((client) => (
                            <ClientExpansionRow
                              key={client.clientId}
                              client={client}
                            />
                          ))}
                        </>
                      );
                    })()}
                  </React.Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
