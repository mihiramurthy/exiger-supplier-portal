import { ApiError } from "@/types/errors.types";

interface FetchProps {
  /** * Do NOT include /api/ in the path */
  path: string;
  options?: RequestInit;
  overrideBaseUrl?: string;
  params?: Record<string, string | number | boolean>;
  /** * Add debug print statements when fetching */
  debug?: boolean;
}

export async function fetchWithAuth<T>({
  path,
  options = {},
  overrideBaseUrl,
  params,
  debug = false,
}: FetchProps): Promise<T> {
  if (path.startsWith("/api") && !overrideBaseUrl) {
    throw new Error("Do not include '/api' in the path.");
  }

  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  if (!overrideBaseUrl && !backendUrl) {
    throw new Error("Backend environment variable is not set.");
  }

  const queryString =
    params && Object.keys(params).length
      ? "?" +
        Object.entries(params)
          .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
          .join("&")
      : "";

  const url = overrideBaseUrl
    ? `${overrideBaseUrl}${path}${queryString}`
    : `${backendUrl}/api${path}${queryString}`;

  if (debug) console.log("[fetchWithAuth]", url);

  const response = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
    body:
      options.body && typeof options.body === "object"
        ? JSON.stringify(options.body)
        : options.body,
  });

  const contentType = response.headers.get("content-type");
  const data = contentType?.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new ApiError(response.statusText || "Request failed", response.status, data);
  }

  return data as T;
}
