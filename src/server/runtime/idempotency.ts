import { ApiConflictError, ApiValidationError, BackendUnavailableError } from "@/server/api/errors";
import type { IdempotencyStore, IdempotentOperation } from "@/server/security/idempotency";
let store:IdempotencyStore|null=null;export function configureIdempotencyStore(next:IdempotencyStore):void{store=next;}
async function sha256(value:string):Promise<string>{const bytes=new TextEncoder().encode(value);const digest=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");}
export interface IdempotencyReservation<T=unknown>{key:string;replay?:T;}
async function requireStore():Promise<IdempotencyStore>{if(!store){const{ensureDefaultInfrastructure}=await import("./defaultInfrastructure");ensureDefaultInfrastructure();}if(!store)throw new BackendUnavailableError("persistent idempotency store");return store;}
export async function reserveIdempotentRequest<T=unknown>(request:Request,subject:string,operation:IdempotentOperation,rawBody:string):Promise<IdempotencyReservation<T>>{
  const key=request.headers.get("idempotency-key")?.trim();if(!key||key.length<16||key.length>128)throw new ApiValidationError("A 16–128 character Idempotency-Key header is required.");const active=await requireStore();const requestHash=await sha256(rawBody);const existing=await active.find<T>(key,subject,operation);if(existing){if(existing.requestHash!==requestHash)throw new ApiConflictError("This idempotency key was already used for a different request body.");if(existing.response!==undefined)return{key,replay:existing.response};throw new ApiConflictError("This idempotent operation is already in progress.");}
  const expiresAt=new Date(Date.now()+24*60*60*1000).toISOString();const reserved=await active.reserve({key,subject,operation,requestHash,expiresAt});if(!reserved)throw new ApiConflictError("This idempotency key was reserved by another request.");return{key};
}
export async function completeIdempotentRequest<T>(subject:string,operation:IdempotentOperation,key:string,response:T):Promise<void>{const active=await requireStore();await active.complete(key,subject,operation,response);}
