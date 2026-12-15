import { useState } from "react";
import HistoryTable from "../components/HistoryTable";
import { useWalletHistory } from "../hooks/useWalletHistory";
import { shortAddr } from "../utils/format";

export default function ExplorerPage({ network, apiKey, hasEnvKey, setApiKeyOverride, defaultAddress, toast }) {
  const [input, setInput] = useState("");
  const [keyDraft, setKeyDraft] = useState("");
  const h = useWalletHistory({ network, apiKey, toast });

  const submit = (e) => {
    e.preventDefault();
    if (input.trim()) h.search(input);
  };
  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast("success", "Copied", text.length > 20 ? `${text.slice(0, 10)}…${text.slice(-6)}` : text, 2500);
    } catch {
      toast("error", "Copy failed", "Your browser blocked clipboard access.");
    }
  };

  return (
    <div className="space-y-6">
      {!apiKey && (
        <section className="glass border-amber-500/30 p-5">
          <p className="text-sm font-medium text-amber-300">Etherscan API key needed</p>
          <p className="mt-1 text-sm text-zinc-400">
            Create a free key at <a className="text-violet-300 underline" href="https://etherscan.io/apidashboard" target="_blank" rel="noreferrer">etherscan.io/apidashboard</a> and
            set <code className="font-mono text-violet-300">VITE_ETHERSCAN_API_KEY</code> in <code className="font-mono">.env</code>, or paste it here for this session.
          </p>
          <div className="mt-3 flex gap-2">
            <input type="password" autoComplete="off" value={keyDraft} onChange={(e) => setKeyDraft(e.target.value)} placeholder="API key" className="field font-mono" />
            <button onClick={() => { setApiKeyOverride(keyDraft.trim()); setKeyDraft(""); }} disabled={!keyDraft.trim()} className="rounded-xl bg-white/10 px-4 text-sm font-medium text-white transition hover:bg-white/15 disabled:opacity-40">Save</button>
          </div>
        </section>
      )}

      {network.freeApi === false && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-amber-200">
          Etherscan's free plan doesn't cover {network.name}. Switch to Sepolia, Hoodi, Polygon Amoy or Arbitrum Sepolia, or use a paid Etherscan key.
        </p>
      )}

      <section className="glass p-6">
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="lookup" className="label">Wallet address or ENS name on {network.name}</label>
            <input id="lookup" value={input} onChange={(e) => setInput(e.target.value)} placeholder="0x… or name.eth" spellCheck={false} className="field font-mono" />
          </div>
          <div className="flex items-end gap-2">
            <button type="submit" disabled={h.loading || !input.trim()} className="btn-primary !w-auto px-6 whitespace-nowrap">
              {h.loading ? "Fetching…" : "Fetch history"}
            </button>
            {defaultAddress && (
              <button type="button" onClick={() => setInput(defaultAddress)} className="rounded-xl border border-white/10 px-3 py-3.5 text-xs text-zinc-300 transition hover:bg-white/5 whitespace-nowrap">
                Use my wallet
              </button>
            )}
          </div>
        </form>
        {hasEnvKey && <p className="mt-3 text-xs text-zinc-600">Using the Etherscan key from .env.</p>}
      </section>

      {h.error && <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 text-sm text-rose-300">{h.error}</p>}

      {h.loading && <div className="glass h-48 animate-pulse" />}

      {h.searched && !h.loading && !h.error && (
        <section className="glass p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">
                {h.label || shortAddr(h.address)} <span className="font-normal text-zinc-500">on {network.name}</span>
              </h2>
              {h.label && <p className="font-mono text-xs text-zinc-500">{h.address}</p>}
            </div>
            <a href={`${network.explorer}/address/${h.address}`} target="_blank" rel="noreferrer" className="text-sm text-violet-300 hover:underline">Open in explorer</a>
          </div>

          <HistoryTable txs={h.txs} symbol={network.symbol} explorer={network.explorer} onCopy={copy} />

          {h.note && <p className="mt-4 text-sm text-amber-300">{h.note}</p>}
          {h.hasMore && (
            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={() => h.loadMore(false)} disabled={h.loadingMore} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/5 disabled:opacity-40">
                {h.loadingMore ? "Loading…" : "Load next 100"}
              </button>
              <button onClick={() => h.loadMore(true)} disabled={h.loadingMore} className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-40">
                Load full history
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
