// Package postgres implements store.Store with PostgreSQL (pgx through database/sql). Writes
// that read before they write lock the affected row, so parallel requests stay consistent.
package postgres

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	"github.com/Rakhoo/tablegrade/server/internal/store"
	"github.com/Rakhoo/tablegrade/server/internal/store/transfer"
	"github.com/jackc/pgx/v5/pgconn"
	_ "github.com/jackc/pgx/v5/stdlib" // registers the "pgx" driver
)

// maxConns bounds the connection pool; one small server needs few.
const maxConns = 8

// migrationLock is the advisory lock id that keeps two starting servers from migrating at once.
const migrationLock = 7_310_524

// DB is the Postgres store.
type DB struct {
	db  *sql.DB
	now func() time.Time
}

var _ store.Store = (*DB)(nil)

// Option changes the behavior of Open.
type Option func(*DB)

// WithClock replaces time.Now, e.g. in tests.
func WithClock(now func() time.Time) Option {
	return func(db *DB) { db.now = now }
}

// Open connects to the database at url (e.g. postgres://user:pass@host/db) and applies missing
// migrations.
func Open(ctx context.Context, url string, opts ...Option) (*DB, error) {
	pool, err := sql.Open("pgx", url)
	if err != nil {
		return nil, err
	}
	pool.SetMaxOpenConns(maxConns)
	db := &DB{db: pool, now: time.Now}
	for _, opt := range opts {
		opt(db)
	}
	if err := db.migrate(ctx); err != nil {
		_ = pool.Close()
		return nil, err
	}
	return db, nil
}

// migrate creates the baseline in an empty database and then applies the migrations that
// schema_version does not yet count, all in one transaction.
func (db *DB) migrate(ctx context.Context) error {
	return db.tx(ctx, func(tx *sql.Tx) error {
		if _, err := tx.ExecContext(ctx, `SELECT pg_advisory_xact_lock($1)`, migrationLock); err != nil {
			return err
		}
		_, err := tx.ExecContext(ctx, `CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)`)
		if err != nil {
			return err
		}
		var version int
		err = tx.QueryRowContext(ctx, `SELECT version FROM schema_version`).Scan(&version)
		if err != nil && !errors.Is(err, sql.ErrNoRows) {
			return err
		}
		latest := baselineVersion + len(migrations)
		switch {
		case version > latest:
			return fmt.Errorf("database schema %d is newer than this server (%d)", version, latest)
		case version > 0 && version < baselineVersion:
			return fmt.Errorf("database schema %d is older than the baseline (%d)", version, baselineVersion)
		case version == latest:
			return nil
		}
		steps := migrations[max(0, version-baselineVersion):]
		if version == 0 {
			steps = append([]string{baseline}, steps...)
		}
		for i, step := range steps {
			if _, err := tx.ExecContext(ctx, step); err != nil {
				return fmt.Errorf("migration to %d: %w", latest-len(steps)+i+1, err)
			}
		}
		if _, err := tx.ExecContext(ctx, `DELETE FROM schema_version`); err != nil {
			return err
		}
		_, err = tx.ExecContext(ctx, `INSERT INTO schema_version (version) VALUES ($1)`, latest)
		return err
	})
}

// Close closes the connection pool.
func (db *DB) Close() error { return db.db.Close() }

// ms returns the current time in Unix milliseconds.
func (db *DB) ms() int64 { return db.now().UnixMilli() }

// tx runs fn in a transaction and commits if it returns nil.
func (db *DB) tx(ctx context.Context, fn func(*sql.Tx) error) error {
	tx, err := db.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	if err := fn(tx); err != nil {
		_ = tx.Rollback()
		return err
	}
	return tx.Commit()
}

// exec runs one write statement and maps zero affected rows to store.ErrNotFound.
func (db *DB) exec(ctx context.Context, query string, args ...any) error {
	res, err := db.db.ExecContext(ctx, query, args...)
	if err != nil {
		return mapErr(err)
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return store.ErrNotFound
	}
	return nil
}

// Error codes of Postgres (appendix A of its manual).
const (
	uniqueViolation     = "23505"
	foreignKeyViolation = "23503"
)

// mapErr turns driver errors into store errors.
func mapErr(err error) error {
	if errors.Is(err, sql.ErrNoRows) {
		return store.ErrNotFound
	}
	var pe *pgconn.PgError
	if errors.As(err, &pe) {
		switch pe.Code {
		case uniqueViolation:
			return store.ErrConflict
		case foreignKeyViolation:
			return store.ErrNotFound
		}
	}
	return err
}

// boolInt stores a bool as 0 or 1, as in the SQLite schema.
func boolInt(b bool) int {
	if b {
		return 1
	}
	return 0
}

// queryAll runs a query and scans every row with scan.
func queryAll[T any](ctx context.Context, q interface {
	QueryContext(context.Context, string, ...any) (*sql.Rows, error)
}, scan func(*sql.Rows) (T, error), query string, args ...any) ([]T, error) {
	rows, err := q.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer func() { _ = rows.Close() }()
	var out []T
	for rows.Next() {
		v, err := scan(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}

// placeholder returns the bind parameter n of Postgres.
func placeholder(n int) string { return "$" + strconv.Itoa(n) }

// Transfer runs fn with a transaction as one side of a table copy (package transfer). A source
// reads one snapshot (readOnly); a target commits only if fn returns nil.
func (db *DB) Transfer(ctx context.Context, readOnly bool, fn func(transfer.Side) error) error {
	opts := &sql.TxOptions{}
	if readOnly {
		opts = &sql.TxOptions{Isolation: sql.LevelRepeatableRead, ReadOnly: true}
	}
	tx, err := db.db.BeginTx(ctx, opts)
	if err != nil {
		return err
	}
	if err := fn(transfer.Side{Tx: tx, Placeholder: placeholder, InsertOrder: "pos"}); err != nil {
		_ = tx.Rollback()
		return err
	}
	return tx.Commit()
}

// CreateUser implements store.Store.
func (db *DB) CreateUser(ctx context.Context) (store.User, error) {
	return db.CreateUserWithID(ctx, store.NewID())
}

// CreateUserWithID implements store.Store.
func (db *DB) CreateUserWithID(ctx context.Context, userID string) (store.User, error) {
	u := store.User{ID: userID, CreatedAt: db.ms()}
	_, err := db.db.ExecContext(ctx, `INSERT INTO users (id, created_at) VALUES ($1, $2)`, u.ID, u.CreatedAt)
	return u, mapErr(err)
}

// GetUser implements store.Store.
func (db *DB) GetUser(ctx context.Context, userID string) (store.User, error) {
	u := store.User{ID: userID}
	err := db.db.QueryRowContext(ctx,
		`SELECT created_at, approved_at, rejected_at, contact_email, access_note FROM users WHERE id = $1`, userID).
		Scan(&u.CreatedAt, &u.ApprovedAt, &u.RejectedAt, &u.ContactEmail, &u.AccessNote)
	return u, mapErr(err)
}

// ListUsers implements store.Store.
func (db *DB) ListUsers(ctx context.Context) ([]store.User, error) {
	return queryAll(ctx, db.db, func(rows *sql.Rows) (store.User, error) {
		var u store.User
		return u, rows.Scan(&u.ID, &u.CreatedAt, &u.ApprovedAt, &u.RejectedAt, &u.ContactEmail, &u.AccessNote)
	}, `SELECT id, created_at, approved_at, rejected_at, contact_email, access_note FROM users ORDER BY created_at, id`)
}

// SetApproved implements store.Store.
func (db *DB) SetApproved(ctx context.Context, userID string, approvedAt int64) error {
	return db.exec(ctx, `UPDATE users SET approved_at = $1 WHERE id = $2`, approvedAt, userID)
}

// SetRejected implements store.Store.
func (db *DB) SetRejected(ctx context.Context, userID string, rejectedAt int64) error {
	return db.exec(ctx, `UPDATE users SET rejected_at = $1 WHERE id = $2`, rejectedAt, userID)
}

// SetContact implements store.Store.
func (db *DB) SetContact(ctx context.Context, userID, email, note string) error {
	return db.exec(ctx, `UPDATE users SET contact_email = $1, access_note = $2 WHERE id = $3`,
		email, note, userID)
}

// DeleteUser implements store.Store. Foreign keys cascade to all other tables.
func (db *DB) DeleteUser(ctx context.Context, userID string) error {
	return db.exec(ctx, `DELETE FROM users WHERE id = $1`, userID)
}

// AddIdentity implements store.Store.
func (db *DB) AddIdentity(ctx context.Context, id store.Identity) error {
	_, err := db.db.ExecContext(ctx,
		`INSERT INTO identities (user_id, provider, subject, created_at) VALUES ($1, $2, $3, $4)`,
		id.UserID, id.Provider, id.Subject, db.ms())
	return mapErr(err)
}

// FindIdentity implements store.Store.
func (db *DB) FindIdentity(ctx context.Context, provider, subject string) (store.Identity, error) {
	id := store.Identity{Provider: provider, Subject: subject}
	err := db.db.QueryRowContext(ctx,
		`SELECT user_id, created_at FROM identities WHERE provider = $1 AND subject = $2`,
		provider, subject).Scan(&id.UserID, &id.CreatedAt)
	return id, mapErr(err)
}

// ListIdentities implements store.Store.
func (db *DB) ListIdentities(ctx context.Context, userID string) ([]store.Identity, error) {
	return queryAll(ctx, db.db, func(rows *sql.Rows) (store.Identity, error) {
		id := store.Identity{UserID: userID}
		return id, rows.Scan(&id.Provider, &id.Subject, &id.CreatedAt)
	}, `SELECT provider, subject, created_at FROM identities WHERE user_id = $1 ORDER BY created_at, pos`, userID)
}

// AddPasskey implements store.Store.
func (db *DB) AddPasskey(ctx context.Context, p store.Passkey) error {
	now := db.ms()
	return db.tx(ctx, func(tx *sql.Tx) error {
		_, err := tx.ExecContext(ctx, `INSERT INTO passkeys
			(credential_id, user_id, public_key, sign_count, transports, prf_capable, name, data, created_at)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
			p.CredentialID, p.UserID, p.PublicKey, int64(p.SignCount), strings.Join(p.Transports, ","),
			boolInt(p.PRFCapable), p.Name, p.Data, now)
		if err != nil {
			return mapErr(err)
		}
		_, err = tx.ExecContext(ctx,
			`INSERT INTO identities (user_id, provider, subject, created_at) VALUES ($1, $2, $3, $4)`,
			p.UserID, store.ProviderPasskey, store.EncodeID(p.CredentialID), now)
		return mapErr(err)
	})
}

// passkeyColumns are the columns scanned by scanPasskey.
const passkeyColumns = `credential_id, user_id, public_key, sign_count, transports, prf_capable, name, data, created_at`

// scanPasskey reads one row with passkeyColumns.
func scanPasskey(row interface{ Scan(...any) error }) (store.Passkey, error) {
	var p store.Passkey
	var transports string
	var signCount int64
	var prf int
	err := row.Scan(&p.CredentialID, &p.UserID, &p.PublicKey, &signCount, &transports, &prf, &p.Name, &p.Data, &p.CreatedAt)
	p.SignCount = uint32(signCount)
	if transports != "" {
		p.Transports = strings.Split(transports, ",")
	}
	p.PRFCapable = prf == 1
	return p, mapErr(err)
}

// GetPasskey implements store.Store.
func (db *DB) GetPasskey(ctx context.Context, credentialID []byte) (store.Passkey, error) {
	return scanPasskey(db.db.QueryRowContext(ctx,
		`SELECT `+passkeyColumns+` FROM passkeys WHERE credential_id = $1`, credentialID))
}

// ListPasskeys implements store.Store.
func (db *DB) ListPasskeys(ctx context.Context, userID string) ([]store.Passkey, error) {
	return queryAll(ctx, db.db, func(rows *sql.Rows) (store.Passkey, error) { return scanPasskey(rows) },
		`SELECT `+passkeyColumns+` FROM passkeys WHERE user_id = $1 ORDER BY created_at, pos`, userID)
}

// UpdatePasskey implements store.Store.
func (db *DB) UpdatePasskey(ctx context.Context, credentialID []byte, signCount uint32, data []byte) error {
	return db.exec(ctx, `UPDATE passkeys SET sign_count = $1, data = $2 WHERE credential_id = $3`,
		int64(signCount), data, credentialID)
}

// CreateDevice implements store.Store.
func (db *DB) CreateDevice(ctx context.Context, userID, name string) (store.Device, error) {
	now := db.ms()
	d := store.Device{ID: store.NewID(), UserID: userID, Name: name, CreatedAt: now, LastSeenAt: now}
	_, err := db.db.ExecContext(ctx,
		`INSERT INTO devices (id, user_id, name, created_at, last_seen_at) VALUES ($1, $2, $3, $4, $5)`,
		d.ID, d.UserID, d.Name, d.CreatedAt, d.LastSeenAt)
	return d, mapErr(err)
}

// deviceColumns are the columns scanned by scanDevice.
const deviceColumns = `id, user_id, name, created_at, last_seen_at, revoked_at`

// scanDevice reads one row with deviceColumns.
func scanDevice(row interface{ Scan(...any) error }) (store.Device, error) {
	var d store.Device
	err := row.Scan(&d.ID, &d.UserID, &d.Name, &d.CreatedAt, &d.LastSeenAt, &d.RevokedAt)
	return d, mapErr(err)
}

// GetDevice implements store.Store.
func (db *DB) GetDevice(ctx context.Context, userID, deviceID string) (store.Device, error) {
	return scanDevice(db.db.QueryRowContext(ctx,
		`SELECT `+deviceColumns+` FROM devices WHERE id = $1 AND user_id = $2`, deviceID, userID))
}

// ListDevices implements store.Store.
func (db *DB) ListDevices(ctx context.Context, userID string) ([]store.Device, error) {
	return queryAll(ctx, db.db, func(rows *sql.Rows) (store.Device, error) { return scanDevice(rows) },
		`SELECT `+deviceColumns+` FROM devices WHERE user_id = $1 ORDER BY created_at, pos`, userID)
}

// RenameDevice implements store.Store.
func (db *DB) RenameDevice(ctx context.Context, userID, deviceID, name string) error {
	return db.exec(ctx, `UPDATE devices SET name = $1 WHERE id = $2 AND user_id = $3`, name, deviceID, userID)
}

// RevokeDevice implements store.Store. Revoking twice keeps the first time.
func (db *DB) RevokeDevice(ctx context.Context, userID, deviceID string) error {
	return db.exec(ctx, `UPDATE devices SET revoked_at = CASE WHEN revoked_at = 0 THEN $1 ELSE revoked_at END
		WHERE id = $2 AND user_id = $3`, db.ms(), deviceID, userID)
}

// CreateSession implements store.Store.
func (db *DB) CreateSession(ctx context.Context, s store.Session) error {
	_, err := db.db.ExecContext(ctx, `INSERT INTO sessions
		(token_hash, user_id, device_id, created_at, last_used_at, expires_at) VALUES ($1, $2, $3, $4, $5, $6)`,
		s.TokenHash, s.UserID, s.DeviceID, s.CreatedAt, s.LastUsedAt, s.ExpiresAt)
	return mapErr(err)
}

// GetSession implements store.Store.
func (db *DB) GetSession(ctx context.Context, tokenHash []byte) (store.Session, store.Device, error) {
	s := store.Session{TokenHash: tokenHash}
	var d store.Device
	err := db.db.QueryRowContext(ctx, `SELECT s.user_id, s.device_id, s.created_at, s.last_used_at, s.expires_at,
			d.name, d.created_at, d.last_seen_at, d.revoked_at
		FROM sessions s JOIN devices d ON d.id = s.device_id WHERE s.token_hash = $1`, tokenHash).
		Scan(&s.UserID, &s.DeviceID, &s.CreatedAt, &s.LastUsedAt, &s.ExpiresAt,
			&d.Name, &d.CreatedAt, &d.LastSeenAt, &d.RevokedAt)
	d.ID, d.UserID = s.DeviceID, s.UserID
	return s, d, mapErr(err)
}

// TouchSession implements store.Store.
func (db *DB) TouchSession(ctx context.Context, tokenHash []byte, expiresAt int64) error {
	now := db.ms()
	return db.tx(ctx, func(tx *sql.Tx) error {
		var deviceID string
		err := tx.QueryRowContext(ctx, `UPDATE sessions SET last_used_at = $1, expires_at = $2
			WHERE token_hash = $3 RETURNING device_id`, now, expiresAt, tokenHash).Scan(&deviceID)
		if err != nil {
			return mapErr(err)
		}
		_, err = tx.ExecContext(ctx, `UPDATE devices SET last_seen_at = $1 WHERE id = $2`, now, deviceID)
		return err
	})
}

// DeleteSession implements store.Store.
func (db *DB) DeleteSession(ctx context.Context, tokenHash []byte) error {
	return db.exec(ctx, `DELETE FROM sessions WHERE token_hash = $1`, tokenHash)
}

// DeleteExpiredSessions implements store.Store.
func (db *DB) DeleteExpiredSessions(ctx context.Context) (int64, error) {
	res, err := db.db.ExecContext(ctx, `DELETE FROM sessions WHERE expires_at < $1`, db.ms())
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

// ListKeyWraps implements store.Store.
func (db *DB) ListKeyWraps(ctx context.Context, userID string) ([]store.KeyWrap, error) {
	return queryAll(ctx, db.db, func(rows *sql.Rows) (store.KeyWrap, error) {
		w := store.KeyWrap{UserID: userID}
		var cred sql.NullString
		err := rows.Scan(&w.ID, &w.Kind, &cred, &w.Alg, &w.Wrapped, &w.CreatedAt)
		w.CredentialID = cred.String
		return w, err
	}, `SELECT id, kind, credential_id, alg, wrapped, created_at FROM key_wraps
		WHERE user_id = $1 ORDER BY created_at, pos`, userID)
}

// PutKeyWrap implements store.Store.
func (db *DB) PutKeyWrap(ctx context.Context, w store.KeyWrap) error {
	cred := sql.NullString{String: w.CredentialID, Valid: w.CredentialID != ""}
	res, err := db.db.ExecContext(ctx, `INSERT INTO key_wraps
		(id, user_id, kind, credential_id, alg, wrapped, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)
		ON CONFLICT (id) DO UPDATE SET kind = excluded.kind, credential_id = excluded.credential_id,
			alg = excluded.alg, wrapped = excluded.wrapped, created_at = excluded.created_at
		WHERE key_wraps.user_id = excluded.user_id`,
		w.ID, w.UserID, w.Kind, cred, w.Alg, w.Wrapped, db.ms())
	if err != nil {
		return mapErr(err)
	}
	// The upsert skips ids of other accounts; nothing changed then.
	if n, _ := res.RowsAffected(); n == 0 {
		return store.ErrConflict
	}
	return nil
}

// DeleteKeyWrap implements store.Store. The account row is locked, so two parallel deletes
// cannot both remove one of the last two recovery wraps.
func (db *DB) DeleteKeyWrap(ctx context.Context, userID, wrapID string) error {
	return db.tx(ctx, func(tx *sql.Tx) error {
		if _, err := tx.ExecContext(ctx, `SELECT 1 FROM users WHERE id = $1 FOR UPDATE`, userID); err != nil {
			return err
		}
		var kind string
		err := tx.QueryRowContext(ctx, `SELECT kind FROM key_wraps WHERE id = $1 AND user_id = $2`,
			wrapID, userID).Scan(&kind)
		if err != nil {
			return mapErr(err)
		}
		if kind == store.WrapRecovery {
			var n int
			err := tx.QueryRowContext(ctx, `SELECT COUNT(*) FROM key_wraps WHERE user_id = $1 AND kind = $2`,
				userID, store.WrapRecovery).Scan(&n)
			if err != nil {
				return err
			}
			if n <= 1 {
				return store.ErrLastRecovery
			}
		}
		_, err = tx.ExecContext(ctx, `DELETE FROM key_wraps WHERE id = $1`, wrapID)
		return err
	})
}
