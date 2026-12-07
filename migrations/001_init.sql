CREATE TABLE IF NOT EXISTS tasks (
  id          UUID PRIMARY KEY,
  owner_login VARCHAR(255) NOT NULL,
  title       VARCHAR(200) NOT NULL,
  done        BOOLEAN NOT NULL DEFAULT FALSE,
  run_id      VARCHAR(64) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  seq         BIGSERIAL UNIQUE
);
CREATE INDEX IF NOT EXISTS idx_tasks_owner_run ON tasks (owner_login, run_id);
