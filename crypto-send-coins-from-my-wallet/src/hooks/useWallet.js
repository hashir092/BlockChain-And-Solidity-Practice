import { useCallback, useEffect, useMemo, useState } from "react";
import { JsonRpcProvider, Wallet } from "ethers";
import { DEFAULT_NETWORK, ENV_PRIVATE_KEY, NETWORKS } from "../config/networks";

export function useWallet() {
  const [networkKey, setNetworkKey] = useState(DEFAULT_NETWORK);
  const [manualKey, setManualKey] = useState(""); // memory only, never persisted
  const [balance, setBalance] = useState(null);
  const [block, setBlock] = useState(null);
  const [status, setStatus] = useState("connecting"); // connecting | online | offline

  const network = NETWORKS[networkKey];
  const activeKey = manualKey || ENV_PRIVATE_KEY;

  const provider = useMemo(
    () => new JsonRpcProvider(network.rpc, network.chainId, { staticNetwork: true }),
    [network]
  );

  const { wallet, keyError } = useMemo(() => {
    if (!activeKey) return { wallet: null, keyError: "" };
    try {
      const pk = activeKey.startsWith("0x") ? activeKey : `0x${activeKey}`;
      return { wallet: new Wallet(pk, provider), keyError: "" };
    } catch {
      return { wallet: null, keyError: "Invalid private key format." };
    }
  }, [activeKey, provider]);

  const refresh = useCallback(async () => {
    try {
      const [b, n] = await Promise.all([
        wallet ? provider.getBalance(wallet.address) : Promise.resolve(null),
        provider.getBlockNumber(),
      ]);
      setBalance(b);
      setBlock(n);
      setStatus("online");
    } catch {
      setStatus("offline");
    }
  }, [wallet, provider]);

  useEffect(() => {
    setStatus("connecting");
    setBalance(null);
    refresh();
    const id = setInterval(refresh, 12000);
    return () => clearInterval(id);
  }, [refresh]);

  return {
    network, networkKey, setNetworkKey, provider, wallet,
    address: wallet?.address ?? "", balance, block, status, refresh,
    keyError, usingEnv: !manualKey && !!ENV_PRIVATE_KEY,
    setManualKey, clearManualKey: () => setManualKey(""),
  };
}
