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
import { useState } from "react"

const schema = z.object({
  firstName: z
    .string()
    .regex(/^[a-zA-Z- ]+$/, "Name can only contain letters, dashes, or spaces")
    .min(1, "Must be at least 1 character")
    // .optional().transform(v => v ?? null)
    ,
  lastName: z
    .string()
    .regex(/^[a-zA-Z- ]+$/, "Name can only contain letters, dashes, or spaces")
    .min(1, "Must be at least 1 character")
    // .optional().transform(v => v ?? null)
    ,
});

type Props = { 
  userAccessId?: number; 
  clientSupplierId?: number; 
  onSaved?: () => void 
}

export default function EditAdminForm({ userAccessId, clientSupplierId, onSaved } : Props) {
  const handleSubmitAction = async (data: z.infer<typeof schema> & { userRole?: string; clientSupplierId?: number }) => {
    if (!userAccessId) {
      console.error("No userAccessId provided for EditAdminForm");
      throw new Error("Missing userAccessId");
    }

    const payload = { ...data, clientSupplierId: data.clientSupplierId ?? clientSupplierId };
    console.log(clientSupplierId);
    
    try {
      const res = await fetchWithAuthClient({
        path: `/api/admin/user-access/${userAccessId}`,
        method: "PATCH",
        body: payload,
      });

      if (!res.ok) {
        console.error("Failed to submit admin edit", res);
        throw new Error("Failed to submit admin edit");
      }
    } catch (err) {
      console.error("Submit error", err);
      throw err;
    }

    
  }
  const [role, setRole] = useState("BASE");
  const [dropDownTxt, setDropDownTxt] = useState("Base");
  const roleLabels: Record<string, string> = {
    ADMIN: "Admin",
    BASE: "Base",
    INACTIVE: "Inactive",
  }
  
  return (
    <ZodForm
      validationSchema={schema}
      formSubmit={handleSubmitAction}
      onSuccess={() => { onSaved?.(); }}
      extraValues={{ userRole: role, clientSupplierId }}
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
                <DropdownMenuRadioGroup value={role} onValueChange={(v) => { setRole(v); setDropDownTxt(roleLabels[v]); }}>
                  <DropdownMenuRadioItem key="admin" value="ADMIN">Admin</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem key="base" value="BASE">Base</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem key="inactive" value="INACTIVE">Inactive</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </Field>,
      ]}
    />
  );
}
