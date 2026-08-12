import "./load-local-env";
import { OutboxWorker } from "../src/server/workers/OutboxWorker";
import { getRealtimeTransport } from "../src/server/realtime/SignedWebhookRealtimeTransport";
import { closePgPool } from "../src/server/db/pool";
async function main(){const worker=new OutboxWorker(getRealtimeTransport(),Number(process.env.RPILL_OUTBOX_BATCH_SIZE??"50"));console.log(await worker.runOnce());}
main().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>closePgPool());
