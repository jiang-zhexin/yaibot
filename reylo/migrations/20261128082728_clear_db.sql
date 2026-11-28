-- loses data: inlines.mark
drop index mark_idx;
CREATE TABLE new_inlines (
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
insert into new_inlines (id, type, title, description, entities, file_id) select id, type, title, description, entities, file_id from inlines;
delete from sqlite_sequence where name = 'new_inlines';
insert into sqlite_sequence (name, seq) select 'new_inlines', seq from sqlite_sequence where name = 'inlines';
drop table inlines;
alter table new_inlines rename to inlines;
create index type_idx ON inlines (type);
