package postgres

import (
	"bytes"
	"context"
	"database/sql"

	"github.com/Rakhoo/tablegrade/server/internal/store"
)

// CreateLink implements store.Store.
func (db *DB) CreateLink(ctx context.Context, l store.Link) error {
	_, err := db.db.ExecContext(ctx, `INSERT INTO links (id, user_id, code, public_key, created_at, expires_at)
		VALUES ($1, $2, $3, $4, $5, $6)`, l.ID, l.UserID, l.Code, l.PublicKey, l.CreatedAt, l.ExpiresAt)
	return mapErr(err)
}

// linkColumns are the columns scanned by scanLink.
const linkColumns = `id, user_id, code, public_key, other_public_key, wrapped, created_at, expires_at`

// scanLink reads one row with linkColumns.
func scanLink(row *sql.Row) (store.Link, error) {
	var l store.Link
	err := row.Scan(&l.ID, &l.UserID, &l.Code, &l.PublicKey, &l.OtherPublicKey, &l.Wrapped, &l.CreatedAt, &l.ExpiresAt)
	return l, mapErr(err)
}

// GetLink implements store.Store. Expired links count as not found.
func (db *DB) GetLink(ctx context.Context, userID, linkID string) (store.Link, error) {
	return scanLink(db.db.QueryRowContext(ctx, `SELECT `+linkColumns+` FROM links
		WHERE id = $1 AND user_id = $2 AND expires_at >= $3`, linkID, userID, db.ms()))
}

// GetLinkByCode implements store.Store.
func (db *DB) GetLinkByCode(ctx context.Context, userID, code string) (store.Link, error) {
	return scanLink(db.db.QueryRowContext(ctx, `SELECT `+linkColumns+` FROM links
		WHERE code = $1 AND user_id = $2 AND expires_at >= $3`, code, userID, db.ms()))
}

// CompleteLink implements store.Store.
func (db *DB) CompleteLink(ctx context.Context, userID, linkID string, otherPublicKey, wrapped []byte) error {
	return db.updateOpenLink(ctx, userID, linkID, otherPublicKey,
		`UPDATE links SET other_public_key = $1, wrapped = $2 WHERE id = $3`, otherPublicKey, wrapped, linkID)
}

// SetLinkKey implements store.Store.
func (db *DB) SetLinkKey(ctx context.Context, userID, linkID string, otherPublicKey []byte) error {
	return db.updateOpenLink(ctx, userID, linkID, otherPublicKey,
		`UPDATE links SET other_public_key = $1 WHERE id = $2`, otherPublicKey, linkID)
}

// updateOpenLink runs update on an unexpired, unfinished link whose old-device key is unset or
// equal to otherPublicKey; otherwise ErrNotFound or ErrConflict.
func (db *DB) updateOpenLink(ctx context.Context, userID, linkID string, otherPublicKey []byte, update string, args ...any) error {
	return db.tx(ctx, func(tx *sql.Tx) error {
		var done bool
		var key []byte
		err := tx.QueryRowContext(ctx, `SELECT wrapped IS NOT NULL, other_public_key FROM links
			WHERE id = $1 AND user_id = $2 AND expires_at >= $3 FOR UPDATE`, linkID, userID, db.ms()).Scan(&done, &key)
		if err != nil {
			return mapErr(err)
		}
		if done || (key != nil && !bytes.Equal(key, otherPublicKey)) {
			return store.ErrConflict
		}
		_, err = tx.ExecContext(ctx, update, args...)
		return err
	})
}

// DeleteLink implements store.Store.
func (db *DB) DeleteLink(ctx context.Context, userID, linkID string) error {
	return db.exec(ctx, `DELETE FROM links WHERE id = $1 AND user_id = $2`, linkID, userID)
}

// AddLinkFailure implements store.Store.
func (db *DB) AddLinkFailure(ctx context.Context, userID string, maxFailures int) (int, error) {
	var n int
	err := db.tx(ctx, func(tx *sql.Tx) error {
		err := tx.QueryRowContext(ctx, `UPDATE users SET link_failures = link_failures + 1
			WHERE id = $1 RETURNING link_failures`, userID).Scan(&n)
		if err != nil || n < maxFailures {
			return mapErr(err)
		}
		if _, err := tx.ExecContext(ctx, `DELETE FROM links WHERE user_id = $1 AND wrapped IS NULL`, userID); err != nil {
			return err
		}
		_, err = tx.ExecContext(ctx, `UPDATE users SET link_failures = 0 WHERE id = $1`, userID)
		return err
	})
	return n, err
}

// DeleteExpiredLinks implements store.Store.
func (db *DB) DeleteExpiredLinks(ctx context.Context) (int64, error) {
	res, err := db.db.ExecContext(ctx, `DELETE FROM links WHERE expires_at < $1`, db.ms())
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}
