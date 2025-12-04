import { ExigerAuthToken } from "../types/auth.types";

type APICallMethod = "GET" | "POST" | "DELETE";

export async function callExigerAPI<T>(
  endpoint: string,
  authToken: ExigerAuthToken,
  options: RequestInit = {},
  apiMethod: APICallMethod
): Promise<T> {
  const baseUrl = "https://insightapi.exiger.com/api";
  try {
    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: apiMethod,
      headers: {
        Authorization: `Bearer ${authToken.access_token}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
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
