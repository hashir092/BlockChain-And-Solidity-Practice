import { useState } from "react";
import { fmtUnits, shortAddr } from "../utils/format";

const STATUS = {
  online: { dot: "bg-emerald-400 shadow-[0_0_8px_2px_rgba(16,185,129,.6)]", text: "Connected" },
  connecting: { dot: "bg-amber-400 animate-pulse", text: "Connecting" },
  offline: { dot: "bg-rose-500", text: "RPC unreachable" },
};

export default function WalletCard({ w }) {
  const [draft, setDraft] = useState("");
  const [show, setShow] = useState(false);
  const s = STATUS[w.status];

  const apply = () => {
    if (!draft.trim()) return;
    w.setManualKey(draft.trim());
    setDraft("");
  };

  return (
    <section className="glass p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-base font-semibold text-white">Wallet</h2>
        <span className="flex items-center gap-2 text-xs text-zinc-400">
          <span className={`h-2 w-2 rounded-full ${s.dot}`} />
          {s.text}
          {w.block != null && <span className="font-mono text-zinc-600">#{w.block}</span>}
        </span>
      </div>

      {w.wallet ? (
        <>
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <p className="text-xs text-zinc-500">Balance</p>
            <p className="mt-1 font-mono text-3xl font-medium text-white">
              {fmtUnits(w.balance)} <span className="text-lg text-violet-400">{w.network.symbol}</span>
            </p>
          </div>
          <button
            onClick={() => navigator.clipboard.writeText(w.address)}
            title="Copy address"
            className="mt-3 flex w-full items-center justify-between rounded-xl border border-white/10 px-4 py-2.5 text-left transition hover:bg-white/5"
          >
            <span className="font-mono text-sm text-zinc-300">
              <span className="hidden sm:inline">{w.address}</span>
              <span className="sm:hidden">{shortAddr(w.address)}</span>
            </span>
            <span className="text-xs text-zinc-500">Copy</span>
          </button>
          <p className="mt-3 text-xs text-zinc-500">
            Key source: {w.usingEnv ? "loaded from .env" : "manual input (memory only)"} · Chain ID {w.network.chainId}
          </p>
        </>
      ) : (
        <p className="rounded-xl border border-dashed border-white/10 p-4 text-sm text-zinc-400">
          No key loaded. Set <code className="font-mono text-violet-300">VITE_PRIVATE_KEY</code> in your <code className="font-mono">.env</code> or paste a testnet key below.
        </p>
      )}

      <div className="mt-5 border-t border-white/10 pt-5">
        <label className="label" htmlFor="pk">Manual key override (testnet only)</label>
        <div className="flex gap-2">
          <input
            id="pk"
            type={show ? "text" : "password"}
            autoComplete="off"
            spellCheck={false}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && apply()}
            placeholder="0x…"
            className="field font-mono"
          />
          <button onClick={() => setShow((v) => !v)} className="rounded-xl border border-white/10 px-3 text-xs text-zinc-400 transition hover:bg-white/5">
            {show ? "Hide" : "Show"}
          </button>
        </div>
        {w.keyError && <p className="mt-2 text-xs text-rose-400">{w.keyError}</p>}
        <div className="mt-3 flex gap-2">
          <button onClick={apply} disabled={!draft.trim()} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/15 disabled:opacity-40">
            Use this key
          </button>
          {!w.usingEnv && (
            <button onClick={w.clearManualKey} className="rounded-lg px-3 py-1.5 text-xs text-zinc-400 transition hover:text-white">
              Clear key
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
