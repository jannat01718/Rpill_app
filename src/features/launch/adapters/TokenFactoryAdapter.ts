import type { TokenLaunchRequest, TokenLaunchResult } from "../types";

export interface TokenFactoryAdapter {
  readonly kind: "production";
  createToken(request: TokenLaunchRequest): Promise<TokenLaunchResult>;
}
