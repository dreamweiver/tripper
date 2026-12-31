CREATE TABLE IF NOT EXISTS trips (
  user_id    text        NOT NULL,
  id         text        NOT NULL,
  data       jsonb,
  updated_at timestamptz NOT NULL,
  PRIMARY KEY (user_id, id)
);
