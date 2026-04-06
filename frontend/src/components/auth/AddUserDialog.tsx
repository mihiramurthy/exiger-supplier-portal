import React, { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import ZodForm from "@/components/auth/ZodForm";
import { fetchWithAuth } from "@/lib/utils/fetchWithAuth";
import { useCompany } from "@/components/context/CompanyContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";
import { Check, Copy } from "lucide-react";
import { Button } from "../ui/button";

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

interface InviteResponse {
  registrationUrl: string;
  expiresAt: string;
  inviteeEmail: string;
  inviterEmail: string;
}

function AddUserDialog({ isOpen, onClose, onSuccess }: AddUserDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { relationships, selectedCompanyId } = useCompany();
  const [inviteResponse, setInviteResponse] = useState<InviteResponse | null>(null);
  const [copied, setCopied] = useState(false); // for copying registration link

  const handleAddUserSubmit = async (formData: NewUserFormData) => {
    setIsSubmitting(true);
    try {
      const rel = relationships.find(
        (r) =>
          r.clientId === selectedCompanyId || r.clientSupplierId.toString() === selectedCompanyId
      );

      if (!rel) throw new Error("No client-supplier relationship selected");

      const data = {
        clientId: rel.clientId,
        supplierId: rel.supplierId,
        inviterEmail: rel.userEmail,
        inviteeEmail: formData.email,
        userRole: "BASE",
      };

      const response = await fetchWithAuth<InviteResponse>({
        path: "/admin/invite",
        options: {
          method: "POST",
          body: JSON.stringify(data),
          headers: {
            "Content-Type": "application/json",
          },
        },
      });

      // Show the invitation link instead of closing immediately
      setInviteResponse(response);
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

  const handleCopyLink = () => {
    if (inviteResponse) {
      navigator.clipboard.writeText(inviteResponse.registrationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Link copied to clipboard");
    }
  };

  const handleConfirmDone = () => {
    setInviteResponse(null);
    if (onSuccess) onSuccess(); // Refresh the AdminTable
    onClose();
  };

  if (inviteResponse) {
    return (
      <Dialog open={isOpen} onOpenChange={(open) => !open && handleConfirmDone()}>
        <DialogContent className="bg-card">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Invitation Link Generated</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Send this link to <span className="font-semibold">{inviteResponse.inviteeEmail}</span>{" "}
              to complete registration.
            </p>

            <div className="bg-muted p-4 rounded-lg break-all">
              <p className="text-xs text-muted-foreground mb-2">Registration Link:</p>
              <p className="text-sm font-mono">{inviteResponse.registrationUrl}</p>
            </div>

            <p className="text-xs text-muted-foreground">
              This link expires at {new Date(inviteResponse.expiresAt).toLocaleString()}
            </p>

            <div className="flex gap-2">
              <Button onClick={handleCopyLink} className="flex-1 gap-2" variant="outline">
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Link
                  </>
                )}
              </Button>
              <Button onClick={handleConfirmDone} className="flex-1">
                Done
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
  // Show form for initial user entry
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
}

export default AddUserDialog;
