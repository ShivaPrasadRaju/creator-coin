import { useState, useEffect, useCallback } from 'react';
import { connectWallet, isMetaMaskInstalled } from '../utils/wallet';
import { ACTIVE_CHAIN_ID_DECIMAL } from '../utils/constants';

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [signer, setSigner] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);
  const [error, setError] = useState(null);

  const checkNetwork = useCallback(async () => {
    if (!isMetaMaskInstalled()) return;
    try {
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      setIsCorrectNetwork(parseInt(chainId, 16) === ACTIVE_CHAIN_ID_DECIMAL);
    } catch {
      setIsCorrectNetwork(false);
    }
  }, []);

  const connect = useCallback(async () => {
    setError(null);
    setIsConnecting(true);
    try {
      const walletSigner = await connectWallet();
      const address = await walletSigner.getAddress();
      setSigner(walletSigner);
      setAccount(address);
      setIsCorrectNetwork(true);
      localStorage.setItem('cc_wallet_connected', 'true');
    } catch (err) {
      setError(err.message || 'Failed to connect wallet');
      console.error('Wallet connection error:', err);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
    setSigner(null);
    setIsCorrectNetwork(false);
    setError(null);
    localStorage.removeItem('cc_wallet_connected');
  }, []);

  useEffect(() => {
    const wasConnected = localStorage.getItem('cc_wallet_connected');
    if (wasConnected && isMetaMaskInstalled()) {
      connect();
    }
    checkNetwork();
  }, [connect, checkNetwork]);

  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        connect();
      }
    };

    const handleChainChanged = () => {
      checkNetwork();
      if (account) connect();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [account, connect, disconnect, checkNetwork]);

  return {
    account,
    signer,
    isConnected: Boolean(account),
    isConnecting,
    isCorrectNetwork,
    error,
    connect,
    disconnect,
  };
}
