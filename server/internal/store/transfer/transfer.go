// Package transfer copies all tables between two stores of the same schema version, e.g. from
// SQLite to Postgres (migration) or from Postgres to a SQLite file (daily backup). Both sides
// are open transactions, so the copy is consistent and all or nothing.
package transfer

import (
	"context"
	"database/sql"
	"fmt"
	"strings"
)

// table is one table with its columns. Ordered tables keep their insertion order, which lists
// "oldest first" rely on for equal timestamps.
type table struct {
	name    string
	columns string
	ordered bool
}

// tables in an order that satisfies the foreign keys.
var tables = []table{
	{"users", "id, created_at, latest_seq, purged_seq, link_failures, approved_at, rejected_at, contact_email, access_note", false},
	{"identities", "user_id, provider, subject, created_at", true},
	{"passkeys", "credential_id, user_id, public_key, sign_count, transports, prf_capable, name, data, created_at", true},
	{"devices", "id, user_id, name, created_at, last_seen_at, revoked_at", true},
	{"sessions", "token_hash, user_id, device_id, created_at, last_used_at, expires_at", false},
	{"key_wraps", "id, user_id, kind, credential_id, alg, wrapped, created_at", true},
	{"records", "user_id, id, seq, updated_at, deleted, schema, ciphertext, device_id", false},
	{"blobs", "user_id, id, size, created_at, orphaned_at", false},
	{"record_blobs", "user_id, record_id, blob_id", false},
	{"links", "id, user_id, code, public_key, other_public_key, wrapped, created_at, expires_at", false},
}

// Side is one end of a copy.
type Side struct {
	Tx *sql.Tx
	// Placeholder returns the bind parameter n (from 1), "?" for SQLite or "$n" for Postgres.
	Placeholder func(n int) string
	// InsertOrder is the column that holds the insertion order, "rowid" or "pos".
	InsertOrder string
}

// Copy inserts every row of from into to and returns the number of rows per table. The target
// must be empty.
func Copy(ctx context.Context, from, to Side) (map[string]int64, error) {
	counts := make(map[string]int64, len(tables))
	for _, t := range tables {
		n, err := copyTable(ctx, t, from, to)
		if err != nil {
			return nil, fmt.Errorf("%s: %w", t.name, err)
		}
		counts[t.name] = n
	}
	return counts, nil
}

// copyTable copies one table row by row.
func copyTable(ctx context.Context, t table, from, to Side) (int64, error) {
	query := "SELECT " + t.columns + " FROM " + t.name
	if t.ordered {
		query += " ORDER BY " + from.InsertOrder
	}
	rows, err := from.Tx.QueryContext(ctx, query)
	if err != nil {
		return 0, err
	}
	defer func() { _ = rows.Close() }()
	width := strings.Count(t.columns, ",") + 1
	marks := make([]string, width)
	for i := range marks {
		marks[i] = to.Placeholder(i + 1)
	}
	insert, err := to.Tx.PrepareContext(ctx,
		"INSERT INTO "+t.name+" ("+t.columns+") VALUES ("+strings.Join(marks, ", ")+")")
	if err != nil {
		return 0, err
	}
	defer func() { _ = insert.Close() }()
	values := make([]any, width)
	ptrs := make([]any, width)
	for i := range values {
		ptrs[i] = &values[i]
	}
	var n int64
	for rows.Next() {
		if err := rows.Scan(ptrs...); err != nil {
			return n, err
		}
		if _, err := insert.ExecContext(ctx, values...); err != nil {
			return n, err
		}
		n++
	}
	return n, rows.Err()
}

// Count returns the number of rows per table, to compare both sides after a copy.
func Count(ctx context.Context, side Side) (map[string]int64, error) {
	counts := make(map[string]int64, len(tables))
	for _, t := range tables {
		var n int64
		if err := side.Tx.QueryRowContext(ctx, "SELECT COUNT(*) FROM "+t.name).Scan(&n); err != nil {
			return nil, err
		}
		counts[t.name] = n
	}
	return counts, nil
}
