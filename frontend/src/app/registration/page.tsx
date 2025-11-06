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
}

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
        try {
          const res = await fetchWithAuthClient<{ connectionSuccess: boolean }>({
            path: `/api/verify-email/connect?token=${token}`,
            method: "GET",
          });

          if (!res.ok || !res.data) {
            throw new Error("Failed to connect user");
          }

          if (res.data.connectionSuccess) {
            console.log("User connected successfully!");
          } else {
            console.warn("Connection failed");
          }
        } catch (err) {
          console.error("Error connecting user:", err);
        }
      } else {
        setNewUser(data.email);
      }
    } catch (e) {
      console.error("Error submitting email:", e);
    }
  };

  const handleSecondSubmit = async (data: z.infer<typeof newUserSchema>) => {
    try {
      // Handle name submission for new user
      console.log("Name submitted:", data.firstName, data.lastName, newUser, token);
      
      const registration = await fetchWithAuthClient<RegistrationResponse>({
        path: `/api/register?token=${token}`,
        method: "POST",
        body: {
          userEmail: newUser,
          firstName: data.firstName,
          lastName: data.lastName,
        },
      });

      
      // window.location.href = `${process.env.NEXT_PUBLIC_BACKEND_URL}/oauth2/authorization/okta`;
      
      // const res = await fetchWithAuthClient<{ connectionSuccess: boolean }>({
      //   path: `/api/verify-email/connect?token=${token}`,
      //   method: "POST",
      // });

    } catch (e) {
      console.error("Error submitting name:", e);
    }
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
