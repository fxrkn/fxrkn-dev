-- Admin user (single owner)
CREATE TABLE admins (
	id            INTEGER PRIMARY KEY,
	username      TEXT    NOT NULL UNIQUE,
	password_hash TEXT    NOT NULL,
	created_at    INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Login sessions (only the hash of the session token is stored)
CREATE TABLE sessions (
	id_hash    TEXT    PRIMARY KEY,
	admin_id   INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
	expires_at INTEGER NOT NULL,
	created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Manual projects (private / closed-source included)
CREATE TABLE projects (
	id           INTEGER PRIMARY KEY,
	slug         TEXT    NOT NULL UNIQUE,
	title_en     TEXT    NOT NULL,
	title_tr     TEXT    NOT NULL,
	summary_en   TEXT    NOT NULL,
	summary_tr   TEXT    NOT NULL,
	body_en      TEXT,
	body_tr      TEXT,
	stack        TEXT    NOT NULL DEFAULT '[]', -- JSON array, e.g. ["Astro","React"]
	url          TEXT,
	is_published INTEGER NOT NULL DEFAULT 0,    -- 0 = draft, 1 = visible
	sort_order   INTEGER NOT NULL DEFAULT 0,
	created_at   INTEGER NOT NULL DEFAULT (unixepoch()),
	updated_at   INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Blog posts (a post may exist in only one language: NULL = not written in that language)
CREATE TABLE posts (
	id           INTEGER PRIMARY KEY,
	slug         TEXT    NOT NULL UNIQUE,
	title_en     TEXT,
	title_tr     TEXT,
	summary_en   TEXT,
	summary_tr   TEXT,
	body_en      TEXT,
	body_tr      TEXT,
	is_published INTEGER NOT NULL DEFAULT 0,
	published_at INTEGER,                     -- set when first published
	created_at   INTEGER NOT NULL DEFAULT (unixepoch()),
	updated_at   INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Editable site texts (intro, about, ...), key-value
CREATE TABLE site_texts (
	key        TEXT    PRIMARY KEY,           -- e.g. "home.intro", "about.body"
	value_en   TEXT    NOT NULL,
	value_tr   TEXT    NOT NULL,
	updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Images stored in R2 (file itself in R2, this is the record)
CREATE TABLE media (
	id           INTEGER PRIMARY KEY,
	r2_key       TEXT    NOT NULL UNIQUE,     -- path of the file in R2
	project_id   INTEGER REFERENCES projects(id) ON DELETE SET NULL,
	alt_en       TEXT    NOT NULL DEFAULT '',
	alt_tr       TEXT    NOT NULL DEFAULT '',
	content_type TEXT    NOT NULL,            -- e.g. "image/webp"
	created_at   INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Which public GitHub repos to show (repo data itself comes from the API)
CREATE TABLE github_repos (
	name       TEXT    PRIMARY KEY,
	is_visible INTEGER NOT NULL DEFAULT 1,
	sort_order INTEGER NOT NULL DEFAULT 0
);

-- Per-person CV links
CREATE TABLE cv_links (
	id         INTEGER PRIMARY KEY,
	token_hash TEXT    NOT NULL UNIQUE,
	label      TEXT    NOT NULL,              -- e.g. "Company X - recruiter"
	expires_at INTEGER NOT NULL,
	revoked_at INTEGER,                       -- NULL = active
	created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE cv_access_log (
	id          INTEGER PRIMARY KEY,
	link_id     INTEGER NOT NULL REFERENCES cv_links(id) ON DELETE CASCADE,
	accessed_at INTEGER NOT NULL DEFAULT (unixepoch())
);
