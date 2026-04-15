import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import creatorsRoutes from './routes/creators.js';
import watchlistRoutes from './routes/watchlist.js';
import gopublicRoutes from './routes/gopublic.js';
import investmentsRoutes from './routes/investments.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ───────────────────────────────────────────────────────
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'] }));
app.use(express.json());

// ─── Request logging (dev) ───────────────────────────────────────────
app.use((req, res, next) => {
  const timestamp = new Date().toISOString().slice(11, 19);
  console.log(`  ${timestamp}  ${req.method} ${req.path}`);
  next();
});

// ─── Routes ──────────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/creators',    creatorsRoutes);
app.use('/api/watchlist',   watchlistRoutes);
app.use('/api/gopublic',    gopublicRoutes);
app.use('/api/investments', investmentsRoutes);

// ─── Health check ────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Start ───────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n══════════════════════════════════════════');
  console.log('  Creator Coin API');
  console.log(`  Running on http://localhost:${PORT}`);
  console.log('══════════════════════════════════════════\n');
});
