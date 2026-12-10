-- Link to the project's source code. Set = open source: the site shows an "Open source" badge
-- and a "Source code" button. NULL = closed source / private.
ALTER TABLE projects ADD COLUMN source_url TEXT;
