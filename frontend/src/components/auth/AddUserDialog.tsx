import React, { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import ZodForm from "@/components/auth/ZodForm";
import { fetchWithAuth } from "@/lib/utils/fetchWithAuth";
import { useCompany } from "@/components/context/CompanyContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";

const newUserSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .regex(/^[a-zA-Z- ]+$/, "Name can only contain letters, dashes, or spaces"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .regex(/^[a-zA-Z- ]+$/, "Name can only contain letters, dashes, or spaces"),
  email: z.email("Please enter a valid email address"),
});

type NewUserFormData = z.infer<typeof newUserSchema>;

interface AddUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AddUserDialog: React.FC<AddUserDialogProps> = ({ isOpen, onClose, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { relationships, selectedCompanyId } = useCompany();

  const handleAddUserSubmit = async (formData: NewUserFormData) => {
    setIsSubmitting(true);
    try {
      // Build payload expected by the backend
      const rel = relationships.find((r) => r.clientSupplierId.toString() === selectedCompanyId);

      if (!rel) throw new Error("No client-supplier relationship selected");

      const data = {
        clientId: rel.clientId,
        supplierId: rel.supplierId,
        inviterEmail: rel.userEmail,
        inviteeEmail: formData.email,
        userRole: "BASE",
      };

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
      if (onSuccess) onSuccess(); // if onSuccess fn. exists, call it
      onClose();
    } catch (err: any) {
      console.error("Failed to create user:", err);
      const message =
        (err && (err.message || err.detail)) ||
        (err?.response && (await JSON.parse(err.response))) ||
        `Request failed${err?.status ? ` (${err.status})` : ""}`;
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-card">
        <DialogHeader>
          <DialogTitle className="text-3xl text-center font-bold">Create New User</DialogTitle>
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
