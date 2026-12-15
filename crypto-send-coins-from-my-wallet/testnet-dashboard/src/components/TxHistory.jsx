import { formatEther } from "ethers";
import { shortAddr, shortHash, timeAgo } from "../utils/format";

const BADGE = {
  pending: "bg-amber-500/10 text-amber-300 border-amber-500/30",
  success: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30 shadow-ok",
  failed: "bg-rose-500/10 text-rose-300 border-rose-500/30",
};

export default function TxHistory({ items }) {
  return (
    <section className="glass p-6">
      <h2 className="mb-4 text-base font-semibold text-white">Session history</h2>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-zinc-500">
          No transactions yet. Send one above and it will show up here.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs text-zinc-500">
              <tr>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Hash</th>
                <th className="pb-3 font-medium">To</th>
                <th className="pb-3 font-medium">Value</th>
                <th className="pb-3 font-medium">Network</th>
                <th className="pb-3 text-right font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((t) => (
                <tr key={t.hash} className="transition hover:bg-white/[0.03]">
                  <td className="py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE[t.status]}`}>
                      {t.status === "pending" && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" />}
                      {t.status[0].toUpperCase() + t.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-3 font-mono">
                    <a href={t.explorer} target="_blank" rel="noreferrer" className="text-violet-300 underline-offset-4 hover:underline">
                      {shortHash(t.hash)}
                    </a>
                  </td>
                  <td className="py-3 font-mono text-zinc-400">{shortAddr(t.to)}</td>
                  <td className="py-3 font-mono text-zinc-200">{formatEther(t.value)} {t.symbol}</td>
                  <td className="py-3 text-zinc-400">{t.network}</td>
                  <td className="py-3 text-right text-zinc-500">{timeAgo(t.ts)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
