const Database = require("better-sqlite3");

const db = new Database("subscribers.db");

db.prepare(`
CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL
)
`).run();

module.exports = db;