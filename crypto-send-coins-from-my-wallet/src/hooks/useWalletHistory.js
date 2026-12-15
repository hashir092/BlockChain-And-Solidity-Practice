import { useEffect, useRef, useState } from "react";
import { JsonRpcProvider, getAddress, isAddress } from "ethers";
import { fetchTxPage, normalizeTx, PAGE_SIZE } from "../api/etherscan";
import { MAINNET_RPC } from "../config/networks";
import { cleanError } from "../utils/format";

const INITIAL = { address: "", label: "", txs: [], page: 0, hasMore: false, loading: false, loadingMore: false, error: "", note: "", searched: false };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ensProvider;

async function resolveInput(input) {
  const v = input.trim();
  if (isAddress(v)) return { address: getAddress(v), label: "" };
  if (v.includes(".")) {
    ensProvider ||= new JsonRpcProvider(MAINNET_RPC, 1, { staticNetwork: true });
    const addr = await ensProvider.resolveName(v);
    if (!addr) throw new Error(`ENS name "${v}" was not found.`);
    return { address: addr, label: v };
  }
  throw new Error("Enter a valid 0x address or an ENS name (e.g. vitalik.eth).");
}

export function useWalletHistory({ network, apiKey, toast }) {
  const [state, setState] = useState(INITIAL);
  const ref = useRef(state);
  ref.current = state;
  const run = useRef(0); // invalidates in-flight requests on new search / network change

  useEffect(() => {
    run.current++;
    setState(INITIAL);
  }, [network.key]);

  const search = async (input) => {
    if (!apiKey) return toast("error", "API key missing", "Add an Etherscan API key to fetch history.");
    const id = ++run.current;
    setState({ ...INITIAL, loading: true, searched: true });
    try {
      const { address, label } = await resolveInput(input);
      const rows = await fetchTxPage({ chainId: network.chainId, address, page: 1, apiKey });
      if (id !== run.current) return;
      setState((s) => ({
        ...s, address, label, loading: false, page: 1,
        txs: rows.map((r) => normalizeTx(r, address)), hasMore: rows.length === PAGE_SIZE,
      }));
    } catch (e) {
      if (id !== run.current) return;
      setState((s) => ({ ...s, loading: false, error: cleanError(e) }));
      toast("error", "Fetch failed", cleanError(e));
    }
  };

  // all=false -> next 100 rows; all=true -> keep going until the end (or Etherscan's window limit)
  const loadMore = async (all = false) => {
    const id = run.current;
    let { address, page, hasMore } = ref.current;
    if (!hasMore) return;
    setState((s) => ({ ...s, loadingMore: true }));
    try {
      do {
        page++;
        const rows = await fetchTxPage({ chainId: network.chainId, address, page, apiKey });
        if (id !== run.current) return;
        hasMore = rows.length === PAGE_SIZE;
        setState((s) => ({ ...s, page, hasMore, txs: [...s.txs, ...rows.map((r) => normalizeTx(r, address))] }));
        if (all && hasMore) await sleep(400); // stay under the free tier's 3 calls/sec
      } while (all && hasMore);
    } catch (e) {
      if (id !== run.current) return;
      if (e.windowLimit) {
        setState((s) => ({ ...s, hasMore: false, note: "Etherscan's maximum result window was reached for this address, so older transactions can't be loaded via the API. Use the explorer link for the rest." }));
      } else {
        toast("error", "Fetch failed", cleanError(e));
      }
    } finally {
      if (id === run.current) setState((s) => ({ ...s, loadingMore: false }));
    }
  };

  return { ...state, search, loadMore };
}
