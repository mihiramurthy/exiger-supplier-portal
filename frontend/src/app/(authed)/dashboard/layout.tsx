import { ReactNode } from "react";
import { ExigerAuthToken } from "@/lib/types/auth.types";
import { getExigerAuthToken } from "@/lib/fetchExigerAuthToken";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  let authToken: ExigerAuthToken | null = null;
  let error: string | null = null;

  try {
    authToken = await getExigerAuthToken();
    console.log(`Successfully fetched auth token: ${authToken}`);
  } catch (err) {
    error = err instanceof Error ? err.message : "Unknown error fetching Exiger auth token";
    console.error("Error fetching Exiger auth token:", error);
  }

  return <div>{children}</div>;
}

/**
 * Below is a generic Exiger API call. The auth token is passed in as a Bearer Token to the Exiger API call
 */

// export async function callExigerAPI<T>(
//   endpoint: string,
//   authToken: ExigerAuthToken,
//   options: RequestInit = {}
// ): Promise<T> {
//   try {
//     const response = await fetch(`https://insightapi.exiger.com/api${endpoint}`, {
//       method: "GET",
//       headers: {
//         Authorization: `Bearer ${authToken.access_token}`,
//         "Content-Type": "application/json",
//         ...options.headers,
//       },
//       ...options,
//     });

//     if (!response.ok) {
//       const error = await response.json();
//       throw new Error(`Exiger API error: ${error.code} - ${error.message}`);
//     }

//     return await response.json();
//   } catch (error) {
//     console.error("Error calling Exiger API:", error);
//     throw error;
//   }
// }
