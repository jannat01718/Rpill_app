import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { TokenWorkspaceData } from "../types";
import type { TokenWorkspaceDataAdapter } from "./TokenWorkspaceDataAdapter";
export class HttpTokenWorkspaceDataAdapter implements TokenWorkspaceDataAdapter {
  getTokenWorkspace(symbol: string): Promise<TokenWorkspaceData | null> {
    return rpillApiFetch<TokenWorkspaceData | null>(`/api/v1/token/${encodeURIComponent(symbol)}`);
  }
}
