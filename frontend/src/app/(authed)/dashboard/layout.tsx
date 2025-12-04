import { ReactNode } from "react";
import { ExigerAuthToken } from "@/lib/types/auth.types";
import { getExigerAuthToken } from "@/lib/fetchExigerAuthToken";
import { fetchWithAuthServer } from "@/lib/fetch.server";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  let authToken: ExigerAuthToken | null = null;
  let error: string | null = null;

  const token = await fetchWithAuthServer({
    path: "/api/decisions/session",
    method: "GET",
  });
  console.log("Decisions session token fetch result:", token);

  try {
    authToken = await getExigerAuthToken();

    if (authToken) {
      try {
        // TODO: API call here
      } catch (apiError) {
        console.error("Error making Exiger API call:", apiError);
      }
    }
  } catch (err) {
    error = err instanceof Error ? err.message : "Unknown error fetching Exiger auth token";
    console.error("Error fetching Exiger auth token:", error);
  }

  return <div>{children}</div>;
}
