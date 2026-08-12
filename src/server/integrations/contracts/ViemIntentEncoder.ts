import { encodeFunctionData, type Abi } from "viem";
import { ApiValidationError } from "@/server/api/errors";
import { getRpillChainByChainId } from "@/config/chains";
import type { ContractCallSpec } from "./types";

function assertAddress(value: string): asserts value is `0x${string}` {
  if (!/^0x[0-9a-fA-F]{40}$/.test(value)) throw new ApiValidationError("Contract integration returned an invalid destination address.");
}

export function encodeContractCall(spec: ContractCallSpec): { to: `0x${string}`; data: `0x${string}`; valueRaw: bigint } {
  if (!getRpillChainByChainId(spec.chainId)) throw new ApiValidationError(`Contract integration returned unsupported chainId ${spec.chainId}.`);
  assertAddress(spec.to);
  if (!Array.isArray(spec.abi) || !spec.abi.length) throw new ApiValidationError("Contract integration returned an empty ABI.");
  if (!spec.functionName.trim()) throw new ApiValidationError("Contract integration returned an empty function name.");
  const data = encodeFunctionData({ abi: spec.abi as Abi, functionName: spec.functionName, args: spec.args as readonly unknown[] | undefined });
  return { to: spec.to, data, valueRaw: spec.valueRaw ?? 0n };
}
