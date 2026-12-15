import { isAddress } from "ethers";
import { fmtUnits } from "../utils/format";

const MODES = [
  { id: "transfer", label: "Standard transfer" },
  { id: "custom", label: "Custom payload" },
];

export default function TransactionForm({ tx, wallet, network }) {
  const { form, patch, gas, sending, send } = tx;
  const badTo = form.to && !isAddress(form.to);
  const canSend = wallet && !sending && isAddress(form.to) && (form.mode === "custom" || Number(form.amount) > 0);

  return (
    <section className="glass p-6">
      <h2 className="mb-5 text-base font-semibold text-white">Send transaction</h2>

      <div role="tablist" className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-black/30 p-1">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={form.mode === m.id}
            onClick={() => patch({ mode: m.id })}
            className={`rounded-lg py-2 text-sm font-medium transition ${
              form.mode === m.id ? "bg-violet-600/80 text-white shadow-glow" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="to">Recipient address</label>
          <input
            id="to" value={form.to} onChange={(e) => patch({ to: e.target.value.trim() })}
            placeholder="0x…" spellCheck={false}
            className={`field font-mono ${badTo ? "!border-rose-500/60" : ""}`}
          />
          {badTo && <p className="mt-1.5 text-xs text-rose-400">That doesn't look like a valid address.</p>}
        </div>

        <div>
          <label className="label" htmlFor="amt">Amount ({network.symbol})</label>
          <input
            id="amt" type="number" min="0" step="any" inputMode="decimal"
            value={form.amount} onChange={(e) => patch({ amount: e.target.value })}
            placeholder="0.01" className="field font-mono"
          />
        </div>

        {form.mode === "custom" && (
          <div>
            <label className="label" htmlFor="data">Data payload (hex or plain text)</label>
            <textarea
              id="data" rows={3} value={form.data} onChange={(e) => patch({ data: e.target.value })}
              placeholder="0xdeadbeef or any text — text is encoded to hex"
              className="field resize-none font-mono"
            />
          </div>
        )}
      </div>

      <dl className="mt-5 space-y-1.5 rounded-xl border border-white/10 bg-black/20 p-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-zinc-500">Gas limit</dt>
          <dd className="font-mono text-zinc-300">{gas.loading ? "estimating…" : gas.limit?.toString() ?? "—"}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-zinc-500">Estimated fee</dt>
          <dd className="font-mono text-zinc-300">{gas.fee != null ? `${fmtUnits(gas.fee, 7)} ${network.symbol}` : "—"}</dd>
        </div>
        {gas.error && <p className="pt-1 text-xs text-amber-400">Estimate failed: {gas.error}</p>}
      </dl>

      <button onClick={send} disabled={!canSend} className="btn-primary mt-5">
        {sending ? (
          <>
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity=".25" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Sending…
          </>
        ) : (
          "Send transaction"
        )}
      </button>
      {!wallet && <p className="mt-2 text-center text-xs text-zinc-500">Load a private key to enable sending.</p>}
    </section>
  );
}
