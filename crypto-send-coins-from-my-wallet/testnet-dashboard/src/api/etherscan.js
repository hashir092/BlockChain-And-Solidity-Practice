const BASE = "https://api.etherscan.io/v2/api"; // Etherscan V2: one key, many chains via `chainid`
export const PAGE_SIZE = 100;

export async function fetchTxPage({ chainId, address, page, apiKey, signal }) {
  const params = new URLSearchParams({
    chainid: String(chainId), module: "account", action: "txlist", address,
    startblock: "0", endblock: "99999999", page: String(page), offset: String(PAGE_SIZE),
    sort: "desc", apikey: apiKey,
  });
  const res = await fetch(`${BASE}?${params}`, { signal });
  if (!res.ok) throw new Error(`Etherscan request failed (HTTP ${res.status}).`);
  const json = await res.json();

  if (json.status === "1" && Array.isArray(json.result)) return json.result;
  if (Array.isArray(json.result)) return []; // "No transactions found"

  const msg = typeof json.result === "string" ? json.result : json.message || "Unknown Etherscan error";
  const err = new Error(msg);
  err.windowLimit = /window|too large/i.test(msg);
  throw err;
}

// Raw Etherscan row -> UI row
export function normalizeTx(r, me) {
  const m = me.toLowerCase();
  const from = r.from.toLowerCase();
  const to = (r.to || "").toLowerCase();
  const type = from === m && to === m ? "self" : from === m ? "out" : "in";
  return {
    hash: r.hash,
    from: r.from,
    to: r.to || "",
    type,
    value: BigInt(r.value),
    fee: BigInt(r.gasUsed) * BigInt(r.gasPrice),
    status: r.isError === "0" ? "success" : "failed",
    ts: Number(r.timeStamp) * 1000,
    block: r.blockNumber,
    method: r.functionName ? r.functionName.split("(")[0] : r.input === "0x" ? "Transfer" : "Contract call",
  };
}
