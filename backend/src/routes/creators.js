import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// ─── GET /api/creators ───────────────────────────────────────────────
// Query params: ?trending=true | ?new=true | (default: all)
router.get('/', async (req, res) => {
  try {
    const { trending, new: isNew } = req.query;
    let query = 'SELECT * FROM creators';
    let orderBy = ' ORDER BY popularity DESC';

    if (trending === 'true') {
      query += ' WHERE is_trending = true';
    } else if (isNew === 'true') {
      orderBy = ' ORDER BY listed_at DESC LIMIT 8';
    }

    const result = await pool.query(query + orderBy);
    res.json({ creators: result.rows });
  } catch (err) {
    console.error('Creators list error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ─── GET /api/creators/:id ───────────────────────────────────────────
// Returns creator + price history for charts
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const creatorResult = await pool.query('SELECT * FROM creators WHERE id = $1', [id]);
    if (creatorResult.rows.length === 0) {
      return res.status(404).json({ error: 'Creator not found' });
    }

    const historyResult = await pool.query(
      'SELECT price, recorded_at FROM price_history WHERE creator_id = $1 ORDER BY recorded_at ASC',
      [id]
    );

    res.json({
      creator: creatorResult.rows[0],
      priceHistory: historyResult.rows,
    });
  } catch (err) {
    console.error('Creator detail error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
