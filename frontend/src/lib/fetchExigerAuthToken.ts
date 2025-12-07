import { ExigerAuthToken } from "./types/auth.types";

const ACCESS_TOKEN_BASE_URL = "https://exigertrust.exiger.com/oauth2/aus1o6xrd5rQebYhn358/v1/token";

export async function getExigerAuthToken(): Promise<ExigerAuthToken> {
  const clientId = process.env.EXIGER_CLIENT_ID;
  const clientSecret = process.env.EXIGER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "Missing Exiger credentials: EXIGER_CLIENT_ID or EXIGER_CLIENT_SECRET missing!"
    );
  }

  const bodyParams = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
    scope: "api-insight",
  });

  try {
    const fetchOptions: RequestInit = {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: bodyParams.toString(),
      cache: "force-cache", // use cached token if available
      next: {
        // revalidate cache every 60 mins
        revalidate: 3600,
      },
    };

    const response = await fetch(ACCESS_TOKEN_BASE_URL, fetchOptions);

    if (!response.ok) {
      throw new Error(`Token request failed: ${response.statusText}`);
    }

    const token: ExigerAuthToken = await response.json();
    // use this for debugging
    // console.log("📦 Auth Token", token.access_token);
    return token;
  } catch (error) {
    throw new Error(`Failed to fetch Exiger auth token: ${error}`);
  }
}
