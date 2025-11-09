"use client";

import ZodForm from "@/components/auth/ZodForm";
import { fetchWithAuth } from "@/lib/fetch";
import { set, z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchWithAuthClient } from "@/lib/fetch.client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import SignInButton from "./SignInButton";
import { toast } from "sonner";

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
  const [formStatus, setFormStatus] = useState<
    "VERIFY_EMAIL" | "CREATE_ACCOUNT" | "VERIFYING_SUCCESS"
  >("VERIFY_EMAIL");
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
        toast.success("Email verified! Redirecting to sign in...");
        router.push(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/verify-email/connect?token=${token}`
        );
      } else {
        setNewUser(data.email);
        setFormStatus("CREATE_ACCOUNT");
      }
    } catch (e) {
      console.error("Error submitting email:", e);
    }
  };

  const handleSecondSubmit = async (data: z.infer<typeof newUserSchema>) => {
    try {
      const registration = await fetchWithAuthClient<RegistrationResponse>({
        path: `/api/register?token=${token}`,
        method: "POST",
        body: {
          userEmail: newUser,
          firstName: data.firstName,
          lastName: data.lastName,
        },
      });
      if (!registration.ok) {
        const errorMsg = registration.error || "Registration failed";
        try {
          const errorData = JSON.parse(errorMsg);
          // Handle Okta user limit error
          if (errorData.message?.includes("maximum allowed active users")) {
            alert(
              "Unable to complete registration: The authentication service has reached its user limit. Please contact support."
            );
            return;
          }
          // Handle other errors
          if (errorData.message?.includes("already exists")) {
            alert("An account with this email already exists. Redirecting to login...");
            window.location.href = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/verify-email/connect?token=${token}`;
            return;
          }
        } catch {}
        alert(`Registration failed: ${errorMsg}`);
        return;
      }

      // Show success messsage, prompt user to check email for verification
      console.log("Registration successful:", registration.data);
      setFormStatus("VERIFYING_SUCCESS");
    } catch (e) {
      console.error("Error submitting name:", e);
      alert("An error occurred during registration. Please try again.");
    }
  };

  let formContent;

  switch (formStatus) {
    case "VERIFY_EMAIL":
      formContent = (
        <ZodForm
          validationSchema={emailSchema}
          formSubmit={handleEmailSubmit}
          formTitle="Verify Your Email"
          formDescription="You may choose a different email address than the one that received this invitation"
          className="w-full"
        />
      );
      break;

    case "CREATE_ACCOUNT":
      formContent = (
        <ZodForm
          validationSchema={newUserSchema}
          formSubmit={handleSecondSubmit}
          formTitle="Create Your Account"
          formDescription={`Registering with email: ${newUser}`}
          className="w-full"
        />
      );
      break;

    case "VERIFYING_SUCCESS":
      formContent = (
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Registration Successful</CardTitle>
            <CardDescription>
              Check your email for a link from Okta to finish setting up your account before signing
              in.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <SignInButton text="Sign in" className="w-full" />
          </CardContent>
        </Card>
      );
      break;

    default:
      formContent = null;
      break;
  }

  return formContent;
}
