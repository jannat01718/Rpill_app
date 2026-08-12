import type { ActivitySnapshot } from "../types";
import { HttpActivityDataAdapter } from "./HttpActivityDataAdapter";

export interface ActivityDataAdapter { getSnapshot(): Promise<ActivitySnapshot>; }
export const activityDataAdapter: ActivityDataAdapter = new HttpActivityDataAdapter();
