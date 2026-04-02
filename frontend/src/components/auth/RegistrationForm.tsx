import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";

import ZodForm from "@/components/auth/ZodForm";
import { fetchWithAuth } from "@/lib/utils/fetchWithAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import SignInButton from "./SignInButton";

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
      .min(1, "Must be at least 1 character"),
    lastName: z
      .string()
      .regex(/^[a-zA-Z- ]+$/, "Name can only contain letters, dashes, or spaces")
      .min(1, "Must be at least 1 character"),
  });

  const redirectToOktaConnect = () => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    if (!backendUrl) {
      throw new Error("Missing VITE_BACKEND_URL");
    }
    window.location.assign(`${backendUrl}/api/verify-email/connect?token=${token}`);
  };

  const handleEmailSubmit = async (data: z.infer<typeof emailSchema>) => {
    try {
      const exists = await fetchWithAuth<VerifyEmailResponse>({
        path: "/verify-email",
        options: {
          method: "POST",
          body: JSON.stringify({ userEmail: data.email }),
        },
        params: { token },
      });

      if (exists.emailExists) {
        toast.success("Email verified! Redirecting to sign in...");
        redirectToOktaConnect();
      } else {
        setNewUser(data.email);
        setFormStatus("CREATE_ACCOUNT");
      }
    } catch (e) {
      console.error("Error submitting email:", e);
      toast.error("Unable to verify email. Please try again.");
    }
  };

  const handleSecondSubmit = async (data: z.infer<typeof newUserSchema>) => {
    try {
      await fetchWithAuth<RegistrationResponse>({
        path: "/register",
        options: {
          method: "POST",
          body: JSON.stringify({
            userEmail: newUser,
            firstName: data.firstName,
            lastName: data.lastName,
          }),
        },
        params: { token },
      });
      setFormStatus("VERIFYING_SUCCESS");
    } catch (e) {
      console.error("Error submitting name:", e);
      const message = e instanceof Error ? e.message : "Registration failed";
      if (message.includes("maximum allowed active users")) {
        alert(
          "Unable to complete registration: The authentication service has reached its user limit. Please contact support."
        );
        return;
      }
      if (message.includes("already exists")) {
        alert("An account with this email already exists. Redirecting to login...");
        redirectToOktaConnect();
        return;
      }
      alert(`Registration failed: ${message}`);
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
          onBack={() => setFormStatus("VERIFY_EMAIL")}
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
