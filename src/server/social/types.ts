import type { RewardTaskId } from "@/features/rewards/types";
export type SocialProvider="x"|"telegram";
export interface SocialVerificationInput{provider:SocialProvider;taskId:RewardTaskId;walletAddress:`0x${string}`;evidence?:Record<string,unknown>;}
export interface SocialVerificationDecision{verified:boolean;providerSubject:string;publicEvidence?:Record<string,unknown>;reason?:string;}
export interface SocialVerificationProvider{verify(input:SocialVerificationInput):Promise<SocialVerificationDecision>;}
export interface SocialVerificationModule{createSocialVerificationProvider():Promise<SocialVerificationProvider>|SocialVerificationProvider;}
