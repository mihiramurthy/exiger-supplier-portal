"use client";
import { useMemo } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { useCompany } from "../context/CompanyContext";
import { Button } from "../ui/button";
import { ChevronDown } from "lucide-react";

function CustomerDropdown() {
  const { selectedCompanyId, setSelectedCompany, relationships } = useCompany();

  // Find the label for the current ID, or default to "All Customers"
  const currentLabel = useMemo(() => {
    if (selectedCompanyId === "DEFAULT") return "All Customers";
    const found = relationships.find((r) => r.clientId === selectedCompanyId);
    return found ? found.clientId : "All Customers";
  }, [selectedCompanyId, relationships]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" className="w-full justify-between">
          {currentLabel}
          <ChevronDown className="h-4 w-4 ml-2" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-full min-w-60">
        <DropdownMenuRadioGroup
          value={selectedCompanyId}
          onValueChange={setSelectedCompany}
        >
          <DropdownMenuRadioItem value="DEFAULT">
            All Customers
          </DropdownMenuRadioItem>
          {relationships.map((relationship) => (
            <DropdownMenuRadioItem key={relationship.clientId} value={relationship.clientId}>
              {relationship.clientId}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default CustomerDropdown;
