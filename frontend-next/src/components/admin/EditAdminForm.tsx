"use client";
import ZodForm from "../auth/ZodForm";
import { z } from "zod";
import { Field, FieldLabel } from "@/components/ui/field";
import { fetchWithAuthClient } from "@/lib/fetch.client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { User } from "@/lib/types";

const schema = z.object({
  firstName: z
    .string()
    .optional()
    .default("")
    .transform((v) => v ?? null),
  lastName: z
    .string()
    .optional()
    .transform((v) => v ?? null),
});

type Props = {
  userInfo: User;
  onSaved?: () => void;
};

export default function EditAdminForm({ userInfo, onSaved }: Props) {
  const handleSubmitAction = async (
    data: z.infer<typeof schema> & { userRole?: string; clientSupplierId?: number }
  ) => {
    if (!userInfo.userAccessId) {
      console.error("No userAccessId provided for EditAdminForm");
      throw new Error("Missing userAccessId");
    }

    const payload = {
      ...data,
      clientSupplierId: data.clientSupplierId ?? userInfo.clientSupplierId,
    };

    try {
      const res = await fetchWithAuthClient({
        path: `/api/admin/user-access/${userInfo.userAccessId}`,
        method: "PATCH",
        body: payload,
      });

      if (!res.ok) {
        console.error("Failed to submit admin edit", res);
        toast.error("Failed to save changes");
        throw new Error("Failed to submit admin edit");
      }
    } catch (err) {
      toast.error("Failed to save changes");
      console.error("Submit error", err);
      throw err;
    }
  };
  const roleLabels: Record<string, string> = {
    ADMIN: "Admin",
    BASE: "Base",
    INACTIVE: "Inactive",
  };
  const [role, setRole] = useState<User["userRole"]>(userInfo.userRole);
  const [dropDownTxt, setDropDownTxt] = useState(roleLabels[userInfo.userRole] ?? "Base");

  return (
    <ZodForm
      className="bg-card border-none shadow-none"
      formTitle="Edit User"
      validationSchema={schema}
      formSubmit={handleSubmitAction}
      onSuccess={() => {
        onSaved?.();
      }}
      defaultValues={{
        firstName: userInfo.firstName,
        lastName: userInfo.lastName,
      }}
      extraValues={{ userRole: role, clientSupplierId: userInfo.clientSupplierId }}
      buttonText={"Save"}
      extraFields={[
        <Field>
          <FieldLabel>User Role</FieldLabel>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" className="w-full justify-between">
                {dropDownTxt}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-full min-w-60">
              <DropdownMenuRadioGroup
                value={role}
                onValueChange={(v) => {
                  setRole(v as User["userRole"]);
                  setDropDownTxt(roleLabels[v]);
                }}
              >
                <DropdownMenuRadioItem key="admin" value="ADMIN">
                  Admin
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem key="base" value="BASE">
                  Base
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem key="inactive" value="INACTIVE">
                  Inactive
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </Field>,
      ]}
    />
  );
}
