"use client";
import * as React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCompany } from "../context/CompanyContext";
import { Button } from "../ui/button";
import { ChevronDown } from "lucide-react";

function CustomerDropdown() {
  const { selectedCompanyId, setSelectedCompany, relationships } = useCompany();

  // Find the active relationship to extract the human-readable name
  const activeRelationship = relationships.find(
    (r) => r.clientId === selectedCompanyId
  );

  // Determine what to display on the trigger button
  const displayLabel =
    selectedCompanyId === "DEFAULT"
      ? "All Customers"
      : activeRelationship?.clientName || "Unknown Client";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" className="w-full justify-between">
          <span className="truncate">{displayLabel}</span>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-full min-w-60">
        <DropdownMenuRadioGroup
          value={selectedCompanyId || "DEFAULT"}
          onValueChange={setSelectedCompany}
        >
          <DropdownMenuRadioItem key="default" value="DEFAULT">
            All Customers
          </DropdownMenuRadioItem>

          {relationships.map((relationship) => (
            <DropdownMenuRadioItem
              key={relationship.clientId}
              value={relationship.clientId}
            >
              {/* Display the human-readable name here */}
              {relationship.clientName || "Unknown Client"}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default CustomerDropdown;