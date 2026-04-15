import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart,
} from 'recharts';

const RANGES = [
  { label: '7D',  days: 7 },
  { label: '30D', days: 30 },
  { label: 'All', days: null },
];

/**
 * Price chart using Recharts.
 *
 * Props:
 *  - data: [{ price: number, recorded_at: string }]
 *  - title: string
 */
export default function PriceChart({ data = [], title = 'Price History' }) {
  const [range, setRange] = useState('30D');

  // Filter data by range
  const filteredData = (() => {
    const selected = RANGES.find((r) => r.label === range);
    if (!selected?.days || data.length === 0) return data;

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - selected.days);

    return data.filter((d) => new Date(d.recorded_at) >= cutoff);
  })();

  // Format for chart
  const chartData = filteredData.map((d) => ({
    date: new Date(d.recorded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    price: parseFloat(d.price),
  }));

  // Custom tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-bg-card border border-border rounded-lg px-3 py-2 text-xs">
        <p className="text-text-secondary">{payload[0]?.payload?.date}</p>
        <p className="text-white font-semibold">{payload[0]?.value?.toFixed(6)} ETH</p>
      </div>
    );
  };

  if (data.length === 0) {
    return (
      <div className="bg-bg-card border border-border rounded-xl p-6 text-center">
        <p className="text-text-secondary text-sm">No price history available</p>
      </div>
    );
  }

  return (
    <div className="bg-bg-card border border-border rounded-xl p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <div className="flex gap-1">
          {RANGES.map((r) => (
            <button
              key={r.label}
              onClick={() => setRange(r.label)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer
                ${range === r.label
                  ? 'bg-accent/20 text-accent'
                  : 'text-text-secondary hover:text-white hover:bg-white/5'
                }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#888' }}
            interval="preserveStartEnd"
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#888' }}
            tickFormatter={(v) => v.toFixed(3)}
            width={50}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="price"
            stroke="#7c3aed"
            strokeWidth={2}
            fill="url(#priceGradient)"
            dot={false}
            activeDot={{ r: 4, fill: '#7c3aed', stroke: '#fff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
