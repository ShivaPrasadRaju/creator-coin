import { Router } from 'express';
import pool from '../db.js';
import authenticate from '../middleware/auth.js';

const router = Router();

// All watchlist routes require authentication
router.use(authenticate);

// ─── GET /api/watchlist ──────────────────────────────────────────────
// Returns the current user's watchlisted creators
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT c.*, w.added_at AS watchlisted_at
       FROM watchlist w
       JOIN creators c ON c.id = w.creator_id
       WHERE w.user_id = $1
       ORDER BY w.added_at DESC`,
      [req.user.id]
    );
    res.json({ watchlist: result.rows });
  } catch (err) {
    console.error('Watchlist fetch error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── POST /api/watchlist ─────────────────────────────────────────────
// Add a creator to the watchlist
router.post('/', async (req, res) => {
  try {
    const { creatorId } = req.body;
    if (!creatorId) {
      return res.status(400).json({ error: 'creatorId is required' });
    }

    await pool.query(
      'INSERT INTO watchlist (user_id, creator_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.user.id, creatorId]
    );

    res.status(201).json({ message: 'Added to watchlist' });
  } catch (err) {
    console.error('Watchlist add error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── DELETE /api/watchlist/:creatorId ─────────────────────────────────
// Remove a creator from the watchlist
router.delete('/:creatorId', async (req, res) => {
  try {
    const { creatorId } = req.params;

    await pool.query(
      'DELETE FROM watchlist WHERE user_id = $1 AND creator_id = $2',
      [req.user.id, creatorId]
    );

    res.json({ message: 'Removed from watchlist' });
  } catch (err) {
    console.error('Watchlist remove error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
