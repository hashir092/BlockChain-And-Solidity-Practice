import { useEffect, useMemo, useState } from "react";
import { fmtUnits, shortAddr, shortHash } from "../utils/format";

const PER_PAGE = 15;
const STATUS_CLS = {
  success: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
  failed: "bg-rose-500/10 text-rose-300 border-rose-500/30",
};
const TYPE_CLS = {
  in: "bg-emerald-500/10 text-emerald-300", out: "bg-indigo-500/15 text-indigo-300", self: "bg-zinc-500/15 text-zinc-300",
};
const cmp = (a, b) => (a > b ? 1 : a < b ? -1 : 0);

function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="field !py-2.5">
        {options.map(([v, t]) => <option key={v} value={v} className="bg-zinc-900">{t}</option>)}
      </select>
    </label>
  );
}

export default function HistoryTable({ txs, symbol, explorer, onCopy }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState("date-desc");
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = txs.filter((t) =>
      (status === "all" || t.status === status) &&
      (type === "all" || t.type === type) &&
      (!needle || [t.hash, t.from, t.to].some((x) => x.toLowerCase().includes(needle)))
    );
    const [key, dir] = sort.split("-");
    const get = { date: (t) => t.ts, amount: (t) => t.value, fee: (t) => t.fee }[key];
    list.sort((a, b) => cmp(get(a), get(b)) * (dir === "asc" ? 1 : -1));
    return list;
  }, [txs, q, status, type, sort]);

  useEffect(() => setPage(1), [q, status, type, sort]);
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const view = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block sm:col-span-2 lg:col-span-1">
          <span className="label">Filter by hash or address</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="0x…" className="field !py-2.5 font-mono" />
        </label>
        <Select label="Status" value={status} onChange={setStatus} options={[["all", "All"], ["success", "Success"], ["failed", "Failed"]]} />
        <Select label="Direction" value={type} onChange={setType} options={[["all", "All"], ["in", "Incoming"], ["out", "Outgoing"], ["self", "Self"]]} />
        <Select label="Sort by" value={sort} onChange={setSort} options={[
          ["date-desc", "Newest first"], ["date-asc", "Oldest first"],
          ["amount-desc", "Amount: high to low"], ["amount-asc", "Amount: low to high"],
          ["fee-desc", "Fee: high to low"], ["fee-asc", "Fee: low to high"],
        ]} />
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-zinc-500">
          {txs.length ? "No transactions match these filters." : "No transactions found for this wallet on this network."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="text-xs text-zinc-500">
              <tr>{["Hash", "Type", "From", "To", "Value", "Gas fee", "Status", "Time", ""].map((h) => (
                <th key={h} className="pb-3 pr-3 font-medium">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {view.map((t) => (
                <tr key={t.hash} className="transition hover:bg-white/[0.03]">
                  <td className="py-3 pr-3 font-mono">
                    <button onClick={() => onCopy(t.hash)} title="Copy hash" className="text-zinc-300 transition hover:text-violet-300">
                      {shortHash(t.hash)} <span className="text-xs text-zinc-600">copy</span>
                    </button>
                  </td>
                  <td className="py-3 pr-3">
                    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${TYPE_CLS[t.type]}`}>{t.type.toUpperCase()}</span>
                  </td>
                  <td className="py-3 pr-3 font-mono text-zinc-400" title={t.from}>{shortAddr(t.from)}</td>
                  <td className="py-3 pr-3 font-mono text-zinc-400" title={t.to}>{t.to ? shortAddr(t.to) : "Contract creation"}</td>
                  <td className="py-3 pr-3 font-mono text-zinc-200">{fmtUnits(t.value, 6)} {symbol}</td>
                  <td className="py-3 pr-3 font-mono text-zinc-500">{fmtUnits(t.fee, 7)}</td>
                  <td className="py-3 pr-3">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_CLS[t.status]}`}>
                      {t.status === "success" ? "Success" : "Failed"}
                    </span>
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap text-zinc-500">{new Date(t.ts).toLocaleString()}</td>
                  <td className="py-3 text-right">
                    <a href={`${explorer}/tx/${t.hash}`} target="_blank" rel="noreferrer" className="text-violet-300 hover:underline" aria-label="Open in block explorer">View</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-400">
        <span>{rows.length} of {txs.length} loaded</span>
        <div className="flex items-center gap-2">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-white/10 px-3 py-1.5 transition hover:bg-white/5 disabled:opacity-30">Prev</button>
          <span className="font-mono text-xs">{page} / {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-white/10 px-3 py-1.5 transition hover:bg-white/5 disabled:opacity-30">Next</button>
        </div>
      </div>
    </div>
  );
}
