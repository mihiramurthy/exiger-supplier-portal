"use client";
import { useEffect, useState } from "react";
import { fetchWithAuthClient } from "@/lib/fetch.client";
import Image from "next/image";

type InviteResponse = {
  registrationURL: string;
  expiresAt: string;
};
import RegistrationForm from "./registration/page";
export default function Home() {
  const [token, setToken] = useState<string>("");
  useEffect(() => {
    const fetching = async () => {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/invite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_API_TOKEN}`,
        },
        body: JSON.stringify({
          clientId: "test-client",
          supplierId: "test-supplier",
          supplierEmail: "testers@gmail.com",
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create invite");
      }

      const data = await response.json();
      const url = data.registrationUrl; // might be "/api/register?token=abc"
      console.log("URL: ", data.registrationUrl);

      const token = new URL(url, window.location.origin).searchParams.get("token");
      console.log("Extracted token:", token);


      if (token) setToken(token);
      return token;
    };

    fetching();
  }, []);
  return (
    <div className="flex min-h-screen w-screen flex-row items-center justify-center space-x-10">
      <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
        <div className="flex w-full min-w-xs max-w-m flex-col gap-6">
          <div className="flex items-center gap-4 self-center font-medium text-2xl">
            <Image src="/favicon.png" alt="Exiger" width={32} height={32} unoptimized />
            <span>Exiger Supplier Portal</span>
          </div>
          <RegistrationForm token={token} />
        </div>
      </div>
    </div>
  );
}
