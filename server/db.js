// ── SQLite Database Initialization (sql.js — pure JS, no native deps) ─────────
import initSqlJs from "sql.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "kickday.db");

let db = null;

/**
 * Initialize the database. Must be called once before any queries.
 * Returns the db instance.
 */
export async function initDB() {
  const SQL = await initSqlJs();

  // Load existing database file if it exists, otherwise create a new one
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id                          TEXT PRIMARY KEY,
      username                    TEXT UNIQUE NOT NULL,
      email                       TEXT UNIQUE NOT NULL,
      password_hash               TEXT NOT NULL,
      display_name                TEXT DEFAULT '',
      photo_url                   TEXT DEFAULT NULL,
      banner_url                  TEXT DEFAULT '',
      bio                         TEXT DEFAULT '',
      pronouns                    TEXT DEFAULT '',
      timezone                    TEXT DEFAULT 'UTC',
      social_links                TEXT DEFAULT '{}',
      xp                          INTEGER DEFAULT 0,
      level                       INTEGER DEFAULT 1,
      streak                      INTEGER DEFAULT 0,
      best_streak                 INTEGER DEFAULT 0,
      missed_days                 INTEGER DEFAULT 0,
      warned                      INTEGER DEFAULT 0,
      kick_status                 TEXT DEFAULT 'ok',
      kicked_from_room            INTEGER DEFAULT 0,
      proofs_count                INTEGER DEFAULT 0,
      completed_rooms             INTEGER DEFAULT 0,
      joined_rooms                INTEGER DEFAULT 0,
      join_timestamp              TEXT DEFAULT NULL,
      consistency_score           INTEGER DEFAULT 0,
      near_miss_count             INTEGER DEFAULT 0,
      league                      TEXT DEFAULT 'bronze',
      grace_active                INTEGER DEFAULT 0,
      grace_start_date            TEXT DEFAULT NULL,
      grace_days_total            INTEGER DEFAULT 0,
      total_grace_used            INTEGER DEFAULT 0,
      last_submit_date            TEXT DEFAULT NULL,
      vulture_claimed             TEXT DEFAULT NULL,
      onboarding_complete         INTEGER DEFAULT 0,
      onboarding_questions_complete INTEGER DEFAULT 0,
      niche                       TEXT DEFAULT '',
      age_range                   TEXT DEFAULT '',
      room_joined_at              TEXT DEFAULT NULL,
      onboard_bonus_awarded       INTEGER DEFAULT 0,
      safety_accepted             TEXT DEFAULT NULL,
      invite_code                 TEXT DEFAULT '',
      invites_count               INTEGER DEFAULT 0,
      burned_at                   TEXT DEFAULT NULL,
      premium                     INTEGER DEFAULT 0,
      is_admin                    INTEGER DEFAULT 0,
      is_banned                   INTEGER DEFAULT 0,
      is_suspended                INTEGER DEFAULT 0,
      suspension_end              TEXT DEFAULT NULL,
      suspend_reason              TEXT DEFAULT NULL,
      following                   TEXT DEFAULT '[]',
      created_at                  TEXT NOT NULL,
      last_seen_at                TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS rooms (
      id              TEXT PRIMARY KEY,
      name            TEXT NOT NULL,
      icon            TEXT DEFAULT 'bolt',
      goal            TEXT DEFAULT '',
      niche           TEXT DEFAULT 'general',
      age_range       TEXT DEFAULT NULL,
      tags            TEXT DEFAULT '[]',
      max_members     INTEGER DEFAULT 8,
      member_count    INTEGER DEFAULT 0,
      elite           INTEGER DEFAULT 0,
      days            INTEGER DEFAULT 30,
      creator_uid     TEXT DEFAULT NULL,
      created_at      TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS room_members (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      room_id   TEXT NOT NULL,
      user_id   TEXT NOT NULL,
      joined_at TEXT NOT NULL,
      UNIQUE(room_id, user_id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS proofs (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      room_id     TEXT DEFAULT NULL,
      date_key    TEXT NOT NULL,
      image_url   TEXT DEFAULT NULL,
      link        TEXT DEFAULT NULL,
      note        TEXT DEFAULT '',
      gesture     TEXT DEFAULT NULL,
      streak      INTEGER DEFAULT 0,
      xp_earned   INTEGER DEFAULT 0,
      ai_verdict  TEXT DEFAULT NULL,
      votes       TEXT DEFAULT '{}',
      user_name   TEXT DEFAULT '',
      user_photo  TEXT DEFAULT NULL,
      created_at  TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      type        TEXT NOT NULL,
      data        TEXT DEFAULT '{}',
      read        INTEGER DEFAULT 0,
      created_at  TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS follows (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      follower_id   TEXT NOT NULL,
      following_id  TEXT NOT NULL,
      created_at    TEXT NOT NULL,
      UNIQUE(follower_id, following_id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS challenges (
      id              TEXT PRIMARY KEY,
      from_uid        TEXT NOT NULL,
      to_uid          TEXT NOT NULL,
      duration_days   INTEGER DEFAULT 7,
      stakes          TEXT DEFAULT '',
      message         TEXT DEFAULT '',
      status          TEXT DEFAULT 'pending',
      created_at      TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS close_friends (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     TEXT NOT NULL,
      friend_id   TEXT NOT NULL,
      created_at  TEXT NOT NULL,
      UNIQUE(user_id, friend_id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS close_friend_requests (
      id          TEXT PRIMARY KEY,
      from_id     TEXT NOT NULL,
      to_id       TEXT NOT NULL,
      status      TEXT DEFAULT 'pending',
      created_at  TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS referrals (
      id              TEXT PRIMARY KEY,
      inviter_id      TEXT NOT NULL,
      invitee_id      TEXT NOT NULL,
      xp_bonus        INTEGER DEFAULT 0,
      milestone_bonus INTEGER DEFAULT 0,
      created_at      TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS freeze_tokens (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL,
      used        INTEGER DEFAULT 0,
      created_at  TEXT NOT NULL,
      used_at     TEXT DEFAULT NULL
    )
  `);

  // Save the initial schema to disk
  saveDB();

  console.log("  ✅ Database initialized");
  return db;
}

/**
 * Persist the in-memory database to disk.
 * Call this after every write operation.
 */
export function saveDB() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

/**
 * Wrapper: run a SQL statement (INSERT/UPDATE/DELETE) with parameters.
 */
export function run(sql, params = []) {
  db.run(sql, params);
  saveDB();
}

/**
 * Wrapper: get a single row from a SELECT query.
 * Returns an object with column names as keys, or null if no row found.
 */
export function get(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  if (stmt.step()) {
    const row = stmt.getAsObject();
    stmt.free();
    return row;
  }
  stmt.free();
  return null;
}

/**
 * Wrapper: get all rows from a SELECT query.
 * Returns an array of objects.
 */
export function all(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function getDB() { return db; }
