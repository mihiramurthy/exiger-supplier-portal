"use client";

import React, { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Field, FieldGroup, FieldLabel } from "../ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const USER_ROLES = [
  { label: "Base", value: "base" },
  { label: "Admin", value: "admin" },
  { label: "Inactive", value: "inactive" },
];

export interface FilterState {
  firstName: string;
  lastName: string;
  email: string;
  status: string | undefined;
}

interface FilterBarProps {
  onApply: (filters: FilterState) => void;
  onReset: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ onApply, onReset }) => {
  const initialFilters: FilterState = {
    firstName: "",
    lastName: "",
    email: "",
    status: undefined,
  };
  
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFilters((prev) => ({ ...prev, [id]: value }));
  };

  const handleRoleChange = (newRole: string) => {
    const updatedFilters = {...filters, userRole: newRole};
    setFilters(updatedFilters);
    onFiltersChange(updatedFilters); // trigger backend call when role changes
  };

  const handleReset = () => {
    setFilters(initialFilters);
    onReset();
  };

  return (
    <div className="p-4 border rounded-lg bg-card">
      <FieldGroup className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <FieldLabel className="text-lg font-semibold col-span-4">Filter Users</FieldLabel>
        
        <Field>
          <FieldLabel htmlFor="firstName">First Name</FieldLabel>
          <Input
            id="firstName"
            value={filters.firstName}
            onChange={handleInputChange}
            placeholder="Search first name..."
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="lastName">Last Name</FieldLabel>
          <Input
            id="lastName"
            value={filters.lastName}
            onChange={handleInputChange}
            placeholder="Search last name..."
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            value={filters.email}
            onChange={handleInputChange}
            placeholder="Search email..."
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="status">User Role</FieldLabel>
          <Select
            key={filters.status}
            value={filters.status}
            onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Role</SelectLabel>
                <SelectItem value="BASE">Base</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>

      <div className="flex justify-end space-x-3 mt-6">
        <Button variant="outline" onClick={handleReset}>
          Reset
        </Button>
        <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
          Apply Filters
        </Button>
      </div>
    </div>
  );
};