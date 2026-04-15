import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Slide-in toast notification for transaction status feedback.
 *
 * @param {'success' | 'error' | 'info'} type
 * @param {string}  message
 * @param {boolean} visible
 * @param {() => void} onClose
 * @param {number}  [duration=5000]  auto-dismiss in ms
 */
export default function TransactionToast({
  type = 'info',
  message,
  visible,
  onClose,
  duration = 5000,
}) {
  const [progress, setProgress] = useState(100);

  // Auto-dismiss timer + progress bar
  useEffect(() => {
    if (!visible) return;
    setProgress(100);

    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining === 0) {
        clearInterval(interval);
        onClose();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [visible, duration, onClose]);

  const styles = {
    success: {
      border: 'border-green-400/30',
      bg: 'bg-green-500/10',
      glow: 'shadow-[0_0_15px_rgba(74,222,128,0.15)]',
      bar: 'bg-green-400',
      icon: '✅',
    },
    error: {
      border: 'border-red-400/30',
      bg: 'bg-red-500/10',
      glow: 'shadow-[0_0_15px_rgba(248,113,113,0.15)]',
      bar: 'bg-red-400',
      icon: '❌',
    },
    info: {
      border: 'border-cyan-400/30',
      bg: 'bg-cyan-500/10',
      glow: 'shadow-[0_0_15px_rgba(0,245,255,0.15)]',
      bar: 'bg-cyan-400',
      icon: 'ℹ️',
    },
  };

  const s = styles[type] || styles.info;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`fixed bottom-6 right-6 z-[100] w-80 rounded-xl overflow-hidden
                      border ${s.border} ${s.bg} ${s.glow} backdrop-blur-xl`}
        >
          <div className="flex items-start gap-3 p-4">
            <span className="text-lg mt-0.5">{s.icon}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white/90 leading-relaxed">{message}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white/40 hover:text-white/70 transition-colors text-lg leading-none cursor-pointer"
              aria-label="Close notification"
            >
              ×
            </button>
          </div>
          {/* Progress bar */}
          <div className="h-0.5 w-full bg-white/5">
            <div
              className={`h-full ${s.bar} transition-all duration-100 ease-linear`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
