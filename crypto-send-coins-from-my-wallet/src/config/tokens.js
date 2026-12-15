// Circle's official testnet USDC contracts, keyed by network key from networks.js.
// Networks not listed here (e.g. Hoodi) can still use the "Custom ERC-20" option.
export const USDC = {
  sepolia: "0x1c7d4b196cb0c7b01d743fbc6116a902379c7238",
  baseSepolia: "0x036cbd53842c5426634e7929541ec2318f3dcf7e",
  arbSepolia: "0x75faf114eafb1bdbe2f0316df893fd58ce46aa4d",
  amoy: "0x41e94eb019c0762f9bfcf9fb1e58725bfb0e7582",
};

export const ERC20_ABI = [
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
];
