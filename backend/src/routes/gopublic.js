import { Router } from 'express';
import pool from '../db.js';
import authenticate from '../middleware/auth.js';

const router = Router();

// ─── POST /api/gopublic ──────────────────────────────────────────────
// Submit a creator application to become listed
router.post('/', authenticate, async (req, res) => {
  try {
    const { platform, username, email } = req.body;

    if (!platform || !username || !email) {
      return res.status(400).json({ error: 'Platform, username, and email are required' });
    }

    if (!['youtube', 'instagram'].includes(platform.toLowerCase())) {
      return res.status(400).json({ error: 'Platform must be youtube or instagram' });
    }

    // Insert as a new creator with default coin price
    const result = await pool.query(
      `INSERT INTO creators (name, platform, username, coin_price, popularity)
       VALUES ($1, $2, $3, 0.01, 0)
       RETURNING *`,
      [username, platform.toLowerCase(), username]
    );

    res.status(201).json({
      message: 'Your creator profile has been submitted and listed!',
      creator: result.rows[0],
    });
  } catch (err) {
    console.error('Go public error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
