import { TrendingUp, TrendingDown } from 'lucide-react';

/**
 * Simple stat display card for the Dashboard.
 *
 * Props:
 *  - label: string (e.g. "Total Invested")
 *  - value: string (e.g. "2.5 ETH")
 *  - trend: number (e.g. +5.2  or  -1.3), optional
 *  - icon:  Lucide icon component, optional
 */
export default function StatsCard({ label, value, trend, icon: Icon }) {
  const hasTrend = trend !== undefined && trend !== null;
  const isUp = hasTrend && trend >= 0;

  return (
    <div className="bg-bg-card border border-border rounded-xl p-5 hover:border-white/20
                    transition-colors duration-200">
      <div className="flex items-start justify-between mb-3">
        <p className="text-sm text-text-secondary">{label}</p>
        {Icon && (
          <div className="p-1.5 rounded-lg bg-accent/10 text-accent">
            <Icon size={16} />
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-white mb-1">{value}</p>
      {hasTrend && (
        <div className={`flex items-center gap-1 text-sm ${isUp ? 'text-success' : 'text-danger'}`}>
          {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          <span>{isUp ? '+' : ''}{trend.toFixed(1)}%</span>
        </div>
      )}
    </div>
  );
}
