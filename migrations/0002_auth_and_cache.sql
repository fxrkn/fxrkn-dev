-- Failed login attempts, for brute-force protection
CREATE TABLE login_attempts (
	id           INTEGER PRIMARY KEY,
	ip           TEXT    NOT NULL,
	attempted_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX idx_login_attempts_ip ON login_attempts(ip, attempted_at);

-- Cached GitHub API response (single row), avoids hitting the API on every request
CREATE TABLE github_cache (
	id         INTEGER PRIMARY KEY CHECK (id = 1),
	data       TEXT    NOT NULL,
	fetched_at INTEGER NOT NULL
);
