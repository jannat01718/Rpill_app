import "./load-local-env";
import { TransactionReceiptWorker } from "../src/server/workers/TransactionReceiptWorker";
import { closePgPool } from "../src/server/db/pool";
async function main(){const worker=new TransactionReceiptWorker(Number(process.env.RPILL_RECEIPT_BATCH_SIZE??"50"));console.log(await worker.runOnce());}
main().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>closePgPool());
