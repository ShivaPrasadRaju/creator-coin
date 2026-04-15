import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../utils/api';
import CreatorCard from '../components/CreatorCard';
import { Search } from 'lucide-react';

export default function ExplorePage({ signer, onBuyCreator }) {
  const [trending, setTrending] = useState([]);
  const [newlyListed, setNewlyListed] = useState([]);
  const [watchlistIds, setWatchlistIds] = useState(new Set());
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // ── Fetch data ──────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    try {
      const [trendingRes, newRes, watchRes] = await Promise.all([
        apiFetch('/creators?trending=true'),
        apiFetch('/creators?new=true'),
        apiFetch('/watchlist').catch(() => ({ watchlist: [] })),
      ]);
      setTrending(trendingRes.creators);
      setNewlyListed(newRes.creators);
      setWatchlistIds(new Set(watchRes.watchlist.map((w) => w.id)));
    } catch (err) {
      console.error('Failed to load creators:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── Watchlist toggle ────────────────────────────────────────────
  const toggleWatchlist = async (creator) => {
    try {
      if (watchlistIds.has(creator.id)) {
        await apiFetch(`/watchlist/${creator.id}`, { method: 'DELETE' });
        setWatchlistIds((prev) => { const s = new Set(prev); s.delete(creator.id); return s; });
      } else {
        await apiFetch('/watchlist', { method: 'POST', body: { creatorId: creator.id } });
        setWatchlistIds((prev) => new Set(prev).add(creator.id));
      }
    } catch (err) {
      console.error('Watchlist toggle error:', err);
    }
  };

  // ── Filter by search ───────────────────────────────────────────
  const filterBySearch = (list) => {
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter(
      (c) => c.name.toLowerCase().includes(q) || c.platform.toLowerCase().includes(q)
    );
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
      {/* ── Header + Search ────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Explore Creators</h1>
          <p className="text-sm text-text-secondary mt-1">Discover and invest in top creators</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search creators…"
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-bg-card border border-border text-sm text-white
                       placeholder-text-secondary/40 focus:outline-none focus:border-accent transition-colors"
          />
        </div>
      </div>

      {/* ── Trending ───────────────────────────────────────── */}
      {filterBySearch(trending).length > 0 && (
        <section className="mb-12">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            🔥 Trending
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filterBySearch(trending).map((creator) => (
              <CreatorCard
                key={creator.id}
                creator={creator}
                isWatchlisted={watchlistIds.has(creator.id)}
                onBuy={onBuyCreator}
                onWatchlist={toggleWatchlist}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── Newly Listed ───────────────────────────────────── */}
      {filterBySearch(newlyListed).length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            ✨ Newly Listed
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filterBySearch(newlyListed).map((creator) => (
              <CreatorCard
                key={creator.id}
                creator={creator}
                isWatchlisted={watchlistIds.has(creator.id)}
                onBuy={onBuyCreator}
                onWatchlist={toggleWatchlist}
              />
            ))}
          </div>
        </section>
      )}

      {/* ── Empty state ────────────────────────────────────── */}
      {filterBySearch(trending).length === 0 && filterBySearch(newlyListed).length === 0 && (
        <div className="text-center py-20">
          <p className="text-text-secondary">No creators found</p>
        </div>
      )}
    </div>
  );
}
