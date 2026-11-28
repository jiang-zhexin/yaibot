INSERT INTO inlines (type, title, description, entities, file_id)
VALUES (:type, :title, :description, :entities, :file_id)
RETURNING id;
