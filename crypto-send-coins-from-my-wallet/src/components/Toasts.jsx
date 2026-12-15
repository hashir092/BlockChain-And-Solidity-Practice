const STYLE = {
  success: "border-emerald-500/40 shadow-ok",
  error: "border-rose-500/40",
  pending: "border-amber-500/40",
  info: "border-indigo-500/40",
};
const ICON = { success: "✓", error: "!", pending: "…", info: "i" };
const ICON_COLOR = {
  success: "bg-emerald-500/20 text-emerald-300",
  error: "bg-rose-500/20 text-rose-300",
  pending: "bg-amber-500/20 text-amber-300",
  info: "bg-indigo-500/20 text-indigo-300",
};

export default function Toasts({ toasts, dismiss }) {
  return (
    <div aria-live="polite" className="fixed bottom-4 right-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-in flex items-start gap-3 rounded-xl border bg-zinc-900/90 p-3.5 backdrop-blur-xl ${STYLE[t.type]}`}>
          <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${ICON_COLOR[t.type]}`}>
            {ICON[t.type]}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white">{t.title}</p>
            {t.message && <p className="mt-0.5 break-words text-xs text-zinc-400">{t.message}</p>}
          </div>
          <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="text-zinc-500 transition hover:text-white">×</button>
        </div>
      ))}
    </div>
  );
}
