export interface WalletAuthChallenge {
  id: string;
  nonce: string;
  walletAddress: `0x${string}`;
  chainId: number;
  domain: string;
  uri: string;
  issuedAt: string;
  expiresAt: string;
  statement: string;
  message: string;
}

export interface AuthSession {
  id: string;
  walletAddress: `0x${string}`;
  chainId: number;
  createdAt: string;
  expiresAt: string;
}

export interface IssueChallengeInput {
  walletAddress: `0x${string}`;
  chainId: number;
  domain: string;
  uri: string;
}

export interface VerifyChallengeInput {
  challengeId: string;
  walletAddress: `0x${string}`;
  signature: `0x${string}`;
}
