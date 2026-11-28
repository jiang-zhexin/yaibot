CREATE TABLE inlines (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('article', 'gif', 'photo', 'sticker', 'audio')),
  title TEXT,
  description TEXT,
  entities TEXT CHECK (
    CASE
      WHEN entities IS NULL THEN 1
      WHEN json_valid(entities) THEN json_type(entities) = 'array'
      ELSE 0
    END
  ),
  file_id TEXT,
  CHECK (
    CASE
      WHEN type = 'article' THEN title IS NOT NULL AND length(title) > 0
      ELSE file_id IS NOT NULL AND length(file_id) > 0
    END
  )
);
CREATE INDEX type_idx ON inlines (type);
