const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../database/linklock.db');
const db = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS links (
    id TEXT PRIMARY KEY,
    original_url TEXT NOT NULL,
    challenge_type TEXT NOT NULL,
    challenge_data TEXT NOT NULL,
    created_at INTEGER DEFAULT (strftime('%s', 'now')),
    creator_ip TEXT,
    views INTEGER DEFAULT 0,
    successful_unlocks INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    link_id TEXT NOT NULL,
    success INTEGER NOT NULL,
    time_spent INTEGER,
    attempted_at INTEGER DEFAULT (strftime('%s', 'now')),
    ip_address TEXT,
    FOREIGN KEY (link_id) REFERENCES links(id)
  );

  CREATE INDEX IF NOT EXISTS idx_links_created ON links(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_attempts_link ON attempts(link_id);
`);

// Prepared statements
const statements = {
  createLink: db.prepare(`
    INSERT INTO links (id, original_url, challenge_type, challenge_data, creator_ip)
    VALUES (?, ?, ?, ?, ?)
  `),

  getLink: db.prepare(`
    SELECT * FROM links WHERE id = ?
  `),

  incrementViews: db.prepare(`
    UPDATE links SET views = views + 1 WHERE id = ?
  `),

  incrementUnlocks: db.prepare(`
    UPDATE links SET successful_unlocks = successful_unlocks + 1 WHERE id = ?
  `),

  recordAttempt: db.prepare(`
    INSERT INTO attempts (link_id, success, time_spent, ip_address)
    VALUES (?, ?, ?, ?)
  `),

  getLinkStats: db.prepare(`
    SELECT
      l.*,
      COUNT(a.id) as total_attempts,
      AVG(CASE WHEN a.success = 1 THEN a.time_spent END) as avg_unlock_time
    FROM links l
    LEFT JOIN attempts a ON l.id = a.link_id
    WHERE l.id = ?
    GROUP BY l.id
  `),

  getTopLinks: db.prepare(`
    SELECT id, challenge_type, views, successful_unlocks, created_at
    FROM links
    ORDER BY views DESC
    LIMIT ?
  `)
};

module.exports = {
  db,
  statements
};
