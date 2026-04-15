-- ═══════════════════════════════════════════════════════════════
-- Creator Coin — Database Schema
-- Run:  psql -d creator_coin -f src/schema.sql
-- ═══════════════════════════════════════════════════════════════

-- Users (email + password auth)
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password      VARCHAR(255) NOT NULL,
  wallet_address VARCHAR(42),
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Creators (listed creators with coin data)
CREATE TABLE IF NOT EXISTS creators (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(255) NOT NULL,
  platform      VARCHAR(50) NOT NULL CHECK (platform IN ('youtube', 'instagram')),
  username      VARCHAR(255) NOT NULL,
  avatar_url    TEXT,
  coin_price    DECIMAL(18,6) DEFAULT 0.01,
  price_change  DECIMAL(8,2) DEFAULT 0.00,
  popularity    INT DEFAULT 0 CHECK (popularity BETWEEN 0 AND 100),
  is_trending   BOOLEAN DEFAULT FALSE,
  listed_at     TIMESTAMP DEFAULT NOW()
);

-- Watchlist (user ↔ creator)
CREATE TABLE IF NOT EXISTS watchlist (
  id            SERIAL PRIMARY KEY,
  user_id       INT REFERENCES users(id) ON DELETE CASCADE,
  creator_id    INT REFERENCES creators(id) ON DELETE CASCADE,
  added_at      TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, creator_id)
);

-- Investments (track user purchases)
CREATE TABLE IF NOT EXISTS investments (
  id              SERIAL PRIMARY KEY,
  user_id         INT REFERENCES users(id) ON DELETE CASCADE,
  creator_id      INT REFERENCES creators(id),
  eth_spent       DECIMAL(18,8) NOT NULL,
  coins_received  DECIMAL(18,0) NOT NULL,
  tx_hash         VARCHAR(66),
  created_at      TIMESTAMP DEFAULT NOW()
);

-- Price history (for charts)
CREATE TABLE IF NOT EXISTS price_history (
  id            SERIAL PRIMARY KEY,
  creator_id    INT REFERENCES creators(id) ON DELETE CASCADE,
  price         DECIMAL(18,6) NOT NULL,
  recorded_at   TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_watchlist_user    ON watchlist(user_id);
CREATE INDEX IF NOT EXISTS idx_investments_user  ON investments(user_id);
CREATE INDEX IF NOT EXISTS idx_price_history_creator ON price_history(creator_id);
CREATE INDEX IF NOT EXISTS idx_creators_trending ON creators(is_trending);
