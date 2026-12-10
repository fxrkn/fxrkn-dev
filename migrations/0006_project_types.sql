-- Categories become work TYPES (web app, tool, library, game mod, other).
-- "security" was a topic, not a type: those projects become tools.
UPDATE projects SET category = 'tools' WHERE category = 'security';

-- GitHub repos get a type too, chosen in the admin panel (NULL = no type yet)
ALTER TABLE github_repos ADD COLUMN category TEXT;
