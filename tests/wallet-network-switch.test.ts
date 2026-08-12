import assert from "node:assert/strict";
import test from "node:test";
import { switchOrAddInjectedChain, type Eip1193RequestProvider } from "../src/features/wallet/networkSwitch";
import { getRpillChainByNetworkId } from "../src/config/chains";

test("unknown Sepolia chain is added and then selected", async () => {
  const calls: string[] = [];
  const provider: Eip1193RequestProvider = {
    async request({ method }) {
      calls.push(method);
      if (method === "wallet_switchEthereumChain" && calls.length === 1) throw { code: 4902 };
      return null;
    },
  };
  const result = await switchOrAddInjectedChain(provider, getRpillChainByNetworkId("sepolia"));
  assert.equal(result.added, true);
  assert.deepEqual(calls, ["wallet_switchEthereumChain", "wallet_addEthereumChain", "wallet_switchEthereumChain"]);
});

test("a rejected network switch never attempts to add a chain", async () => {
  const calls: string[] = [];
  const provider: Eip1193RequestProvider = {
    async request({ method }) { calls.push(method); throw { code: 4001 }; },
  };
  await assert.rejects(() => switchOrAddInjectedChain(provider, getRpillChainByNetworkId("sepolia")), /rejected by the user/);
  assert.deepEqual(calls, ["wallet_switchEthereumChain"]);
});
