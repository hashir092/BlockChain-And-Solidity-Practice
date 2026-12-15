import { useCallback, useEffect, useState } from "react";
import { hexlify, isAddress, isHexString, parseEther, toUtf8Bytes } from "ethers";
import { cleanError } from "../utils/format";

// Builds a tx request from form values. Returns { request } or { error }.
export function buildRequest({ to, amount, mode, data }) {
  if (!isAddress(to)) return { error: "Enter a valid recipient address." };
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
  const [form, setForm] = useState({ to: "", amount: "", mode: "transfer", data: "" });
  const [gas, setGas] = useState({ loading: false, fee: null, limit: null, error: "" });
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState([]);

  const patch = (p) => setForm((f) => ({ ...f, ...p }));
  const patchHistory = (hash, p) => setHistory((h) => h.map((x) => (x.hash === hash ? { ...x, ...p } : x)));

  // Debounced gas estimate
  useEffect(() => {
    if (!wallet) return;
    const { request, error } = buildRequest(form);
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
  }, [form, wallet, provider]);

  const send = useCallback(async () => {
    if (!wallet) return toast("error", "No wallet", "Add a private key first.");
    const { request, error } = buildRequest(form);
    if (error) return toast("error", "Check the form", error);

    setSending(true);
    let hash;
    try {
      const tx = await wallet.sendTransaction(request);
      hash = tx.hash;
      setHistory((h) => [{
        hash, to: form.to, value: request.value, symbol: network.symbol,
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
    }
  }, [wallet, form, network, toast, onMined]);

  return { form, patch, gas, sending, send, history };
}
