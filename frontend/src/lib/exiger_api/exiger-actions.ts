"use server";

import { getExigerAuthToken } from "../fetchExigerAuthToken";
import { callExigerAPI } from "./exiger-api-call";
import { ThirdPartyData } from "../types";

/**
 *
 * @returns
 */
export async function getThirdPartiesAction(): Promise<
  | {
      ok: true;
      data: ThirdPartyData[];
    }
  | {
      ok: false;
      error: string;
    }
> {
  try {
    const authToken = await getExigerAuthToken();
    const endpoint = "/v1/reports/thirdparties";
    // change these bodyParams as needed if clientId changes, but this is static afaik
    const bodyParams = {
      clientId: 5050,
      pageNumber: 1,
    };

    const thirdParties = await callExigerAPI<ThirdPartyData[]>(endpoint, authToken, {
      method: "POST",
      bodyParams: bodyParams,
    });

    return {
      ok: true,
      data: thirdParties,
    };
  } catch (error) {
    return {
      ok: false,
      error: String(error),
    };
  }
}

export async function getThirdPartyByIdAction(thirdPartyId: number): Promise<
  | {
      ok: true;
      data: ThirdPartyData;
    }
  | {
      ok: false;
      error: string;
    }
> {
  try {
    const authToken = await getExigerAuthToken();
    const endpoint = `/api/v2/thirdparty/${thirdPartyId}`;
    const thirdParty = await callExigerAPI<ThirdPartyData>(endpoint, authToken, {
      method: "GET",
      bodyParams: {},
    });

    return {
      ok: true,
      data: thirdParty,
    };
  } catch (error) {
    return {
      ok: false,
      error: String(error),
    };
  }
}
