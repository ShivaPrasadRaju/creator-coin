import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../utils/api';
import StatsCard from '../components/StatsCard';
import PriceChart from '../components/PriceChart';
import { DollarSign, Coins, TrendingUp, Wallet } from 'lucide-react';
import { truncateAddress } from '../utils/constants';

export default function DashboardPage({ account, ethBalance, coinBalance, isConnected }) {
  const [stats, setStats] = useState({ totalInvested: '0', totalCoins: '0', count: 0 });
  const [investments, setInvestments] = useState([]);
  const [selectedCreatorId, setSelectedCreatorId] = useState(null);
  const [priceHistory, setPriceHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Fetch investments ───────────────────────────────────────────
  const fetchData = useCallback(async () => {
    try {
      const data = await apiFetch('/investments');
      setInvestments(data.investments);
      setStats(data.stats);

      // Select first creator for chart if available
      if (data.investments.length > 0 && !selectedCreatorId) {
        setSelectedCreatorId(data.investments[0].creator_id);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCreatorId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ── Fetch price history for selected creator ────────────────────
  useEffect(() => {
    if (!selectedCreatorId) return;
    apiFetch(`/creators/${selectedCreatorId}`)
      .then((data) => setPriceHistory(data.priceHistory || []))
      .catch(() => setPriceHistory([]));
  }, [selectedCreatorId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="w-8 h-8 border-2 border-white/20 border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
      <p className="text-sm text-text-secondary mb-8">Your portfolio overview</p>

      {/* ── Wallet Info ─────────────────────────────────────── */}
      {isConnected && (
        <div className="bg-bg-card border border-border rounded-xl p-4 mb-6 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-accent/10 text-accent">
            <Wallet size={18} />
          </div>
          <div>
            <p className="text-xs text-text-secondary">Connected Wallet</p>
            <p className="text-sm font-mono text-white">{truncateAddress(account)}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-text-secondary">ETH Balance</p>
            <p className="text-sm font-semibold text-white">{ethBalance} ETH</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-text-secondary">CC Balance</p>
            <p className="text-sm font-semibold text-accent">{coinBalance} CC</p>
          </div>
        </div>
      )}

      {/* ── Stats Row ──────────────────────────────────────── */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <StatsCard
          label="Total Invested"
          value={`${stats.totalInvested} ETH`}
          icon={DollarSign}
        />
        <StatsCard
          label="Coins Owned"
          value={stats.totalCoins}
          icon={Coins}
        />
        <StatsCard
          label="Transactions"
          value={stats.count.toString()}
          icon={TrendingUp}
        />
      </div>

      {/* ── Price Chart ────────────────────────────────────── */}
      {investments.length > 0 && (
        <div className="mb-8">
          {/* Creator selector */}
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {[...new Map(investments.map((i) => [i.creator_id, i])).values()].map((inv) => (
              <button
                key={inv.creator_id}
                onClick={() => setSelectedCreatorId(inv.creator_id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer
                  ${selectedCreatorId === inv.creator_id
                    ? 'bg-accent/20 text-accent border border-accent/30'
                    : 'bg-bg-card border border-border text-text-secondary hover:text-white'
                  }`}
              >
                {inv.creator_name}
              </button>
            ))}
          </div>
          <PriceChart data={priceHistory} title="Price History" />
        </div>
      )}

      {/* ── Investments Table ─────────────────────────────── */}
      {investments.length > 0 ? (
        <div className="bg-bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-border">
            <h3 className="text-sm font-semibold text-white">Transaction History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-text-secondary">
                  <th className="text-left px-5 py-3 font-medium">Creator</th>
                  <th className="text-left px-5 py-3 font-medium">Platform</th>
                  <th className="text-right px-5 py-3 font-medium">ETH Spent</th>
                  <th className="text-right px-5 py-3 font-medium">Coins</th>
                  <th className="text-right px-5 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {investments.map((inv) => (
                  <tr key={inv.id} className="border-b border-border/50 hover:bg-white/[0.02]">
                    <td className="px-5 py-3 text-white">{inv.creator_name}</td>
                    <td className="px-5 py-3 text-text-secondary capitalize">{inv.platform}</td>
                    <td className="px-5 py-3 text-white text-right">{parseFloat(inv.eth_spent).toFixed(4)}</td>
                    <td className="px-5 py-3 text-accent text-right">{parseFloat(inv.coins_received).toLocaleString()}</td>
                    <td className="px-5 py-3 text-text-secondary text-right">
                      {new Date(inv.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-bg-card border border-border rounded-xl p-12 text-center">
          <Coins size={32} className="mx-auto text-text-secondary/30 mb-3" />
          <p className="text-text-secondary mb-1">No investments yet</p>
          <p className="text-xs text-text-secondary/60">
            Head to the Explore page to find creators and buy their coins.
          </p>
        </div>
      )}
    </div>
  );
}
