import { pathToFileURL } from "node:url";
import { BackendUnavailableError } from "@/server/api/errors";
import type { ContractExecutionModule } from "./types";
import { resolveConfiguredModulePath } from "@/server/config/modulePath";

let cached: ContractExecutionModule | null | undefined;

function isModule(value: unknown): value is ContractExecutionModule {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<ContractExecutionModule>;
  return typeof candidate.buildLaunchCall === "function" && typeof candidate.buildTradeCall === "function" && typeof candidate.buildClaimCall === "function";
}

export async function getContractExecutionModule(): Promise<ContractExecutionModule> {
  if (cached) return cached;
  if (cached === null) throw new BackendUnavailableError("contract execution module");
  const modulePath = process.env.RPILL_CONTRACT_EXECUTION_MODULE?.trim();
  if (!modulePath) { cached = null; throw new BackendUnavailableError("contract execution module"); }
  const imported = await import(/* webpackIgnore: true */ pathToFileURL(resolveConfiguredModulePath(modulePath, "RPILL_CONTRACT_EXECUTION_MODULE")).href) as { createContractExecutionModule?: () => Promise<ContractExecutionModule> | ContractExecutionModule; default?: unknown };
  const instance = typeof imported.createContractExecutionModule === "function" ? await imported.createContractExecutionModule() : imported.default;
  if (!isModule(instance)) { cached = null; throw new Error("RPILL_CONTRACT_EXECUTION_MODULE must export createContractExecutionModule() or a default ContractExecutionModule."); }
  cached = instance;
  return instance;
}

export function resetContractExecutionModuleForTests(): void { cached = undefined; }
