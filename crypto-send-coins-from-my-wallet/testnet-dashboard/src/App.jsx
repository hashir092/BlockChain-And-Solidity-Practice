import { useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import NetworkSelector from "./components/NetworkSelector";
import Toasts from "./components/Toasts";
import SendPage from "./pages/SendPage";
import ExplorerPage from "./pages/ExplorerPage";
import { useWallet } from "./hooks/useWallet";
import { useTransaction } from "./hooks/useTransaction";
import { useToast } from "./hooks/useToast";
import { ENV_ETHERSCAN_KEY } from "./config/networks";

const TITLES = {
  "/": ["Send transaction", "Send test transactions from your deployer wallet. Testnets only."],
  "/history": ["Wallet history", "Look up the full transaction history of any address or ENS name."],
};

export default function App() {
  const w = useWallet();
  const { toasts, push, dismiss } = useToast();
  const [apiKeyOverride, setApiKeyOverride] = useState(""); // memory only
  const tx = useTransaction({ wallet: w.wallet, provider: w.provider, network: w.network, toast: push, onMined: w.refresh });
  const { pathname } = useLocation();
  const [title, sub] = TITLES[pathname] || TITLES["/"];

  return (
    <div className="min-h-screen md:pl-60">
      <Sidebar />
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 md:pb-12 lg:pt-12">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">{title}</h1>
            <p className="mt-1.5 max-w-md text-sm text-zinc-400">{sub}</p>
          </div>
          <NetworkSelector value={w.networkKey} onChange={w.setNetworkKey} />
        </header>

        <Routes>
          <Route path="/" element={<SendPage w={w} tx={tx} />} />
          <Route
            path="/history"
            element={
              <ExplorerPage
                network={w.network}
                apiKey={apiKeyOverride || ENV_ETHERSCAN_KEY}
                hasEnvKey={!apiKeyOverride && !!ENV_ETHERSCAN_KEY}
                setApiKeyOverride={setApiKeyOverride}
                defaultAddress={w.address}
                toast={push}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Toasts toasts={toasts} dismiss={dismiss} />
    </div>
  );
}
