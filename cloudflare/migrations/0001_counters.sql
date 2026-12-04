-- Counters for fillprompt.com in Cloudflare D1 (binding DB). Reached only through the Worker's /api/* routes.

-- "Copied n times": one row per prompt, keyed i:<slug>, v:<slug> or t:<slug>.
CREATE TABLE IF NOT EXISTS copies (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL DEFAULT 0
);

-- MCP usage: one row per day, tool and prompt type. No queries, IPs or client details are stored.
CREATE TABLE IF NOT EXISTS mcp_usage (
  day   TEXT    NOT NULL, -- YYYY-MM-DD, UTC
  tool  TEXT    NOT NULL,
  kind  TEXT    NOT NULL DEFAULT '',
  calls INTEGER NOT NULL DEFAULT 0,
  empty INTEGER NOT NULL DEFAULT 0, -- searches that found nothing
  PRIMARY KEY (day, tool, kind)
);
