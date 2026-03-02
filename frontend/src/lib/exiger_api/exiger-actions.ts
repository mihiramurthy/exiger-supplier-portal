import { getExigerAuthToken } from "../fetchExigerAuthToken";
import { callExigerAPI } from "./exiger-api-call";
import { ThirdPartyData } from "../types";

type ThirdPartiesResponse = {
  data: ThirdPartyData[];
  page: number;
  records: number;
  total: number;
};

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
    const endpoint = `/v2/thirdparty/${thirdPartyId}`;
    const thirdParty = await callExigerAPI<ThirdPartyData>(endpoint, authToken, {
      method: "GET",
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
