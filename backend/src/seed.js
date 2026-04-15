// ─── Seed Script ──────────────────────────────────────────────────────
// Populates creators and price history with sample data.
// Run:  npm run seed
// ──────────────────────────────────────────────────────────────────────
import dotenv from 'dotenv';
import pool from './db.js';

dotenv.config();

const CREATORS = [
  { name: 'Alex Rivera',      platform: 'youtube',   username: 'alexrivera',      coinPrice: 0.042, popularity: 92, isTrending: true,  priceChange: 5.2 },
  { name: 'Sophia Chen',      platform: 'youtube',   username: 'sophiachen',      coinPrice: 0.035, popularity: 88, isTrending: true,  priceChange: 3.8 },
  { name: 'Marcus Johnson',   platform: 'instagram', username: 'marcusj',         coinPrice: 0.028, popularity: 85, isTrending: true,  priceChange: -1.4 },
  { name: 'Priya Sharma',     platform: 'youtube',   username: 'priyasharma',     coinPrice: 0.051, popularity: 95, isTrending: true,  priceChange: 8.1 },
  { name: 'Jake Williams',    platform: 'instagram', username: 'jakewilliams',    coinPrice: 0.019, popularity: 72, isTrending: false, priceChange: 2.3 },
  { name: 'Emma Davis',       platform: 'youtube',   username: 'emmadavis',       coinPrice: 0.033, popularity: 81, isTrending: false, priceChange: -0.7 },
  { name: 'Carlos Martinez',  platform: 'instagram', username: 'carlosmartinez',  coinPrice: 0.015, popularity: 67, isTrending: false, priceChange: 1.9 },
  { name: 'Aisha Patel',      platform: 'youtube',   username: 'aishapatel',      coinPrice: 0.022, popularity: 74, isTrending: false, priceChange: 4.5 },
  { name: 'Ryan Kim',         platform: 'instagram', username: 'ryankim',         coinPrice: 0.012, popularity: 58, isTrending: false, priceChange: -2.1 },
  { name: 'Luna Zhang',       platform: 'youtube',   username: 'lunazhang',       coinPrice: 0.008, popularity: 45, isTrending: false, priceChange: 0.3 },
  { name: 'Olivia Brown',     platform: 'instagram', username: 'oliviabrown',     coinPrice: 0.006, popularity: 38, isTrending: false, priceChange: 12.5 },
  { name: 'Ethan Moore',      platform: 'youtube',   username: 'ethanmoore',      coinPrice: 0.004, popularity: 25, isTrending: false, priceChange: -3.2 },
];

// Generate mock price history (30 data points per creator)
function generatePriceHistory(basePrice) {
  const history = [];
  let price = basePrice * 0.6; // start lower
  const now = Date.now();
  const dayMs = 86400000;

  for (let i = 30; i >= 0; i--) {
    // Random walk with slight upward bias
    const change = (Math.random() - 0.45) * basePrice * 0.15;
    price = Math.max(0.001, price + change);
    history.push({
      price: parseFloat(price.toFixed(6)),
      recordedAt: new Date(now - i * dayMs),
    });
  }
  // Ensure the last entry matches the current coin price
  history[history.length - 1].price = basePrice;
  return history;
}

async function seed() {
  console.log('🌱 Seeding database...\n');

  // Clear existing data
  await pool.query('DELETE FROM price_history');
  await pool.query('DELETE FROM investments');
  await pool.query('DELETE FROM watchlist');
  await pool.query('DELETE FROM creators');
  console.log('  ✓ Cleared existing data');

  // Insert creators
  for (const c of CREATORS) {
    const result = await pool.query(
      `INSERT INTO creators (name, platform, username, coin_price, price_change, popularity, is_trending)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [c.name, c.platform, c.username, c.coinPrice, c.priceChange, c.popularity, c.isTrending]
    );

    const creatorId = result.rows[0].id;

    // Insert price history
    const history = generatePriceHistory(c.coinPrice);
    for (const h of history) {
      await pool.query(
        'INSERT INTO price_history (creator_id, price, recorded_at) VALUES ($1, $2, $3)',
        [creatorId, h.price, h.recordedAt]
      );
    }

    console.log(`  ✓ ${c.name} (${c.platform}) — ${history.length} price points`);
  }

  console.log(`\n✅ Seeded ${CREATORS.length} creators with price history.\n`);
  await pool.end();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
