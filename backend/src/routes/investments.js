import { Router } from 'express';
import pool from '../db.js';
import authenticate from '../middleware/auth.js';

const router = Router();

// ─── GET /api/investments ────────────────────────────────────────────
// Returns the current user's investment portfolio
router.get('/', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT i.*, c.name AS creator_name, c.platform, c.coin_price, c.price_change
       FROM investments i
       JOIN creators c ON c.id = i.creator_id
       WHERE i.user_id = $1
       ORDER BY i.created_at DESC`,
      [req.user.id]
    );

    // Aggregate stats
    const investments = result.rows;
    const totalInvested = investments.reduce((sum, inv) => sum + parseFloat(inv.eth_spent), 0);
    const totalCoins = investments.reduce((sum, inv) => sum + parseFloat(inv.coins_received), 0);

    res.json({
      investments,
      stats: {
        totalInvested: totalInvested.toFixed(4),
        totalCoins: totalCoins.toLocaleString(),
        count: investments.length,
      },
    });
  } catch (err) {
    console.error('Investments error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── POST /api/investments ───────────────────────────────────────────
// Record a new investment (called after blockchain tx confirms)
router.post('/', authenticate, async (req, res) => {
  try {
    const { creatorId, ethSpent, coinsReceived, txHash } = req.body;

    if (!creatorId || !ethSpent || !coinsReceived) {
      return res.status(400).json({ error: 'creatorId, ethSpent, and coinsReceived are required' });
    }

    const result = await pool.query(
      `INSERT INTO investments (user_id, creator_id, eth_spent, coins_received, tx_hash)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, creatorId, ethSpent, coinsReceived, txHash || null]
    );

    res.status(201).json({ investment: result.rows[0] });
  } catch (err) {
    console.error('Record investment error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
