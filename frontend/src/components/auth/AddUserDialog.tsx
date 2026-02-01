"use client";

import React from "react";
import { z } from "zod";
import ZodForm from "@/components/auth/ZodForm";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "../ui/dialog";

interface AddUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const newUserSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .regex(/^[a-zA-Z- ]+$/, "Name can only contain letters, dashes, or spaces"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .regex(/^[a-zA-Z- ]+$/, "Name can only contain letters, dashes, or spaces"),
  email: z.string().email("Please enter a valid email address"),
});
const handleAddUserSubmit = async (data: z.infer<typeof newUserSchema>) => {
  console.log("Attempting to create new user with data:", data); //TODO: actually submit to backend
};

export const AddUserDialog: React.FC = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant={"outline"} className="mb-4">
          Add New User
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold">Create New User</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto">
          <ZodForm
            validationSchema={newUserSchema}
            formSubmit={async (data) => {
              await handleAddUserSubmit(data);
            }}
            buttonText="Create User"
            className="p-0 border-none shadow-none"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};
