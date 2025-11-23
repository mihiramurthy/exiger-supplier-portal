"use server";

import { getExigerAuthToken } from "../fetchExigerAuthToken";
import { callExigerAPI } from "./exiger-api-call";

export async function getThirdPartiesAction() {
  try {
    const authToken = await getExigerAuthToken();
    const suppliers = await callExigerAPI("/v1/reports/thirdparties", authToken);

    return {
      ok: true,
      data: suppliers,
    };
  } catch (error) {
    return {
      ok: false,
      error: String(error),
    };
  }
}
