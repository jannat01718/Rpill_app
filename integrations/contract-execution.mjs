import { createPublicClient, http } from "viem";
import { sepolia } from "viem/chains";

const FACTORY = "0x8eF25774F5f4df852f1fcAaf1949814F1623aCAa";
const CHAIN_ID = 11155111;

const FACTORY_ABI = [
  {
    type: "function",
    name: "creationFeeWei",
    stateMutability: "view",
    inputs: [{ name: "mode", type: "uint8" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "createLaunch",
    stateMutability: "payable",
    inputs: [
      { name: "name", type: "string" },
      { name: "symbol", type: "string" },
      { name: "mode", type: "uint8" },
      { name: "creatorAllocationBps", type: "uint16" },
      { name: "creatorFeeBps", type: "uint16" },
      { name: "maxWalletProtection", type: "bool" },
    ],
    outputs: [
      { name: "launchId", type: "uint256" },
      { name: "tokenAddress", type: "address" },
      { name: "curveAddress", type: "address" },
      { name: "vestingVaultAddress", type: "address" },
    ],
  },
];

const CURVE_ABI = [
  { type:"function", name:"quoteBuy", stateMutability:"view", inputs:[{name:"grossEth",type:"uint256"}], outputs:[{name:"tokensOut",type:"uint256"},{name:"netEth",type:"uint256"},{name:"maximumGrossEth",type:"uint256"}] },
  { type:"function", name:"quoteSell", stateMutability:"view", inputs:[{name:"tokenAmount",type:"uint256"}], outputs:[{name:"grossEth",type:"uint256"},{name:"netEthOut",type:"uint256"}] },
  { type:"function", name:"buy", stateMutability:"payable", inputs:[{name:"minTokensOut",type:"uint256"},{name:"referrer",type:"address"},{name:"deadline",type:"uint256"}], outputs:[{name:"tokensOut",type:"uint256"}] },
  { type:"function", name:"sell", stateMutability:"nonpayable", inputs:[{name:"tokenAmount",type:"uint256"},{name:"minEthOut",type:"uint256"},{name:"referrer",type:"address"},{name:"deadline",type:"uint256"}], outputs:[{name:"netEthOut",type:"uint256"}] },
  { type:"function", name:"claimFees", stateMutability:"nonpayable", inputs:[], outputs:[{name:"amount",type:"uint256"}] },
];
const ERC20_ABI=[{type:"function",name:"approve",stateMutability:"nonpayable",inputs:[{name:"spender",type:"address"},{name:"amount",type:"uint256"}],outputs:[{name:"",type:"bool"}]}];
const VESTING_ABI=[{type:"function",name:"release",stateMutability:"nonpayable",inputs:[],outputs:[{name:"amount",type:"uint256"}]}];
const ZERO_ADDRESS="0x0000000000000000000000000000000000000000";

function rpcUrl() {
  const value = process.env.RPILL_RPC_URL_SEPOLIA?.trim();
  return value || "https://ethereum-sepolia-rpc.publicnode.com";
}

function deadline(){return BigInt(Math.floor(Date.now()/1000)+20*60);}
function minAfterSlippage(value,bps){return value*BigInt(10_000-bps)/10_000n;}

export function createContractExecutionModule() {
  const client = createPublicClient({ chain: sepolia, transport: http(rpcUrl()) });
  return {
    async buildLaunchCall(input) {
      if (input.chainId !== CHAIN_ID) throw new Error(`Sepolia execution module only supports chain ${CHAIN_ID}.`);
      const mode = input.mode === "creator" ? 1 : 0;
      if (input.mode === "fair" && (input.creatorAllocationBps !== 0 || input.creatorFeeBps !== 0 || input.maxWalletProtection)) {
        throw new Error("Fair launch execution requires zero creator allocation/fee and max-wallet protection disabled.");
      }
      if (input.initialPurchaseRaw > 0n) {
        throw new Error("Initial purchase is a second on-chain transaction and is not yet enabled. Set initial purchase to 0 for the first verified Sepolia launch.");
      }
      const creationFee = await client.readContract({ address: FACTORY, abi: FACTORY_ABI, functionName: "creationFeeWei", args: [mode] });
      return {
        chainId: CHAIN_ID,
        to: FACTORY,
        abi: FACTORY_ABI,
        functionName: "createLaunch",
        args: [input.name, input.symbol, mode, input.creatorAllocationBps, input.creatorFeeBps, input.maxWalletProtection],
        valueRaw: creationFee,
      };
    },
    async buildTradeCall(input) {
      if(input.chainId!==CHAIN_ID)throw new Error(`Sepolia execution module only supports chain ${CHAIN_ID}.`);
      if(input.side==="buy"){
        const [tokensOut,,maximumGrossEth]=await client.readContract({address:input.curveAddress,abi:CURVE_ABI,functionName:"quoteBuy",args:[input.amountRaw]});
        if(tokensOut<=0n||input.amountRaw>maximumGrossEth)throw new Error("Buy amount exceeds the remaining bonding-curve capacity.");
        return{chainId:CHAIN_ID,to:input.curveAddress,abi:CURVE_ABI,functionName:"buy",args:[minAfterSlippage(tokensOut,input.slippageBps),input.referrerAddress||ZERO_ADDRESS,deadline()],valueRaw:input.amountRaw};
      }
      const [,netEthOut]=await client.readContract({address:input.curveAddress,abi:CURVE_ABI,functionName:"quoteSell",args:[input.amountRaw]});
      if(netEthOut<=0n)throw new Error("Sell quote returned zero ETH.");
      return{chainId:CHAIN_ID,to:input.curveAddress,abi:CURVE_ABI,functionName:"sell",args:[input.amountRaw,minAfterSlippage(netEthOut,input.slippageBps),input.referrerAddress||ZERO_ADDRESS,deadline()],prerequisites:[{chainId:CHAIN_ID,to:input.tokenAddress,abi:ERC20_ABI,functionName:"approve",args:[input.curveAddress,input.amountRaw]}]};
    },
    buildClaimCall(input) {
      if(input.chainId!==CHAIN_ID)throw new Error(`Sepolia execution module only supports chain ${CHAIN_ID}.`);
      return{chainId:CHAIN_ID,to:input.sourceContractAddress,abi:CURVE_ABI,functionName:"claimFees",args:[]};
    },
    buildReleaseVestingCall(input) {
      if(input.chainId!==CHAIN_ID)throw new Error(`Sepolia execution module only supports chain ${CHAIN_ID}.`);
      return{chainId:CHAIN_ID,to:input.vaultAddress,abi:VESTING_ABI,functionName:"release",args:[]};
    },
  };
}
