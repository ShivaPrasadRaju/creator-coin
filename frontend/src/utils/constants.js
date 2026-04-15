// ─── Network Configuration ────────────────────────────────────────────

// Hardhat local network
export const HARDHAT_CHAIN_ID = '0x7A69'; // 31337 in hex
export const HARDHAT_CHAIN_ID_DECIMAL = 31337;
export const HARDHAT_NETWORK = {
  chainId: HARDHAT_CHAIN_ID,
  chainName: 'Hardhat Local',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['http://127.0.0.1:8545'],
  blockExplorerUrls: [],
};

// Sepolia test network
export const SEPOLIA_CHAIN_ID = '0xAA36A7'; // 11155111 in hex
export const SEPOLIA_CHAIN_ID_DECIMAL = 11155111;
export const SEPOLIA_NETWORK = {
  chainId: SEPOLIA_CHAIN_ID,
  chainName: 'Sepolia Testnet',
  nativeCurrency: { name: 'SepoliaETH', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['https://rpc.sepolia.org'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
};

// Active network (controlled by env var)
const networkEnv = import.meta.env.VITE_NETWORK || 'hardhat';
export const IS_SEPOLIA = networkEnv === 'sepolia';
export const ACTIVE_CHAIN_ID = IS_SEPOLIA ? SEPOLIA_CHAIN_ID : HARDHAT_CHAIN_ID;
export const ACTIVE_CHAIN_ID_DECIMAL = IS_SEPOLIA ? SEPOLIA_CHAIN_ID_DECIMAL : HARDHAT_CHAIN_ID_DECIMAL;
export const ACTIVE_NETWORK = IS_SEPOLIA ? SEPOLIA_NETWORK : HARDHAT_NETWORK;
export const ACTIVE_NETWORK_NAME = IS_SEPOLIA ? 'Sepolia' : 'Hardhat';

// ─── Contract Info ────────────────────────────────────────────────────
export const COIN_RATE = 1000; // 1 ETH = 1000 CC

// ─── Helpers ──────────────────────────────────────────────────────────

export function truncateAddress(address) {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatCoinBalance(rawBalance) {
  if (!rawBalance) return '0';
  const divisor = BigInt('1000000000000000000');
  const whole = rawBalance / divisor;
  return whole.toLocaleString();
}
