import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COIN_RATE } from '../utils/constants';

const PRESETS = ['0.01', '0.05', '0.1', '0.5'];

/**
 * Card for purchasing Creator Coins.
 * Glassmorphism design, 3D tilt, preset amounts, and animated transaction feedback.
 */
export default function BuyCoinCard({
  isConnected,
  isLoading,
  txStatus,
  txHash,
  error,
  onBuy,
  onReset,
}) {
  const [ethAmount, setEthAmount] = useState('');
  const cardRef = useRef(null);

  // ── Estimated CC ────────────────────────────────────────────────
  const estimatedCC = ethAmount && parseFloat(ethAmount) > 0
    ? (parseFloat(ethAmount) * COIN_RATE).toLocaleString()
    : '0';

  // ── 3D tilt ─────────────────────────────────────────────────────
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMouseMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;
      card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
    };

    const handleMouseLeave = () => {
      card.style.transform = 'perspective(600px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
    };

    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // ── Handle buy ──────────────────────────────────────────────────
  const handleBuy = () => {
    if (!ethAmount || parseFloat(ethAmount) <= 0) return;
    onBuy(ethAmount);
  };

  // ── Reset after success ─────────────────────────────────────────
  const handleNewPurchase = () => {
    setEthAmount('');
    onReset();
  };

  if (!isConnected) return null;

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.4 }}
      className="glass-card w-full max-w-md p-6 rounded-2xl transition-transform duration-200 ease-out"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* ── Title ──────────────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm">
          🪙
        </div>
        <div>
          <p className="text-lg font-semibold text-white">Buy Creator Coins</p>
          <p className="text-xs text-white/50">1 ETH = {COIN_RATE.toLocaleString()} CC</p>
        </div>
      </div>

      {/* ── Preset amounts ─────────────────────────────────── */}
      <div className="flex gap-2 mb-4">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            onClick={() => { setEthAmount(preset); onReset(); }}
            disabled={isLoading}
            className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all duration-200 cursor-pointer
              ${ethAmount === preset
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white/80'
              } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            {preset} ETH
          </button>
        ))}
      </div>

      {/* ── Custom input ───────────────────────────────────── */}
      <div className="relative mb-4">
        <input
          id="input-eth-amount"
          type="number"
          min="0"
          step="0.01"
          value={ethAmount}
          onChange={(e) => { setEthAmount(e.target.value); onReset(); }}
          disabled={isLoading}
          placeholder="Enter ETH amount"
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/15 text-white
                     placeholder-white/30 focus:outline-none focus:border-cyan-400/50
                     focus:shadow-[0_0_15px_rgba(0,245,255,0.15)] transition-all duration-300
                     disabled:opacity-40 disabled:cursor-not-allowed
                     [&::-webkit-inner-spin-button]:appearance-none
                     [&::-webkit-outer-spin-button]:appearance-none"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-white/40">ETH</span>
      </div>

      {/* ── Estimated CC ───────────────────────────────────── */}
      <div className="bg-white/5 rounded-xl p-3 mb-5 border border-white/10 flex justify-between items-center">
        <span className="text-sm text-white/50">You will receive</span>
        <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          {estimatedCC} CC
        </span>
      </div>

      {/* ── Buy Button / Status ────────────────────────────── */}
      <AnimatePresence mode="wait">
        {txStatus === 'success' ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center"
          >
            <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-green-500/20 border border-green-400/30
                            flex items-center justify-center text-2xl animate-bounce">
              ✅
            </div>
            <p className="text-green-400 font-semibold mb-1">Transaction Successful!</p>
            {txHash && (
              <p className="text-xs text-white/40 font-mono break-all mb-3">
                Tx: {txHash.slice(0, 10)}...{txHash.slice(-8)}
              </p>
            )}
            <button
              onClick={handleNewPurchase}
              id="btn-new-purchase"
              className="px-5 py-2 rounded-xl text-sm font-medium bg-white/10 border border-white/20
                         text-white hover:bg-white/15 transition-all duration-300 cursor-pointer"
            >
              Make Another Purchase
            </button>
          </motion.div>
        ) : (
          <motion.button
            key="buy"
            whileHover={!isLoading ? { scale: 1.02, boxShadow: '0 0 25px rgba(0,245,255,0.3)' } : {}}
            whileTap={!isLoading ? { scale: 0.98 } : {}}
            onClick={handleBuy}
            disabled={isLoading || !ethAmount || parseFloat(ethAmount) <= 0}
            id="btn-buy-coin"
            className="w-full py-3.5 rounded-xl text-base font-semibold
                       bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500
                       bg-[length:200%_auto] animate-gradient-x text-white
                       disabled:opacity-40 disabled:cursor-not-allowed
                       transition-all duration-300 cursor-pointer
                       shadow-[0_0_20px_rgba(0,245,255,0.15)]
                       relative overflow-hidden"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Confirming…
              </span>
            ) : (
              'Buy Creator Coin'
            )}
            {/* Shimmer overlay */}
            {!isLoading && (
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
                               translate-x-[-100%] animate-shimmer" />
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Error message ──────────────────────────────────── */}
      <AnimatePresence>
        {error && txStatus === 'error' && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 text-sm text-red-400 text-center bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
