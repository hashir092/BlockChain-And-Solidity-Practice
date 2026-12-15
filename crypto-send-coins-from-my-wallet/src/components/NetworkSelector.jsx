import { NETWORKS } from "../config/networks";

export default function NetworkSelector({ value, onChange }) {
  return (
    <label className="relative block">
      <span className="sr-only">Network</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-white/10 bg-white/5 py-2.5 pl-4 pr-10 text-sm font-medium text-zinc-100 transition hover:bg-white/10 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20 sm:w-60"
      >
        {Object.values(NETWORKS).map((n) => (
          <option key={n.key} value={n.key} className="bg-zinc-900">{n.name}</option>
        ))}
      </select>
      <svg className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" viewBox="0 0 20 20" fill="currentColor">
        <path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}
