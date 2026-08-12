import type { ObjectStorage } from "./ObjectStorage";
import { getDevelopmentObjectStorage } from "./FilesystemObjectStorage";
import { getProductionObjectStorage } from "./S3CompatibleObjectStorage";
export function getObjectStorage():ObjectStorage{return process.env.NODE_ENV==="production"?getProductionObjectStorage():process.env.RPILL_STORAGE_ENDPOINT?.trim()?getProductionObjectStorage():getDevelopmentObjectStorage();}
