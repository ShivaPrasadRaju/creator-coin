import { motion } from 'framer-motion';

/**
 * Hero section with animated title, subtitle, and a 3D spinning coin.
 */
export default function Hero() {
  return (
    <section className="relative flex flex-col items-center justify-center text-center pt-32 pb-16 px-4">
      {/* ── 3D Spinning Coin ─────────────────────────────────── */}
      <motion.div
        initial={{ scale: 0, rotateY: 0 }}
        animate={{ scale: 1, rotateY: 360 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="mb-8"
      >
        <div className="coin-container">
          <div className="coin">
            <div className="coin-face coin-front">
              <span>CC</span>
            </div>
            <div className="coin-face coin-back">
              <span>✦</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Title ─────────────────────────────────────────────── */}
      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="text-5xl sm:text-7xl font-extrabold leading-tight mb-4"
      >
        <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent
                         animate-gradient-x bg-[length:200%_auto]">
          Creator Coin
        </span>
      </motion.h1>

      {/* ── Subtitle ──────────────────────────────────────────── */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="text-lg sm:text-xl text-white/60 max-w-xl leading-relaxed"
      >
        The decentralised creator economy.
        <br />
        Buy <span className="text-cyan-400 font-semibold">CC</span> tokens with ETH and support your favourite creators.
      </motion.p>

      {/* ── Decorative glow ───────────────────────────────────── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]
                      bg-gradient-radial from-cyan-500/10 via-purple-500/5 to-transparent rounded-full
                      blur-3xl pointer-events-none" />
    </section>
  );
}
