import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { useCallback, useEffect, useState, useRef } from 'react';
import './App.css';
import { apiFetch } from './utils/api';

import { useAuth } from './context/AuthContext';
import { useWallet } from './hooks/useWallet';
import { useContract } from './hooks/useContract';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import TransactionToast from './components/TransactionToast';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ExplorePage from './pages/ExplorePage';
import DashboardPage from './pages/DashboardPage';
import WatchlistPage from './pages/WatchlistPage';
import GoPublicPage from './pages/GoPublicPage';

// ─── Buy Modal (inline — keeps app simple) ─────────────────────────
function BuyModal({ creator, isOpen, onClose, onBuy, isLoading, txStatus, error }) {
  const [ethAmount, setEthAmount] = useState('');

  if (!isOpen || !creator) return null;

  const handleBuy = () => {
    if (!ethAmount || parseFloat(ethAmount) <= 0) return;
    onBuy(ethAmount);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-bg-card border border-border rounded-2xl p-6 w-full max-w-sm">
        <h3 className="text-lg font-semibold text-white mb-1">Buy {creator.name} Coin</h3>
        <p className="text-sm text-text-secondary mb-5">{creator.coin_price} ETH per coin · {creator.platform}</p>

        {txStatus === 'success' ? (
          <div className="text-center py-4">
            <p className="text-success font-medium mb-3">✅ Purchase Successful!</p>
            <button
              onClick={() => { setEthAmount(''); onClose(); }}
              className="px-5 py-2 rounded-lg text-sm font-medium bg-white/5 border border-border
                         text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="flex gap-2 mb-3">
              {['0.01', '0.05', '0.1'].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setEthAmount(preset)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer
                    ${ethAmount === preset
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-border bg-white/5 text-text-secondary hover:text-white'
                    }`}
                >
                  {preset} ETH
                </button>
              ))}
            </div>

            <input
              type="number"
              min="0"
              step="0.01"
              value={ethAmount}
              onChange={(e) => setEthAmount(e.target.value)}
              placeholder="ETH amount"
              disabled={isLoading}
              className="w-full px-4 py-2.5 rounded-lg bg-bg-primary border border-border text-white text-sm
                         placeholder-text-secondary/40 focus:outline-none focus:border-accent transition-colors mb-3
                         disabled:opacity-40 [&::-webkit-inner-spin-button]:appearance-none"
            />

            {ethAmount && parseFloat(ethAmount) > 0 && (
              <p className="text-xs text-text-secondary mb-3">
                ≈ {(parseFloat(ethAmount) * 1000).toLocaleString()} CC
              </p>
            )}

            {error && (
              <p className="text-sm text-danger bg-danger/10 rounded-lg px-3 py-2 mb-3">{error}</p>
            )}

            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-white/5 border border-border
                           text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                onClick={handleBuy}
                disabled={isLoading || !ethAmount || parseFloat(ethAmount) <= 0}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-accent text-white
                           hover:bg-accent-light transition-colors cursor-pointer
                           disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Confirming…' : 'Buy'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── App Layout (wraps authenticated pages) ─────────────────────────
function AppLayout({ account, isConnected, isConnecting, isCorrectNetwork, onConnect, onDisconnect }) {
  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar
        account={account}
        isConnected={isConnected}
        isConnecting={isConnecting}
        isCorrectNetwork={isCorrectNetwork}
        onConnect={onConnect}
        onDisconnect={onDisconnect}
      />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

// ─── Main App ───────────────────────────────────────────────────────
export default function App() {
  const { isAuthenticated } = useAuth();

  // Wallet
  const {
    account, signer, isConnected, isConnecting, isCorrectNetwork,
    error: walletError, connect, disconnect,
  } = useWallet();

  // Contract
  const {
    coinBalance, ethBalance, isLoading, txHash, txStatus,
    error: contractError, buyCoin, refreshBalance, resetTx,
  } = useContract(signer, account);

  // Buy modal state
  const [buyCreator, setBuyCreator] = useState(null);
  const buyEthAmountRef = useRef(null);
  const buyCreatorRef = useRef(null);

  // Toast
  const [toast, setToast] = useState({ visible: false, type: 'info', message: '' });
  const showToast = useCallback((type, message) => setToast({ visible: true, type, message }), []);
  const hideToast = useCallback(() => setToast((prev) => ({ ...prev, visible: false })), []);

  // Refresh balance on wallet connect
  useEffect(() => {
    if (isConnected && signer) refreshBalance();
  }, [isConnected, signer, refreshBalance]);

  // Toast for wallet errors
  useEffect(() => {
    if (walletError) showToast('error', walletError);
  }, [walletError, showToast]);

  // Toast for tx status + record investment in DB
  useEffect(() => {
    if (txStatus === 'success') {
      showToast('success', 'Coins purchased successfully!');
      // Record investment in database
      if (buyCreatorRef.current && buyEthAmountRef.current) {
        const ethAmt = buyEthAmountRef.current;
        const coinsReceived = parseFloat(ethAmt) * 1000;
        const creatorId = buyCreatorRef.current.id;
        
        buyEthAmountRef.current = null;
        buyCreatorRef.current = null;

        apiFetch('/investments', {
          method: 'POST',
          body: {
            creatorId: creatorId,
            ethSpent: ethAmt,
            coinsReceived: coinsReceived,
            txHash: txHash || null,
          },
        }).catch((err) => console.error('Failed to record investment:', err));
      }
    } else if (txStatus === 'error' && contractError) {
      showToast('error', contractError);
    }
  }, [txStatus, contractError, showToast, buyCreator, txHash]);

  // Buy handler from creator card
  const handleBuyCreator = (creator) => {
    if (!isConnected) {
      showToast('info', 'Connect your wallet first to buy coins');
      connect();
      return;
    }
    resetTx();
    setBuyCreator(creator);
  };

  const handleBuyConfirm = (ethAmount) => {
    buyEthAmountRef.current = ethAmount;
    buyCreatorRef.current = buyCreator;
    buyCoin(ethAmount);
  };

  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected app routes */}
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppLayout
                account={account}
                isConnected={isConnected}
                isConnecting={isConnecting}
                isCorrectNetwork={isCorrectNetwork}
                onConnect={connect}
                onDisconnect={disconnect}
              />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="explore" replace />} />
          <Route path="explore" element={<ExplorePage signer={signer} onBuyCreator={handleBuyCreator} />} />
          <Route path="dashboard" element={
            <DashboardPage account={account} ethBalance={ethBalance} coinBalance={coinBalance} isConnected={isConnected} />
          } />
          <Route path="watchlist" element={<WatchlistPage onBuyCreator={handleBuyCreator} />} />
          <Route path="go-public" element={<GoPublicPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Buy modal */}
      <BuyModal
        creator={buyCreator}
        isOpen={Boolean(buyCreator)}
        onClose={() => { setBuyCreator(null); resetTx(); }}
        onBuy={handleBuyConfirm}
        isLoading={isLoading}
        txStatus={txStatus}
        error={contractError}
      />

      {/* Toast */}
      <TransactionToast
        type={toast.type}
        message={toast.message}
        visible={toast.visible}
        onClose={hideToast}
      />
    </>
  );
}
