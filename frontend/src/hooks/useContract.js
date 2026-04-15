import { useState, useCallback } from 'react';
import { parseEther, formatEther, BrowserProvider } from 'ethers';
import { getContract } from '../utils/contract';
import { formatCoinBalance } from '../utils/constants';

/**
 * Custom hook for interacting with the CreatorCoin smart contract.
 *
 * @param {import('ethers').Signer | null} signer   — wallet signer from useWallet
 * @param {string | null}                  account  — connected wallet address
 *
 * Returns:
 *  - coinBalance:    Formatted CC balance string
 *  - ethBalance:     Formatted ETH balance string
 *  - isLoading:      Whether a transaction is in progress
 *  - txHash:         Hash of the latest transaction (or null)
 *  - txStatus:       'idle' | 'pending' | 'success' | 'error'
 *  - error:          Latest error message (or null)
 *  - buyCoin(eth):   Send ETH to purchase Creator Coins
 *  - refreshBalance: Manually refresh the balances
 */
export function useContract(signer, account) {
  const [coinBalance, setCoinBalance] = useState('0');
  const [ethBalance, setEthBalance] = useState('0');
  const [isLoading, setIsLoading] = useState(false);
  const [txHash, setTxHash] = useState(null);
  const [txStatus, setTxStatus] = useState('idle'); // idle | pending | success | error
  const [error, setError] = useState(null);

  // ── Refresh Balances ───────────────────────────────────────────────
  const refreshBalance = useCallback(async () => {
    if (!signer || !account) return;
    try {
      const contract = getContract(signer);

      // Coin balance from the smart contract
      const rawBalance = await contract.getBalance(account);
      setCoinBalance(formatCoinBalance(rawBalance));

      // ETH balance from the provider
      const provider = signer.provider;
      const ethBal = await provider.getBalance(account);
      setEthBalance(parseFloat(formatEther(ethBal)).toFixed(4));
    } catch (err) {
      console.error('Error fetching balance:', err);
    }
  }, [signer, account]);

  // ── Buy Coins ──────────────────────────────────────────────────────
  const buyCoin = useCallback(
    async (ethAmount) => {
      if (!signer) {
        setError('Wallet not connected');
        return;
      }
      if (!ethAmount || parseFloat(ethAmount) <= 0) {
        setError('Enter a valid ETH amount');
        return;
      }

      setError(null);
      setTxHash(null);
      setTxStatus('pending');
      setIsLoading(true);

      try {
        const contract = getContract(signer);
        const value = parseEther(ethAmount.toString());

        // Send the transaction
        const tx = await contract.buyCoin({ value });
        setTxHash(tx.hash);

        // Wait for confirmation
        await tx.wait();
        setTxStatus('success');

        // Refresh balances after successful purchase
        await refreshBalance();
      } catch (err) {
        setTxStatus('error');

        // User rejected the transaction in MetaMask
        if (err.code === 'ACTION_REJECTED' || err.code === 4001) {
          setError('Transaction rejected by user');
        } else {
          setError(err.reason || err.message || 'Transaction failed');
        }
        console.error('Buy coin error:', err);
      } finally {
        setIsLoading(false);
      }
    },
    [signer, refreshBalance]
  );

  // ── Reset tx state (so user can make a new purchase) ───────────────
  const resetTx = useCallback(() => {
    setTxStatus('idle');
    setTxHash(null);
    setError(null);
  }, []);

  return {
    coinBalance,
    ethBalance,
    isLoading,
    txHash,
    txStatus,
    error,
    buyCoin,
    refreshBalance,
    resetTx,
  };
}
