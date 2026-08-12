import { createHmac } from "node:crypto";
import { BackendUnavailableError } from "@/server/api/errors";
import type { RealtimeEnvelope, RealtimeTransport } from "./transport";

export class SignedWebhookRealtimeTransport implements RealtimeTransport {
  constructor(private readonly endpoint:string,private readonly secret:string){new URL(endpoint);if(secret.length<32)throw new Error("Realtime webhook secret must contain at least 32 characters.");}
  async publish(event:RealtimeEnvelope):Promise<void>{const body=JSON.stringify(event);const timestamp=Math.floor(Date.now()/1000).toString();const signature=createHmac("sha256",this.secret).update(`${timestamp}.${body}`).digest("hex");const response=await fetch(this.endpoint,{method:"POST",headers:{"content-type":"application/json","x-rpill-timestamp":timestamp,"x-rpill-signature":`sha256=${signature}`},body,signal:AbortSignal.timeout(10_000)});if(!response.ok)throw new Error(`Realtime webhook returned HTTP ${response.status}.`);}
}
export function getRealtimeTransport():RealtimeTransport{const endpoint=process.env.RPILL_REALTIME_WEBHOOK_URL?.trim();const secret=process.env.RPILL_REALTIME_WEBHOOK_SECRET?.trim();if(!endpoint||!secret)throw new BackendUnavailableError("realtime webhook transport");return new SignedWebhookRealtimeTransport(endpoint,secret);}
