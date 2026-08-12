import { rpillApiFetch } from "@/lib/api/rpillApiClient";

export interface AdminActionRequest { action: string; target: string; note?: string; }
export interface AdminActionResult { ok: boolean; mode: "production"; message: string; }
export interface AdminActionAdapter { execute(request: AdminActionRequest): Promise<AdminActionResult>; }

class HttpAdminActionAdapter implements AdminActionAdapter {
  execute(request: AdminActionRequest): Promise<AdminActionResult> {
    return rpillApiFetch<AdminActionResult>("/api/v1/admin/actions", {
      method: "POST",
      headers: { "content-type": "application/json", "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify(request),
    });
  }
}

export const adminActionAdapter: AdminActionAdapter = new HttpAdminActionAdapter();
