import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { truncateAddress } from '../utils/constants';

/**
 * Glassmorphism card that shows the connected wallet address,
 * ETH balance, and CreatorCoin balance.
 * Features a 3D tilt effect on hover.
 */
export default function WalletCard({ account, ethBalance, coinBalance, isConnected }) {
  const cardRef = useRef(null);

  // ── 3D tilt effect on mouse move ─────────────────────────────────
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handleMouseMove = (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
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

  if (!isConnected) return null;

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2 }}
      className="glass-card w-full max-w-md p-6 rounded-2xl transition-transform duration-200 ease-out"
      style={{ transformStyle: 'preserve-3d' }}
    >
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center text-sm font-bold">
          🔗
        </div>
        <div>
          <p className="text-xs text-white/50 uppercase tracking-wider">Connected Wallet</p>
          <p className="text-sm font-mono text-white/90">{truncateAddress(account)}</p>
        </div>
      </div>

      {/* ── Balances ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4">
        {/* ETH Balance */}
        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <p className="text-xs text-white/50 mb-1">ETH Balance</p>
          <p className="text-2xl font-bold text-white">
            {ethBalance}
            <span className="text-sm text-white/40 ml-1">ETH</span>
          </p>
        </div>

        {/* CC Balance */}
        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
          <p className="text-xs text-white/50 mb-1">Creator Coins</p>
          <p className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            {coinBalance}
            <span className="text-sm text-white/40 ml-1">CC</span>
          </p>
        </div>
      </div>

      {/* ── Glow border ────────────────────────────────────── */}
      <div className="absolute inset-0 rounded-2xl border border-white/10
                      bg-gradient-to-br from-cyan-500/5 to-purple-500/5
                      pointer-events-none" />
    </motion.div>
  );
}
