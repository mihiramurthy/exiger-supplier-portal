import { ExigerAuthToken } from "../types/auth.types";

type APICallMethod = "GET" | "POST" | "DELETE";

export async function callExigerAPI<T>(
  endpoint: string,
  authToken: ExigerAuthToken,
  options?: RequestInit & {
    method?: APICallMethod;
    bodyParams?: Record<string, unknown>;
  }
): Promise<T> {
  const baseUrl = "https://insightapistaging.exiger.com/api";
  try {
    // destructure options parameter
    const { method, bodyParams, ...restOptions } = options || {};

    // configure request payload
    const requestConfig: RequestInit = {
      method,
      headers: {
        Authorization: `Bearer ${authToken.access_token}`,
        "Content-Type": "application/json",
        ...options?.headers,
      },
      ...restOptions,
    };

    // can only have body params if we are not deleting data (GET, POST, or DELETE)
    if (bodyParams && method !== "DELETE") {
      requestConfig.body = JSON.stringify(bodyParams);
    }

    const response = await fetch(`${baseUrl}${endpoint}`, requestConfig);

    if (!response.ok) {
      console.log(response);
      const error = await response.json();
      throw new Error(
        `Exiger API error: ${response.status} - ${error.message || response.statusText}`
      );
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Error calling Exiger API:", error);
    throw error;
  }
}
