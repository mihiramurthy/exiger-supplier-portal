"use client";

import ZodForm from "@/components/auth/ZodForm";
import { fetchWithAuth } from "@/lib/fetch";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchWithAuthClient } from "@/lib/fetch.client";

type VerifyEmailResponse = {
  emailExists: boolean;
  token: string;
};

type RegistrationResponse = {
  success: boolean;
  message: string;
  userEmail: string;
};

export default function RegistrationForm({ token }: { token: string }) {
  const [newUser, setNewUser] = useState<string>("");

  const emailSchema = z.object({
    email: z.email("Please enter a valid email"),
  });

  const newUserSchema = z.object({
    firstName: z
      .string()
      .regex(/^[a-zA-Z- ]+$/, "Name can only contain letters, dashes, or spaces")
      .min(1, "Must be at least 1 character")
      .max(100, "Must be at least 100 characters"),
    lastName: z
      .string()
      .regex(/^[a-zA-Z- ]+$/, "Name can only contain letters, dashes, or spaces")
      .min(1, "Must be at least 1 character")
      .max(100, "Must be at least 100 characters"),
  });

  const router = useRouter();

  const handleEmailSubmit = async (data: z.infer<typeof emailSchema>) => {
    try {
      const exists = await fetchWithAuthClient<VerifyEmailResponse>({
        path: `/api/verify-email?token=${token}`,
        method: "POST",
        body: { userEmail: data.email },
      });

      if (!exists.ok || !exists.data) {
        throw new Error("Error with Fetch");
      }

      if (exists.data.emailExists) {
        window.location.href = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/verify-email/connect?token=${token}`;
      } else {
        setNewUser(data.email);
      }
    } catch (e) {
      console.error("Error submitting email:", e);
    }
  };

  const handleSecondSubmit = async (data: z.infer<typeof newUserSchema>) => {
    window.location.href = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/verify-email/connect?token=${token}`;

    // try {
    //   const registration = await fetchWithAuthClient<RegistrationResponse>({
    //     path: `/api/register?token=${token}`,
    //     method: "POST",
    //     body: {
    //       userEmail: newUser,
    //       firstName: data.firstName,
    //       lastName: data.lastName,
    //     },
    //   });

    //   if (!registration.ok) {
    //     const errorMsg = registration.error || "Registration failed";

    //     try {
    //       const errorData = JSON.parse(errorMsg);

    //       // Handle Okta user limit error
    //       if (errorData.message?.includes("maximum allowed active users")) {
    //         alert(
    //           "Unable to complete registration: The authentication service has reached its user limit. Please contact support."
    //         );
    //         return;
    //       }

    //       // Handle other errors
    //       if (errorData.message?.includes("already exists")) {
    //         alert("An account with this email already exists. Redirecting to login...");
    //         window.location.href = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/verify-email/connect?token=${token}`;
    //         return;
    //       }
    //     } catch {}

    //     alert(`Registration failed: ${errorMsg}`);
    //     return;
    //   }

    //   console.log("Registration successful:", registration.data);
    //   window.location.href = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/verify-email/connect?token=${token}`;
    // } catch (e) {
    //   console.error("Error submitting name:", e);
    //   alert("An error occurred during registration. Please try again.");
    // }
  };

  return newUser == "" ? (
    <ZodForm
      validationSchema={emailSchema}
      formSubmit={handleEmailSubmit}
      formTitle="Verify Email"
    />
  ) : (
    <ZodForm
      validationSchema={newUserSchema}
      formSubmit={handleSecondSubmit}
      formTitle="Create New Account"
    />
  );
}
