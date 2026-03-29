import React, { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import ZodForm from "@/components/auth/ZodForm";
import { Button } from "../ui/button";
import { fetchWithAuth } from "@/lib/utils/fetchWithAuth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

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

type NewUserFormData = z.infer<typeof newUserSchema>;

interface AddUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AddUserDialog: React.FC<AddUserDialogProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddUserSubmit = async (data: NewUserFormData) => {
    setIsSubmitting(true);
    try {
      await fetchWithAuth({
        path: "/admin/invite",
        options: {
          method: "POST",
          body: JSON.stringify(data),
          headers: {
            "Content-Type": "application/json",
          },
        },
      });
      toast.success("User created successfully");
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error("Failed to create user:", error);
      toast.error(error instanceof Error ? error.message : 'Failed to create user');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-card">
        <DialogHeader>
          <DialogTitle className="text-3xl font-bold">Create New User</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto">
          <ZodForm
            validationSchema={newUserSchema}
            formSubmit={handleAddUserSubmit}
            buttonText={isSubmitting ? "Creating..." : "Create User"}
            className="p-0 border-none shadow-none"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};
