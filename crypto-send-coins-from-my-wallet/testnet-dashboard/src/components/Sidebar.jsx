import { NavLink } from "react-router-dom";

const SendIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4 20-7Z" /></svg>
);
const HistoryIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);

const LINKS = [
  { to: "/", label: "Send", Icon: SendIcon },
  { to: "/history", label: "Wallet history", Icon: HistoryIcon },
];

export default function Sidebar() {
  const cls = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive ? "bg-violet-600/25 text-white shadow-glow" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
    }`;

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="glass fixed inset-y-4 left-4 z-40 hidden w-52 flex-col p-4 md:flex">
        <p className="mb-6 px-2 text-lg font-bold tracking-tight text-white">Testnet Desk</p>
        <nav className="space-y-1.5">
          {LINKS.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end className={cls}><Icon />{label}</NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom tabs */}
      <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-zinc-950/80 p-1.5 backdrop-blur-xl md:hidden">
        {LINKS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end className={cls}><Icon />{label}</NavLink>
        ))}
      </nav>
    </>
  );
}
