// ─────────────────────────────────────────────────────────
//  DATABASE SETUP (Built-in node:sqlite)
// ─────────────────────────────────────────────────────────
//  Uses Node's built-in SQLite module (zero native build
//  needed, compatible with Node 24/26 & Vercel).
//  On Vercel, uses /tmp because the deployment root is read-only.

const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const DB_PATH = process.env.VERCEL
  ? '/tmp/apexops.db'
  : path.join(__dirname, '..', '..', 'apexops.db');

const db = new DatabaseSync(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.exec('PRAGMA journal_mode = WAL;');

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
