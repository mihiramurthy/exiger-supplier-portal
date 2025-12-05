"use client";

import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Field, FieldGroup, FieldLabel } from '../ui/field';

interface FilterState {
  firstName: string;
  lastName: string;
  email: string;
  status: string;
}

interface FilterBarProps {
  onApplyFilters: (filters: FilterState) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ onApplyFilters }) => {
  const initialFilters: FilterState = {
    firstName: '',
    lastName: '',
    email: '',
    status: '',
  };
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setFilters(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = () => {
    onApplyFilters(filters);
    console.log("Applying filters:", filters);
  };

  const handleReset = () => {
    setFilters(initialFilters);
    onApplyFilters(initialFilters); 
    console.log("Resetting filters.");
  };

  return (
    <div className="bg-gray-50 p-6 rounded-lg shadow-inner border border-gray-200">
      <FieldGroup className="grid grid-cols-1 md:grid-cols-4 gap-4">
        

        <Field>
          <FieldLabel htmlFor="firstName">FIRST NAME</FieldLabel>
          <Input id="firstName" type="text" value={filters.firstName} onChange={handleInputChange} placeholder="Enter first name" />
        </Field>

        <Field>
          <FieldLabel htmlFor="lastName">LAST NAME</FieldLabel>
          <Input id="lastName" type="text" value={filters.lastName} onChange={handleInputChange} placeholder="Enter last name" />
        </Field>

        
        <Field>
          <FieldLabel htmlFor="email">EMAIL</FieldLabel>
          <Input id="email" type="email" value={filters.email} onChange={handleInputChange} placeholder="Enter email address" />
        </Field>

        
        <Field>
          <FieldLabel htmlFor="status">STATUS</FieldLabel>
          <select
            id="status"
            value={filters.status}
            onChange={handleInputChange}
            className="w-full border border-gray-300 rounded-md p-2 focus:ring-green-500 focus:border-green-500 h-[42px] text-sm"
          >
            <option value="">Select Status...</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
          </select>
        </Field>
      </FieldGroup>
      
      {}
      <div className="flex justify-end space-x-3 mt-6">
        <Button
          onClick={handleSubmit}
          className="bg-green-600 hover:bg-green-700"
        >
          Filter
        </Button>
        <Button
          variant="secondary"
          onClick={handleReset}
        >
          Reset
        </Button>
      </div>
    </div>
  );
};