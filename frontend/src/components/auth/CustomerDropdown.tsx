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
import { ChevronDown, UserRoundCog } from "lucide-react";

function CustomerDropdown() {
  const { selectedCompanyId, setSelectedCompany, relationships } = useCompany();

  // Find the active relationship to extract the human-readable name and role
  const activeRelationship = relationships.find(
    (r) => r.clientId === selectedCompanyId
  );

  // Determine what to display on the trigger button
  const displayLabel =
    selectedCompanyId === "DEFAULT"
      ? "All Customers"
      : activeRelationship?.clientName || "Unknown Client";

  // Check if the currently selected company has admin privileges
  const isActiveAdmin = activeRelationship?.userRole === "ADMIN";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" className="w-full justify-between gap-2">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="truncate">{displayLabel}</span>
            {/* Conditionally render admin icon on the trigger button */}
            {isActiveAdmin && (
              <UserRoundCog className="h-4 w-4 opacity-100 shrink-0" />
            )}
          </div>
          <ChevronDown className="h-4 w-4 opacity-50 shrink-0" />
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
              <div className="flex w-full items-center justify-between gap-2">
                {/* Display the human-readable name here */}
                <span className="truncate">
                  {relationship.clientName || "Unknown Client"}
                </span>

                {/* Conditionally render the admin icon in the list */}
                {relationship.userRole === "ADMIN" && (
                  <UserRoundCog className="h-4 w-4 opacity-100 shrink-0" />
                )}
              </div>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default CustomerDropdown;