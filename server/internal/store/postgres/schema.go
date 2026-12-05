package postgres

// baselineVersion is the schema version of baseline. It matches the SQLite schema version with
// the same tables, so a copy between both (package transfer) needs equal versions.
const baselineVersion = 2

// baseline creates the schema in an empty database. Never change it once released; append a
// migration instead. Types follow the SQLite schema (flags as 0/1), so rows copy unchanged.
// pos keeps the insertion order of tables listed "oldest first", like rowid in SQLite.
const baseline = `
CREATE TABLE users (
	id            TEXT PRIMARY KEY,
	created_at    BIGINT NOT NULL,
	latest_seq    BIGINT NOT NULL DEFAULT 0,
	purged_seq    BIGINT NOT NULL DEFAULT 0,
	link_failures INTEGER NOT NULL DEFAULT 0,
	-- 0 until the operator approves the account; until then it cannot sync
	approved_at   BIGINT NOT NULL DEFAULT 0,
	-- contact address and reason of the access request, for approval, maintenance and billing
	contact_email TEXT NOT NULL DEFAULT '',
	access_note   TEXT NOT NULL DEFAULT ''
);

CREATE TABLE identities (
	pos        BIGINT GENERATED ALWAYS AS IDENTITY,
	user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	provider   TEXT NOT NULL,
	subject    TEXT NOT NULL,
	created_at BIGINT NOT NULL,
	PRIMARY KEY (provider, subject)
);
CREATE INDEX identities_user ON identities(user_id);

CREATE TABLE passkeys (
	pos           BIGINT GENERATED ALWAYS AS IDENTITY,
	credential_id BYTEA PRIMARY KEY,
	user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	public_key    BYTEA NOT NULL,
	sign_count    BIGINT NOT NULL,
	transports    TEXT NOT NULL,
	prf_capable   INTEGER NOT NULL,
	name          TEXT NOT NULL,
	data          BYTEA,
	created_at    BIGINT NOT NULL
);
CREATE INDEX passkeys_user ON passkeys(user_id);

CREATE TABLE devices (
	pos          BIGINT GENERATED ALWAYS AS IDENTITY,
	id           TEXT PRIMARY KEY,
	user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	name         TEXT NOT NULL,
	created_at   BIGINT NOT NULL,
	last_seen_at BIGINT NOT NULL,
	revoked_at   BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX devices_user ON devices(user_id);

CREATE TABLE sessions (
	token_hash   BYTEA PRIMARY KEY,
	user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	device_id    TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
	created_at   BIGINT NOT NULL,
	last_used_at BIGINT NOT NULL,
	expires_at   BIGINT NOT NULL
);
CREATE INDEX sessions_device ON sessions(device_id);
CREATE INDEX sessions_expires ON sessions(expires_at);

CREATE TABLE key_wraps (
	pos           BIGINT GENERATED ALWAYS AS IDENTITY,
	id            TEXT PRIMARY KEY,
	user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	kind          TEXT NOT NULL,
	credential_id TEXT,
	alg           TEXT NOT NULL,
	wrapped       BYTEA NOT NULL,
	created_at    BIGINT NOT NULL
);
CREATE INDEX key_wraps_user ON key_wraps(user_id);

CREATE TABLE records (
	user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	id         TEXT NOT NULL,
	seq        BIGINT NOT NULL,
	updated_at BIGINT NOT NULL,
	deleted    INTEGER NOT NULL,
	schema     INTEGER NOT NULL,
	ciphertext BYTEA NOT NULL,
	device_id  TEXT NOT NULL,
	PRIMARY KEY (user_id, id)
);
CREATE UNIQUE INDEX records_seq ON records(user_id, seq);
CREATE INDEX records_tombstones ON records(deleted, updated_at) WHERE deleted = 1;

CREATE TABLE blobs (
	user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	id          TEXT NOT NULL,
	size        BIGINT NOT NULL,
	created_at  BIGINT NOT NULL,
	-- time the last reference disappeared; 0 while a record refers to the blob
	orphaned_at BIGINT NOT NULL,
	PRIMARY KEY (user_id, id)
);
CREATE INDEX blobs_orphaned ON blobs(orphaned_at) WHERE orphaned_at > 0;

CREATE TABLE record_blobs (
	user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	record_id TEXT NOT NULL,
	blob_id   TEXT NOT NULL,
	PRIMARY KEY (user_id, record_id, blob_id)
);
CREATE INDEX record_blobs_blob ON record_blobs(user_id, blob_id);

CREATE TABLE links (
	id               TEXT PRIMARY KEY,
	user_id          TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	code             TEXT NOT NULL UNIQUE,
	public_key       BYTEA NOT NULL,
	other_public_key BYTEA,
	wrapped          BYTEA,
	created_at       BIGINT NOT NULL,
	expires_at       BIGINT NOT NULL
);
CREATE INDEX links_user ON links(user_id);
`

// migrations are the schema steps after baseline: entry i brings the database to version
// baselineVersion+i+1. Append only: never change a step that has been released. A step here
// needs the same step in the SQLite store, so both keep the same version.
var migrations = []string{
	// 3: rejected access requests
	`ALTER TABLE users ADD COLUMN rejected_at BIGINT NOT NULL DEFAULT 0`,
}
