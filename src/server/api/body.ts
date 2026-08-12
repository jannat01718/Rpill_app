import { ApiValidationError } from "@/server/api/errors";

export async function readJsonBody<T>(request: Request, maxBytes = 32_768): Promise<T> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) throw new ApiValidationError("Content-Type must be application/json.");
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declared) && declared > maxBytes) throw new ApiValidationError(`Request body exceeds the ${maxBytes}-byte limit.`);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) throw new ApiValidationError(`Request body exceeds the ${maxBytes}-byte limit.`);
  try { return JSON.parse(raw) as T; } catch { throw new ApiValidationError("Request body must contain valid JSON."); }
}

export async function readJsonBodyWithRaw<T>(request: Request, maxBytes = 32_768): Promise<{ value: T; raw: string }> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) throw new ApiValidationError("Content-Type must be application/json.");
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) throw new ApiValidationError(`Request body exceeds the ${maxBytes}-byte limit.`);
  try { return { value: JSON.parse(raw) as T, raw }; } catch { throw new ApiValidationError("Request body must contain valid JSON."); }
}
