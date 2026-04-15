import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import CreatorCard from '../components/CreatorCard';
import { Bookmark, Compass } from 'lucide-react';

export default function WatchlistPage({ onBuyCreator }) {
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWatchlist = useCallback(async () => {
    try {
      const data = await apiFetch('/watchlist');
      setWatchlist(data.watchlist);
    } catch (err) {
      console.error('Watchlist fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchWatchlist(); }, [fetchWatchlist]);

  const handleRemove = async (creatorId) => {
    try {
      await apiFetch(`/watchlist/${creatorId}`, { method: 'DELETE' });
      setWatchlist((prev) => prev.filter((c) => c.id !== creatorId));
    } catch (err) {
      console.error('Remove from watchlist error:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-8 h-8 border-2 border-white/20 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">Watchlist</h1>
      <p className="text-sm text-text-secondary mb-8">Creators you're keeping an eye on</p>

      {watchlist.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {watchlist.map((creator) => (
            <CreatorCard
              key={creator.id}
              creator={creator}
              onBuy={onBuyCreator}
              showRemove
              onRemove={handleRemove}
            />
          ))}
        </div>
      ) : (
        <div className="bg-bg-card border border-border rounded-xl p-12 text-center">
          <Bookmark size={32} className="mx-auto text-text-secondary/30 mb-3" />
          <p className="text-text-secondary mb-3">Your watchlist is empty</p>
          <Link
            to="/app/explore"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium
                       bg-accent text-white hover:bg-accent-light transition-colors"
          >
            <Compass size={16} /> Browse Creators
          </Link>
        </div>
      )}
    </div>
  );
}
