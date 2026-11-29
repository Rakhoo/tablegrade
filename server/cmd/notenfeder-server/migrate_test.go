package main

import (
	"bytes"
	"context"
	"database/sql"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/Rakhoo/tablegrade/server/internal/store"
	"github.com/Rakhoo/tablegrade/server/internal/store/postgres"
	"github.com/Rakhoo/tablegrade/server/internal/store/sqlite"
)

// TestMigrate moves a SQLite database into an empty Postgres schema and refuses a second run.
func TestMigrate(t *testing.T) {
	base := os.Getenv("TEST_DATABASE_URL")
	if base == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	ctx := context.Background()
	schema := "m_" + strings.ReplaceAll(store.NewID(), "-", "")
	admin, err := sql.Open("pgx", base)
	if err != nil {
		t.Fatal(err)
	}
	defer admin.Close()
	if _, err := admin.Exec(`CREATE SCHEMA ` + schema); err != nil {
		t.Fatal(err)
	}
	defer func() { _, _ = admin.Exec(`DROP SCHEMA ` + schema + ` CASCADE`) }()
	u, _ := url.Parse(base)
	q := u.Query()
	q.Set("search_path", schema)
	u.RawQuery = q.Encode()
	t.Setenv("DATABASE_URL", u.String())

	path := filepath.Join(t.TempDir(), "old.sqlite3")
	src, err := sqlite.Open(path)
	if err != nil {
		t.Fatal(err)
	}
	user, err := src.CreateUser(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if err := src.SetContact(ctx, user.ID, "a@example.org", "note"); err != nil {
		t.Fatal(err)
	}
	_ = src.Close()

	var out bytes.Buffer
	if err := migrate([]string{path}, &out); err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(out.String(), "users         1") {
		t.Errorf("output = %q", out.String())
	}
	dst, err := postgres.Open(ctx, u.String())
	if err != nil {
		t.Fatal(err)
	}
	defer dst.Close()
	got, err := dst.GetUser(ctx, user.ID)
	if err != nil || got.ContactEmail != "a@example.org" {
		t.Fatalf("user = %+v, %v", got, err)
	}
	if err := migrate([]string{path}, &out); err == nil {
		t.Error("second migration into a filled database accepted")
	}
	if err := migrate([]string{filepath.Join(t.TempDir(), "missing.sqlite3")}, &out); err == nil {
		t.Error("missing file accepted")
	}
}
