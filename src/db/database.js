// ─────────────────────────────────────────────────────────
//  DATABASE SETUP (SQLite via better-sqlite3)
// ─────────────────────────────────────────────────────────
//  Creates an on-disk SQLite database with three tables:
//    • leads        – workflow audit form submissions
//    • tickets      – help desk support tickets
//    • ticket_replies – admin replies to tickets

const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, '..', '..', 'apexops.db');
const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');

// ── Create tables if they don't exist ──────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid        TEXT    NOT NULL UNIQUE,
    name        TEXT    NOT NULL,
    email       TEXT    NOT NULL,
    company_size TEXT   NOT NULL,
    bottleneck  TEXT    NOT NULL,
    status      TEXT    NOT NULL DEFAULT 'new',
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid        TEXT    NOT NULL UNIQUE,
    name        TEXT    NOT NULL,
    email       TEXT    NOT NULL,
    subject     TEXT    NOT NULL,
    message     TEXT    NOT NULL,
    status      TEXT    NOT NULL DEFAULT 'open',
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS ticket_replies (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_uuid TEXT    NOT NULL,
    sender      TEXT    NOT NULL DEFAULT 'admin',
    message     TEXT    NOT NULL,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (ticket_uuid) REFERENCES tickets(uuid)
  );
`);

module.exports = db;
