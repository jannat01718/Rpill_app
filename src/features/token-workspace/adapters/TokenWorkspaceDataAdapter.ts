import type { TokenWorkspaceData } from "../types";
import { HttpTokenWorkspaceDataAdapter } from "./HttpTokenWorkspaceDataAdapter";

export interface TokenWorkspaceDataAdapter { getTokenWorkspace(symbol: string): Promise<TokenWorkspaceData | null>; }
export const tokenWorkspaceDataAdapter: TokenWorkspaceDataAdapter = new HttpTokenWorkspaceDataAdapter();
