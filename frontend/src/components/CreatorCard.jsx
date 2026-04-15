import { Heart, TrendingUp, TrendingDown } from 'lucide-react';

/**
 * Creator display card — used on Explore and Watchlist pages.
 *
 * Props:
 *  - creator:       { id, name, platform, coin_price, price_change, popularity }
 *  - onBuy:         (creator) => void
 *  - onWatchlist:   (creator) => void
 *  - isWatchlisted: boolean
 *  - showRemove:    boolean — shows a remove button instead of watchlist heart
 *  - onRemove:      (creatorId) => void
 */
export default function CreatorCard({
  creator,
  onBuy,
  onWatchlist,
  isWatchlisted = false,
  showRemove = false,
  onRemove,
}) {
  const priceUp = parseFloat(creator.price_change) >= 0;
  const initials = creator.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);

  return (
    <div className="group bg-bg-card border border-border rounded-xl p-5 hover:border-white/20
                    hover:bg-bg-card-hover transition-all duration-300 hover:-translate-y-0.5">
      {/* ── Top row: avatar + name ──────────────────────── */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent/30 to-purple-500/30
                          flex items-center justify-center text-sm font-semibold text-white/80 border border-white/10">
            {initials}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">{creator.name}</h3>
            <span className="text-xs text-text-secondary capitalize">{creator.platform}</span>
          </div>
        </div>

        {/* Watchlist / Remove */}
        {showRemove ? (
          <button
            onClick={() => onRemove?.(creator.id)}
            className="text-xs text-red-400 hover:text-red-300 transition-colors cursor-pointer px-2 py-1"
          >
            Remove
          </button>
        ) : (
          <button
            onClick={() => onWatchlist?.(creator)}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer
              ${isWatchlisted
                ? 'text-red-400 bg-red-500/10'
                : 'text-text-secondary hover:text-white hover:bg-white/5'
              }`}
            aria-label="Toggle watchlist"
          >
            <Heart size={16} fill={isWatchlisted ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      {/* ── Price + Change ──────────────────────────────── */}
      <div className="flex items-end justify-between mb-3">
        <div>
          <p className="text-xs text-text-secondary mb-0.5">Coin Price</p>
          <p className="text-xl font-bold text-white">{parseFloat(creator.coin_price).toFixed(4)} <span className="text-xs text-text-secondary">ETH</span></p>
        </div>
        <div className={`flex items-center gap-1 text-sm font-medium ${priceUp ? 'text-success' : 'text-danger'}`}>
          {priceUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {priceUp ? '+' : ''}{parseFloat(creator.price_change).toFixed(1)}%
        </div>
      </div>

      {/* ── Popularity bar ──────────────────────────────── */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-text-secondary mb-1">
          <span>Popularity</span>
          <span>{creator.popularity}/100</span>
        </div>
        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent to-purple-400 transition-all duration-500"
            style={{ width: `${creator.popularity}%` }}
          />
        </div>
      </div>

      {/* ── Buy button ─────────────────────────────────── */}
      <button
        onClick={() => onBuy?.(creator)}
        id={`btn-buy-creator-${creator.id}`}
        className="w-full py-2 rounded-lg text-sm font-medium bg-white/5 border border-border
                   text-white hover:bg-accent hover:border-accent transition-all duration-200 cursor-pointer"
      >
        Buy Coin
      </button>
    </div>
  );
}
