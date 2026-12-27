CREATE TABLE IF NOT EXISTS scenarios (
  id TEXT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS scenarios_created_at_idx
ON scenarios (created_at DESC);
