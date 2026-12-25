-- Migration number: 0001 	 2026-12-25T11:32:31.636Z
CREATE TABLE IF NOT EXISTS rooms (
  id TEXT PRIMARY KEY,
  color_sequence TEXT NOT NULL,
  max_players INTEGER DEFAULT 2,
  status TEXT CHECK(status IN ('waiting', 'active', 'expired')) DEFAULT 'waiting',
  started_at TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id TEXT NOT NULL,
  player_id TEXT NOT NULL,
  round_number INTEGER NOT NULL,
  score INTEGER NOT NULL,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id TEXT NOT NULL,
  public_id TEXT NOT NULL UNIQUE,
  room_id TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT 'Player',
  is_host INTEGER NOT NULL CHECK (is_host IN (0, 1)),
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(player_id, room_id),
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_scores_unique
  ON scores(room_id, player_id, round_number);

CREATE INDEX IF NOT EXISTS idx_players_room
  ON players(room_id);