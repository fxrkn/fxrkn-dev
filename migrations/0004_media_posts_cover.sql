-- Images can belong to a blog post too (an image belongs to one project OR one post, or to nothing).
-- is_cover: picture shown in lists and at the top of the page (one per project/post; none set = first image).
-- sort_order: gallery order on the detail page (small first).
ALTER TABLE media ADD COLUMN post_id INTEGER REFERENCES posts(id) ON DELETE SET NULL;
ALTER TABLE media ADD COLUMN is_cover INTEGER NOT NULL DEFAULT 0;
ALTER TABLE media ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;
