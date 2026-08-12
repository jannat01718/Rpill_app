import { createHash, randomUUID } from "node:crypto";
import { apiOk, withApiErrors } from "@/server/api/response";
import { ApiValidationError } from "@/server/api/errors";
import { requireTrustedOrigin } from "@/server/runtime/origin";
import { requireApiRateLimit } from "@/server/runtime/security";
import { requireSession } from "@/server/runtime/session";
import { getObjectStorage } from "@/server/storage/factory";
import { inspectImageBytes } from "@/server/storage/imageInspection";
import { artworkRules } from "@/domain/launchValidation";

export async function POST(request:Request){return withApiErrors(async()=>{
  requireTrustedOrigin(request);await requireApiRateLimit(request,"authenticated-write");const session=await requireSession(request);
  const declared=Number(request.headers.get("content-length")??"0");if(declared>artworkRules.maximumBytes+512_000)throw new ApiValidationError("Artwork request is too large.");
  const form=await request.formData();const file=form.get("artwork");if(!(file instanceof File))throw new ApiValidationError("An artwork file is required.");
  if(file.size<1||file.size>artworkRules.maximumBytes)throw new ApiValidationError("Artwork must be between 1 byte and 5 MB.");
  const bytes=new Uint8Array(await file.arrayBuffer());let inspected;try{inspected=inspectImageBytes(bytes);}catch(error){throw new ApiValidationError(error instanceof Error?error.message:"Artwork is invalid.");}
  if(file.type&&file.type!==inspected.contentType)throw new ApiValidationError("Artwork MIME type does not match its file contents.");
  if(inspected.width<artworkRules.minimumPixels||inspected.height<artworkRules.minimumPixels)throw new ApiValidationError("Artwork must be at least 128×128 pixels.");
  if(inspected.width>8192||inspected.height>8192)throw new ApiValidationError("Artwork dimensions cannot exceed 8192×8192 pixels.");
  const key=`token-artwork/${session.walletAddress.toLowerCase()}/${randomUUID()}.${inspected.extension}`;const sha256=createHash("sha256").update(bytes).digest("hex");
  const stored=await getObjectStorage().put({key,kind:"token-artwork",contentType:inspected.contentType,body:bytes,sha256});
  return apiOk({objectKey:stored.key,contentType:stored.contentType,size:stored.sizeBytes,width:inspected.width,height:inspected.height},201);
});}
