import { ExigerAuthToken } from "./types/auth.types";

export async function getExigerAuthToken(): Promise<ExigerAuthToken> {
  throw new Error("Exiger auth token retrieval is not supported in frontend Vite runtime.");
}
