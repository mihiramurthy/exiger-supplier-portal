import { ExigerAuthToken } from "./types/auth.types";

let cachedToken: (ExigerAuthToken & { cachedAt: number }) | null = null;

const CACHE_DURATION = 60 * 60 * 1000; // 60 mins
const ACCESS_TOKEN_URL = "https://exigertrust.exiger.com/oauth2/aus1o6xoccgp2hMSx358/v1/token";

export async function getExigerAuthToken(): Promise<ExigerAuthToken> {
  // check if we have a valid cached token
  if (cachedToken) {
    const now = Date.now();
    const age = now - cachedToken.cachedAt;

    // token is not stale, return as valid auth token
    if (age < CACHE_DURATION) {
      return cachedToken;
    }
  }

  const clientId = process.env.EXIGER_CLIENT_ID;
  const clientSecret = process.env.EXIGER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "Missing Exiger credentials: EXIGER_CLIENT_ID or EXIGER_CLIENT_SECRET missing!"
    );
  }

  try {
    const response = await fetch(ACCESS_TOKEN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
        "Cache-Control": "no-cache",
      },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
      }).toString(),
    });

    if (!response.ok) {
      throw new Error(`Token request failed: ${response.statusText}`);
    }

    const data = await response.json();

    // Cache the token with timestamp
    cachedToken = {
      access_token: data.access_token,
      token_type: data.token_type,
      expires_in: data.expires_in,
      scope: data.scope,
      cachedAt: Date.now(),
    };

    return cachedToken;
  } catch (error) {
    throw new Error(`Failed to fetch Exiger auth token: ${error}`);
  }
}
