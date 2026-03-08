import { ChevronDown, Users } from "lucide-react";
import { useCompany } from "../context/CompanyContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function CustomerDropdown() {
  const { selectedCompanyId, setSelectedCompany, relationships } = useCompany();

  // Find label for current selection based on clientSupplierId
  const currentSelection = relationships.find(
    (rel) => rel.clientSupplierId.toString() === selectedCompanyId
  );

  const displayName =
    selectedCompanyId === "DEFAULT"
      ? "All Customers"
      : currentSelection?.supplierName || "Select Supplier";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center justify-between px-2 py-1 outline-hidden cursor-pointer">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border bg-background shadow-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
          </div>
          <span className="truncate text-xl font-semibold">
            {displayName}
          </span>
        </div>
        <ChevronDown className="h-4 w-4 opacity-50" />
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-64" align="start" side="bottom" sideOffset={8}>
        <DropdownMenuRadioGroup
          value={selectedCompanyId}
          onValueChange={setSelectedCompany}
        >
          {/* Default "All" option */}
          <DropdownMenuRadioItem
            value="DEFAULT"
            className="cursor-pointer font-medium"
          >
            All Customers
          </DropdownMenuRadioItem>

          <div className="h-px bg-border my-1" />

          {/* Dynamic Supplier List */}
          {relationships.map((rel) => (
            <DropdownMenuRadioItem
              key={rel.clientSupplierId}
              value={rel.clientSupplierId.toString()}
              className="cursor-pointer"
            >
              <div className="flex flex-col">
                <span className="font-medium">{rel.supplierName}</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  ID: {rel.supplierId}
                </span>
              </div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}