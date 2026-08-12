import { apiOk } from "@/server/api/response";
import { getBackendCapabilitySnapshot } from "@/server/config/env";

export async function GET() {
  const capabilities = getBackendCapabilitySnapshot();
  const configuredCount = Object.values(capabilities).filter(Boolean).length;
  return apiOk({
    service: "rpill-api" as const,
    status: configuredCount === Object.keys(capabilities).length ? "ok" as const : "degraded" as const,
    version: "v1",
    capabilities,
  });
}
