const env = import.meta.env;

export const NETWORKS = {
  sepolia: {
    key: "sepolia", name: "Ethereum Sepolia", chainId: 11155111, symbol: "ETH",
    rpc: env.VITE_SEPOLIA_RPC || "https://ethereum-sepolia-rpc.publicnode.com",
    explorer: "https://sepolia.etherscan.io",
  },
  hoodi: {
    key: "hoodi", name: "Ethereum Hoodi", chainId: 560048, symbol: "ETH",
    rpc: env.VITE_HOODI_RPC || "https://ethereum-hoodi-rpc.publicnode.com",
    explorer: "https://hoodi.etherscan.io",
  },
  amoy: {
    key: "amoy", name: "Polygon Amoy", chainId: 80002, symbol: "POL",
    rpc: env.VITE_AMOY_RPC || "https://polygon-amoy-bor-rpc.publicnode.com",
    explorer: "https://amoy.polygonscan.com",
  },
  baseSepolia: {
    key: "baseSepolia", name: "Base Sepolia", chainId: 84532, symbol: "ETH",
    rpc: env.VITE_BASE_SEPOLIA_RPC || "https://sepolia.base.org",
    explorer: "https://sepolia.basescan.org", freeApi: false, // Etherscan V2 needs a paid plan for Base
  },
  arbSepolia: {
    key: "arbSepolia", name: "Arbitrum Sepolia", chainId: 421614, symbol: "ETH",
    rpc: env.VITE_ARB_SEPOLIA_RPC || "https://sepolia-rollup.arbitrum.io/rpc",
    explorer: "https://sepolia.arbiscan.io",
  },
};

export const DEFAULT_NETWORK = "sepolia";
export const ENV_PRIVATE_KEY = env.VITE_PRIVATE_KEY || "";

export const ENV_ETHERSCAN_KEY = env.VITE_ETHERSCAN_API_KEY || "";
// Used only to resolve ENS names (mainnet ENS registry). Read-only.
export const MAINNET_RPC = env.VITE_MAINNET_RPC || "https://ethereum-rpc.publicnode.com";
