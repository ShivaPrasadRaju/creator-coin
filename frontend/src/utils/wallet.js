import { BrowserProvider } from 'ethers';
import { ACTIVE_CHAIN_ID, ACTIVE_CHAIN_ID_DECIMAL, ACTIVE_NETWORK } from './constants';

// ─── MetaMask Detection ───────────────────────────────────────────────

export function isMetaMaskInstalled() {
  return typeof window !== 'undefined' && Boolean(window.ethereum);
}

// ─── Connect Wallet ───────────────────────────────────────────────────

export async function connectWallet() {
  if (!isMetaMaskInstalled()) {
    throw new Error(
      'MetaMask is not installed. Please install MetaMask to use this app.'
    );
  }

  const provider = new BrowserProvider(window.ethereum);
  await provider.send('eth_requestAccounts', []);

  // Check / switch network
  const network = await provider.getNetwork();
  if (Number(network.chainId) !== ACTIVE_CHAIN_ID_DECIMAL) {
    await switchNetwork();
    const newProvider = new BrowserProvider(window.ethereum);
    return newProvider.getSigner();
  }

  return provider.getSigner();
}

// ─── Network Switching ────────────────────────────────────────────────

export async function switchNetwork() {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: ACTIVE_CHAIN_ID }],
    });
  } catch (switchError) {
    if (switchError.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [ACTIVE_NETWORK],
      });
    } else {
      throw switchError;
    }
  }
}

// ─── Provider Helper ──────────────────────────────────────────────────

export function getProvider() {
  if (!isMetaMaskInstalled()) return null;
  return new BrowserProvider(window.ethereum);
}
