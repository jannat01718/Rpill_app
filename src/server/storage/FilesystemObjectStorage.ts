import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import type { ObjectStorage, PutObjectInput, StoredObject } from "./ObjectStorage";
import { BackendUnavailableError } from "@/server/api/errors";
import { query } from "@/server/db/pool";
function safeKey(key:string):string{const normalized=key.replace(/\\/g,"/").replace(/^\/+/,"");if(!normalized||normalized.split("/").some(part=>part===".."||!part))throw new Error("Unsafe object key.");return normalized;}
export class FilesystemObjectStorage implements ObjectStorage{
  constructor(private readonly root:string){if(process.env.NODE_ENV==="production")throw new BackendUnavailableError("production object storage");}
  private file(key:string){return path.join(this.root,safeKey(key));}
  async put(input:PutObjectInput):Promise<StoredObject>{const digest=createHash("sha256").update(input.body).digest("hex");if(digest!==input.sha256.toLowerCase())throw new Error("Object SHA-256 does not match the supplied digest.");const target=this.file(input.key);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,input.body,{flag:"wx"});const createdAt=new Date().toISOString();await query(`INSERT INTO stored_objects(object_key,kind,content_type,size_bytes,sha256,created_at) VALUES($1,$2,$3,$4,$5,$6)`,[safeKey(input.key),input.kind,input.contentType,input.body.byteLength,digest,createdAt]);return{key:safeKey(input.key),kind:input.kind,contentType:input.contentType,sizeBytes:input.body.byteLength,sha256:digest,createdAt};}
  async createReadUrl(key:string,expiresInSeconds:number):Promise<string>{void expiresInSeconds;return `/api/v1/dev-storage/${safeKey(key).split('/').map(encodeURIComponent).join('/')}`;}
  async delete(key:string):Promise<void>{const safe=safeKey(key);await fs.rm(this.file(safe),{force:true});await query("DELETE FROM stored_objects WHERE object_key=$1",[safe]);}
}
export function getDevelopmentObjectStorage():FilesystemObjectStorage{const root=process.env.RPILL_LOCAL_STORAGE_DIR?.trim();if(!root)throw new BackendUnavailableError("development object storage");return new FilesystemObjectStorage(root);}
