-- WITRON API · D1 表结构
-- 用法：npx wrangler d1 execute witron --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS kv (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inquiries (
  id      TEXT PRIMARY KEY,
  ts      INTEGER NOT NULL,
  name    TEXT NOT NULL,
  company TEXT,
  email   TEXT NOT NULL,
  phone   TEXT,
  pn      TEXT,
  message TEXT,
  page    TEXT,
  status  TEXT DEFAULT 'new'
);

CREATE INDEX IF NOT EXISTS idx_inquiries_ts ON inquiries(ts DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);

CREATE TABLE IF NOT EXISTS hits (
  id      TEXT PRIMARY KEY,
  ts      INTEGER NOT NULL,
  ip      TEXT,
  country TEXT,
  page    TEXT,
  ref     TEXT,
  ua      TEXT,
  stay    INTEGER
);

CREATE INDEX IF NOT EXISTS idx_hits_ts ON hits(ts DESC);
CREATE INDEX IF NOT EXISTS idx_hits_ip ON hits(ip);
