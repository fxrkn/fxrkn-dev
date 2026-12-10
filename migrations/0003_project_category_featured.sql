-- Project type (key from PROJECT_CATEGORIES in src/lib/db/content.ts) and the "currently working on" flag for the home page
ALTER TABLE projects ADD COLUMN category TEXT;
ALTER TABLE projects ADD COLUMN is_featured INTEGER NOT NULL DEFAULT 0;
