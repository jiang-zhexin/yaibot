WITH input AS (
  SELECT
    :keyword::nullable(text) AS keyword,
    :username::nullable(text) AS username
)
SELECT
  id,
  type,
  title,
  description,
  entities,
  file_id
FROM inlines
WHERE id IN (
  SELECT inlines.id
  FROM inlines, input
  WHERE inlines.type = :type
    AND (input.keyword IS NULL OR inlines.title LIKE '%' || input.keyword || '%')
    AND (input.username IS NULL OR inlines.description LIKE '%' || input.username || '%')
  ORDER BY random()
  LIMIT :limit
);
