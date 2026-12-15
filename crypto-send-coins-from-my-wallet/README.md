# Testnet Desk

React + Vite + Tailwind + Ethers v6 + React Router. Two views:

1. **Send** – send the native coin (standard transfer or custom data), **USDC**, or any custom ERC-20 token, with gas preview. Token transfers pay gas in the native coin, so keep some ETH/POL in the wallet. Get test USDC at https://faucet.circle.com. USDC is preconfigured for Sepolia, Base Sepolia, Arbitrum Sepolia and Polygon Amoy (edit `src/config/tokens.js`).
2. **Wallet history** – look up any address / ENS name and browse its full history via the Etherscan V2 API, with filters, sorting and pagination.

## Run

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev               # http://localhost:5173
```

## Environment variables

| Variable | Purpose |
|---|---|
| `VITE_PRIVATE_KEY` | Sender key (throwaway testnet key only) |
| `VITE_ETHERSCAN_API_KEY` | Etherscan V2 key, free at https://etherscan.io/apidashboard. One key works on every supported chain |
| `VITE_*_RPC` | Optional private RPC URLs per network |
| `VITE_MAINNET_RPC` | Optional RPC used only for ENS name lookups |

Both keys can also be pasted into the UI for a session (memory only, cleared on refresh).

## Etherscan notes

- Uses `https://api.etherscan.io/v2/api?chainid=<id>&module=account&action=txlist`.
- Free plan covers Sepolia, Hoodi, Polygon Amoy and Arbitrum Sepolia. **Base Sepolia needs a paid plan** (the UI warns you).
- Free limit is 3 calls/sec; "Load full history" throttles itself. Etherscan caps how deep a single address can be paged, so very large histories may stop early; the UI tells you when that happens.
- Only normal transactions are listed (not internal or token transfers).
- ENS names resolve against the **mainnet** ENS registry, then the address is queried on the selected testnet.

## Security

`VITE_*` variables are bundled into the browser. Use throwaway testnet keys, run locally, and don't deploy publicly with keys in `.env`. `.env` is git-ignored.

## Structure

```
src/
  api/etherscan.js          V2 client + row normalizer
  config/networks.js        networks, RPCs, env keys
  hooks/                    useWallet, useTransaction, useWalletHistory, useToast
  pages/                    SendPage, ExplorerPage
  components/               Sidebar, NetworkSelector, WalletCard, TransactionForm,
                            TxHistory, HistoryTable, Toasts
  utils/format.js
```
