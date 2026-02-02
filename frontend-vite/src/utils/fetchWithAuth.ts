import { toast } from "sonner";

interface FetchProps {
  /**
   * Do NOT include /api/ in the path
   */
  path: `/${string}`;
  options?: RequestInit;
  overrideBaseUrl?: string;
  params?: Record<string, string | number | boolean>;
  /**
   * If provided, this replaces the default console log + toast error handling entirely.
   * When onError is provided, the fetcher will return the value or error, but not throw.
   */
  onError?: (error: unknown) => void;
  disableToast?: boolean;
  /**
   * Add debug print statements when fetching
   */
  debug?: boolean;
}

export async function fetchWithAuth<T>({
  path,
  options = {},
  overrideBaseUrl,
  params,
  onError,
  disableToast = false,
  debug = false,
}: FetchProps): Promise<T> {
  try {
    if (path.startsWith("/api") && !overrideBaseUrl) {
      throw new Error(
        "Do not include '/api' in the path. It is added automatically by the fetcher."
      );
    }

    // Build query string if params exist
    const queryString =
      params && Object.keys(params).length
        ? "?" +
          Object.entries(params)
            .map(
              ([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`
            )
            .join("&")
        : "";

    const url = overrideBaseUrl
      ? `${overrideBaseUrl}${path}${queryString}`
      : `/api${path}${queryString}`;

    if (debug) console.log("[fetchWithAuth] URL:", url, "Options:", options);

    // Automatically stringify body if it's an object
    const fetchOptions: RequestInit = {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    };

    if (options.body && typeof options.body === "object") {
      fetchOptions.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, fetchOptions);

    const contentType = response.headers.get("content-type");

    let data: unknown;
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      const error = new Error(`HTTP Error ${response.status}: ${response.statusText}`) as any;
      error.status = response.status;
      error.body = data;
      throw error;
    }
    return data as T;
  } catch (err) {
    if (onError) {
      onError(err);
      // If onError is provided, don't re-throw
      return {} as T;
    }

    if (!disableToast) {
      toast.error(
        err instanceof Error
          ? `${err.message}${(err as any).body ? `: ${JSON.stringify((err as any).body)}` : ""}`
          : "Unknown error"
      );
    }

    console.error("[fetchWithAuth] Error:", err);

    // Re-throw so React Query can handle it
    throw err;
  }
}
