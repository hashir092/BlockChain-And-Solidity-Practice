import { useCallback, useEffect, useState } from "react";
import {
  Contract, Interface, formatEther, formatUnits, getAddress, hexlify, isAddress, isHexString,
  parseEther, parseUnits, toUtf8Bytes,
} from "ethers";
import { ERC20_ABI, USDC } from "../config/tokens";
import { cleanError } from "../utils/format";

const erc20 = new Interface(ERC20_ABI);

// Builds a tx request from form values. Returns { request, units? } or { error }.
// `token` is the loaded ERC-20 info ({ address, decimals }) when asset !== "native".
export function buildRequest({ to, amount, mode, data, asset }, token) {
  if (!isAddress(to)) return { error: "Enter a valid recipient address." };

  if (asset !== "native") {
    if (!token?.address) return { error: token?.error || "Token not loaded yet." };
    let units;
    try {
      units = parseUnits(String(amount || "0"), token.decimals);
    } catch {
      return { error: `Invalid amount (max ${token.decimals} decimals).` };
    }
    if (units <= 0n) return { error: "Amount must be greater than 0." };
    return {
      units,
      request: { to: token.address, value: 0n, data: erc20.encodeFunctionData("transfer", [to, units]) },
    };
  }

  let value = 0n;
  try {
    if (amount !== "") value = parseEther(String(amount));
  } catch {
    return { error: "Enter a valid amount." };
  }
  if (mode === "transfer" && value <= 0n) return { error: "Amount must be greater than 0." };

  const request = { to, value };
  if (mode === "custom" && data.trim()) {
    const d = data.trim();
    request.data = isHexString(d) ? d : hexlify(toUtf8Bytes(d)); // plain text is encoded to hex
  }
  return { request };
}

export function useTransaction({ wallet, provider, network, toast, onMined }) {
  const [form, setForm] = useState({ to: "", amount: "", mode: "transfer", data: "", asset: "native", tokenAddress: "" });
  const [token, setToken] = useState({});
  const [gas, setGas] = useState({ loading: false, fee: null, limit: null, error: "" });
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState([]);

  const patch = (p) => setForm((f) => ({ ...f, ...p }));
  const patchHistory = (hash, p) => setHistory((h) => h.map((x) => (x.hash === hash ? { ...x, ...p } : x)));

  // Which ERC-20 (if any) is selected
  const tokenAddr =
    form.asset === "usdc" ? USDC[network.key] && getAddress(USDC[network.key])
    : form.asset === "custom" && isAddress(form.tokenAddress) ? getAddress(form.tokenAddress)
    : null;

  // If USDC isn't available on the newly selected network, fall back to the native coin
  useEffect(() => {
    if (form.asset === "usdc" && !USDC[network.key]) patch({ asset: "native" });
  }, [network.key, form.asset]);

  const loadToken = useCallback(async () => {
    if (!tokenAddr) return {};
    try {
      const c = new Contract(tokenAddr, ERC20_ABI, provider);
      const [symbol, decimals, balance] = await Promise.all([
        c.symbol(), c.decimals(), wallet ? c.balanceOf(wallet.address) : Promise.resolve(0n),
      ]);
      return { address: tokenAddr, symbol, decimals: Number(decimals), balance };
    } catch {
      return { error: "Couldn't read this token. Is it an ERC-20 contract on this network?" };
    }
  }, [tokenAddr, provider, wallet]);

  useEffect(() => {
    if (!tokenAddr) { setToken({}); return; }
    let alive = true;
    setToken({ loading: true });
    const tick = async () => { const t = await loadToken(); if (alive) setToken(t); };
    tick();
    const id = setInterval(tick, 12000);
    return () => { alive = false; clearInterval(id); };
  }, [tokenAddr, loadToken]);

  const symbol = form.asset === "native" ? network.symbol : token.symbol || "TOKEN";

  // Debounced gas estimate
  useEffect(() => {
    if (!wallet) return;
    const { request, error } = buildRequest(form, token);
    if (error) {
      setGas({ loading: false, fee: null, limit: null, error: "" });
      return;
    }
    setGas((g) => ({ ...g, loading: true, error: "" }));
    const t = setTimeout(async () => {
      try {
        const [limit, fee] = await Promise.all([
          provider.estimateGas({ ...request, from: wallet.address }),
          provider.getFeeData(),
        ]);
        const price = fee.maxFeePerGas ?? fee.gasPrice ?? 0n;
        setGas({ loading: false, limit, fee: limit * price, error: "" });
      } catch (e) {
        setGas({ loading: false, limit: null, fee: null, error: cleanError(e) });
      }
    }, 500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, wallet, provider, token.address, token.decimals]);

  const send = useCallback(async () => {
    if (!wallet) return toast("error", "No wallet", "Add a private key first.");
    const { request, units, error } = buildRequest(form, token);
    if (error) return toast("error", "Check the form", error);
    if (units != null && token.balance != null && units > token.balance) {
      return toast("error", "Insufficient balance", `You don't have enough ${token.symbol}.`);
    }

    setSending(true);
    let hash;
    try {
      const tx = await wallet.sendTransaction(request);
      hash = tx.hash;
      setHistory((h) => [{
        hash, to: form.to, symbol,
        amount: units != null ? formatUnits(units, token.decimals) : formatEther(request.value),
        explorer: `${network.explorer}/tx/${hash}`, network: network.name,
        status: "pending", ts: Date.now(),
      }, ...h]);
      toast("pending", "Transaction sent", "Waiting for confirmation…", 4000);

      const receipt = await tx.wait();
      const ok = receipt?.status === 1;
      patchHistory(hash, { status: ok ? "success" : "failed", block: receipt?.blockNumber });
      toast(ok ? "success" : "error", ok ? "Transaction confirmed" : "Transaction failed", `Block ${receipt?.blockNumber}`);
      if (ok) patch({ amount: "", data: "" });
    } catch (e) {
      if (hash) patchHistory(hash, { status: "failed" });
      toast("error", "Send failed", cleanError(e));
    } finally {
      setSending(false);
      onMined?.();
      loadToken().then((t) => tokenAddr && setToken(t));
    }
  }, [wallet, form, token, symbol, network, toast, onMined, loadToken, tokenAddr]);

  return { form, patch, gas, sending, send, history, token, symbol };
}
