import { formatUnits } from "ethers";

export const shortAddr = (a = "") => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "");
export const shortHash = (h = "") => (h ? `${h.slice(0, 10)}…${h.slice(-6)}` : "");

export const fmtUnits = (wei, digits = 5, decimals = 18) => {
  if (wei == null) return "—";
  const n = Number(formatUnits(wei, decimals));
  if (n === 0) return "0";
  return n < 10 ** -digits ? `<${10 ** -digits}` : n.toLocaleString(undefined, { maximumFractionDigits: digits });
};

export const timeAgo = (ts) => {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
};

export const cleanError = (e) =>
  (e?.shortMessage || e?.reason || e?.info?.error?.message || e?.message || "Something went wrong").slice(0, 220);
