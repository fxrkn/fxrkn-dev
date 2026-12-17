-- Single-language site settings (name, owner, usernames, links), key-value.
-- Separate from site_texts, whose EN/TR columns do not fit URLs and usernames.
CREATE TABLE site_settings (
	key        TEXT    PRIMARY KEY,   -- site.name, site.owner, github.username, links, mod_profiles
	value      TEXT    NOT NULL,      -- plain text, or JSON for links / mod_profiles
	updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
