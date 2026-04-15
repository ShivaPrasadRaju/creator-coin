import { Contract } from 'ethers';

// ─── Contract ABI ─────────────────────────────────────────────────────
// Extracted from artifacts/contracts/CreatorCoin.sol/CreatorCoin.json
// We only include the functions we actually call from the frontend.
export const CREATOR_COIN_ABI = [
  // buyCoin — payable, send ETH to buy Creator Coins
  {
    inputs: [],
    name: 'buyCoin',
    outputs: [],
    stateMutability: 'payable',
    type: 'function',
  },
  // getBalance — view, returns coin balance for an address
  {
    inputs: [{ internalType: 'address', name: '_account', type: 'address' }],
    name: 'getBalance',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  // name — view
  {
    inputs: [],
    name: 'name',
    outputs: [{ internalType: 'string', name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  // symbol — view
  {
    inputs: [],
    name: 'symbol',
    outputs: [{ internalType: 'string', name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function',
  },
  // rate — view
  {
    inputs: [],
    name: 'rate',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  // owner — view
  {
    inputs: [],
    name: 'owner',
    outputs: [{ internalType: 'address', name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
  // CoinsPurchased event
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'buyer', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'ethSpent', type: 'uint256' },
      { indexed: false, internalType: 'uint256', name: 'coinsReceived', type: 'uint256' },
    ],
    name: 'CoinsPurchased',
    type: 'event',
  },
];

// ─── Contract Address ─────────────────────────────────────────────────
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

// ─── Contract Instance Helper ─────────────────────────────────────────

/**
 * Create an ethers Contract instance connected to a signer (for write ops)
 * or a provider (for read-only ops).
 *
 * @param {import('ethers').Signer | import('ethers').Provider} signerOrProvider
 * @returns {import('ethers').Contract}
 */
export function getContract(signerOrProvider) {
  if (!CONTRACT_ADDRESS) {
    throw new Error(
      'Contract address not set. Please set VITE_CONTRACT_ADDRESS in your .env file.'
    );
  }
  return new Contract(CONTRACT_ADDRESS, CREATOR_COIN_ABI, signerOrProvider);
}
