import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { ActivitySnapshot } from "../types";
import type { ActivityDataAdapter } from "./ActivityDataAdapter";
export class HttpActivityDataAdapter implements ActivityDataAdapter {
  getSnapshot(): Promise<ActivitySnapshot> { return rpillApiFetch<ActivitySnapshot>("/api/v1/activity"); }
}
