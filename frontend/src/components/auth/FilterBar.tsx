"use client";

import React, { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Field, FieldGroup, FieldLabel } from "../ui/field";
import AddUserDialog from "./AddUserDialog";
import { UserRoundPlus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const PAGE_SIZE = 25;

interface FilterState {
  firstName: string;
  lastName: string;
  email: string;
  userRole: string | undefined;
  pageSize: number;
}

interface FilterBarProps {
  clientSupplierId: number;
  onFiltersChange: (filters: FilterState) => void;
  pageSize: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  clientSupplierId,
  onFiltersChange,
  pageSize,
}) => {
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const initialFilters: FilterState = {
    firstName: "",
    lastName: "",
    email: "",
    userRole: "",
    pageSize: PAGE_SIZE,
  };

  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    const updatedFilters = { ...filters, [id]: value };
    setFilters(updatedFilters);
    onFiltersChange(updatedFilters); // trigger backend call when input changes
  };

  const handleRoleChange = (newRole: string) => {
    const updatedFilters = { ...filters, userRole: newRole };
    setFilters(updatedFilters);
    onFiltersChange(updatedFilters); // trigger backend call when role changes
  };

  const handleReset = () => {
    const resetFilters = { ...initialFilters, pageSize };
    setFilters(resetFilters);
    onFiltersChange(resetFilters);
  };

  return (
    <div className="">
      <div className="flex items-center justify-between mb-2">
        <FieldLabel className="text-xl font-semibold">Filter Users</FieldLabel>
        <Button title="Add New User" className="w-17.5" onClick={() => setIsAddUserOpen(true)}>
          <UserRoundPlus className="size-6" />
        </Button>
        <AddUserDialog
          isOpen={isAddUserOpen}
          onClose={() => setIsAddUserOpen(false)}
          onSuccess={() => onFiltersChange(filters)}
        />
      </div>
      <FieldGroup className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_1fr_auto] gap-4">
        <Field>
          <FieldLabel htmlFor="firstName">First Name</FieldLabel>
          <Input
            id="firstName"
            type="text"
            value={filters.firstName}
            onChange={handleInputChange}
            placeholder="Enter first name"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="lastName">Last Name</FieldLabel>
          <Input
            id="lastName"
            type="text"
            value={filters.lastName}
            onChange={handleInputChange}
            placeholder="Enter last name"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            value={filters.email}
            onChange={handleInputChange}
            placeholder="Enter email address"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="status">User Role</FieldLabel>
          <Select value={filters.userRole} onValueChange={handleRoleChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select user role" />
            </SelectTrigger>

            <SelectContent>
              <SelectGroup>
                <SelectLabel>Role</SelectLabel>
                <SelectItem value="BASE">Base</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="DEACTIVATED">Deactivated</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <div className="mt-auto">
            <Button variant="outline" onClick={handleReset}>
              Reset
            </Button>
          </div>
        </Field>
      </FieldGroup>
    </div>
  );
};
