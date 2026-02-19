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

interface FilterState {
  firstName: string;
  lastName: string;
  email: string;
  status: string | undefined;
}

export const FilterBar: React.FC = () => {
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

  const handleSubmit = () => {
    // onApplyFilters(filters);
    console.log("Applying filters:", filters); //TODO: actually do the filtering with backend
  };

  const handleReset = () => {
    setFilters({ ...initialFilters }); //TODO: actually reset the filtering with backend
    console.log("Resetting filters.");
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
          <Select
            key={filters.status}
            value={filters.status || undefined}
            onValueChange={(value) => setFilters((prev) => ({ ...prev, status: value }))}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>

            <SelectContent>
              <SelectGroup>
                <SelectLabel>Status</SelectLabel>
                <SelectItem value="base">Base</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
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
