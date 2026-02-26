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
}

export const FilterBar: React.FC<FilterBarProps> = ({ clientSupplierId, onFiltersChange }) => {
  const initialFilters: FilterState = {
    firstName: "",
    lastName: "",
    email: "",
    userRole: undefined,
    pageSize: PAGE_SIZE,
  };

  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFilters((prev) => ({ ...prev, [id]: value }));
  };

  const handleRoleChange = (newRole: string) => {
    setFilters((prev) => ({ ...prev, userRole: newRole }));
  };

  const handlePageSizeChange = (value: string) => {
    const updatedFilters = { ...filters, pageSize: parseInt(value) };
    setFilters(updatedFilters);
    onFiltersChange(updatedFilters); // trigger backend call when page size changes
  };

  const handleSubmit = () => {
    onFiltersChange(filters);
  };

  const handleReset = () => {
    const resetFilters = { ...initialFilters };
    setFilters({ ...initialFilters });
    onFiltersChange(resetFilters);
  };

  return (
    <div className="">
      <FieldGroup className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <FieldLabel className="text-lg font-semibold col-span-4">Filter Users</FieldLabel>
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
              <SelectValue placeholder="Select status" />
            </SelectTrigger>

            <SelectContent>
              <SelectGroup>
                <SelectLabel>Status</SelectLabel>
                <SelectItem value="BASE">Base</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel htmlFor="pageSize">Results Per Page</FieldLabel>
          <Select value={filters.pageSize.toString()} onValueChange={handlePageSizeChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectGroup>
                <SelectLabel>Page Size</SelectLabel>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>

      <div className="flex justify-end space-x-3 mt-6">
        <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
          Filter
        </Button>
        <Button variant="outline" onClick={handleReset}>
          Reset
        </Button>
      </div>
    </div>
  );
};
