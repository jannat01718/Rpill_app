export function configuredIndexerChainIds(raw:string|undefined,fallback:readonly number[]):number[]{
  if(!raw?.trim())return[...fallback];
  let parsed:unknown;
  try{parsed=JSON.parse(raw);}catch{throw new Error("RPILL_INDEXER_WATCH_CONFIG_JSON must be valid JSON.");}
  if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("RPILL_INDEXER_WATCH_CONFIG_JSON must be an object keyed by chain ID.");
  const ids=Object.keys(parsed).map(key=>Number(key));
  if(!ids.length||ids.some(id=>!Number.isSafeInteger(id)||id<=0))throw new Error("Indexer watch configuration contains an invalid chain ID.");
  return[...new Set(ids)];
}
