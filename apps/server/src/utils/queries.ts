import db from "../database";

export const getRoomId = db.prepare("SELECT * FROM rooms WHERE id = ?");

export const insertQuery = db.prepare(
  `INSERT OR IGNORE INTO scores (room_id, player_id, round_number, score, guess) VALUES (?, ?, ?, ?, ?)`,
);

export const getExistingScore = db.prepare(
  "SELECT score FROM scores WHERE room_id = ? AND player_id = ? AND round_number = ?",
);

export const getPlayerRow = db.prepare(
  "SELECT player_id FROM players WHERE room_id = ? AND player_id = ?",
);

export const getPlayerScore = db.prepare(
  `SELECT
     p.public_id,
     p.name,
     COALESCE(SUM(CASE WHEN s.round_number = ? THEN s.score ELSE 0 END), 0) AS score,
     MAX(CASE WHEN s.round_number = ? THEN s.guess END) AS guess,
     COALESCE(SUM(s.score), 0) AS total_score
   FROM players p
   LEFT JOIN scores s
     ON s.room_id = p.room_id
    AND s.player_id = p.player_id
    AND s.round_number <= ?
   WHERE p.room_id = ?
   GROUP BY p.id
   ORDER BY total_score DESC, p.id ASC`,
);

export const getPlayerIsHost = db.prepare(
  "SELECT public_id, name, is_host FROM players WHERE room_id = ? ORDER BY id",
);

export const getPlayerFinalScore = db.prepare(
  "SELECT p.public_id, p.name, COALESCE(SUM(s.score), 0) AS total_score FROM players p LEFT JOIN scores s ON s.room_id = p.room_id AND s.player_id = p.player_id WHERE p.room_id = ? GROUP BY p.player_id, p.public_id, p.name ORDER BY total_score DESC, p.id ASC",
);

export const getPlayerWithRoom = db.prepare(
  "SELECT players.is_host, rooms.id, rooms.color_sequence, rooms.max_players, rooms.status, rooms.started_at, rooms.created_at FROM players JOIN rooms ON players.room_id = rooms.id WHERE players.room_id = ? AND players.player_id = ?",
);
export const insertRoom = db.prepare(
  "INSERT INTO rooms (id, color_sequence, max_players) values (?, ?, ?)",
);
export const insertPlayer = db.prepare(
  "INSERT INTO players (player_id, public_id, room_id, is_host, name) values (?, ?, ?, ?, ?)",
);

export const renamePlayer = db.prepare(
  "UPDATE players SET name = ? WHERE room_id = ? AND player_id = ?",
);

export const roomCapacity = db.prepare(
  "SELECT COUNT(*) as count FROM players WHERE room_id = ?",
);

export const changeRoomStatus = db.prepare(
  "UPDATE rooms SET status = ?, started_at = datetime('now', ?) WHERE id = ?",
);

// completion.ts
// find how many submitted scores done by different player_id for this room_id
export const scoreCountQuery = db.prepare(
  "SELECT COUNT(DISTINCT player_id) AS player_count FROM scores WHERE room_id = ? AND (? IS NULL OR round_number = ?)",
);

export const playerCountQuery = db.prepare(
  "SELECT COUNT(*) as count FROM players WHERE room_id = ?",
);

export const expireRoom = db.prepare(
  "UPDATE rooms SET status = 'expired' WHERE id = ? AND status != 'expired'",
);

export const getPlayerTotal = db.prepare(
  `SELECT COALESCE(SUM(s.score), 0) AS total_score
  FROM players p
  LEFT JOIN scores s
    ON s.room_id = p.room_id AND s.player_id = p.player_id
  WHERE p.room_id = ? AND p.public_id = ?
  GROUP BY p.id`,
);
