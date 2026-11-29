package postgres

import (
	"context"
	"database/sql"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/Rakhoo/tablegrade/server/internal/store"
	"github.com/Rakhoo/tablegrade/server/internal/store/sqlite"
	"github.com/Rakhoo/tablegrade/server/internal/store/storetest"
	"github.com/Rakhoo/tablegrade/server/internal/store/transfer"
)

// testURL returns the database for the tests from TEST_DATABASE_URL and skips without it.
func testURL(t *testing.T) string {
	u := os.Getenv("TEST_DATABASE_URL")
	if u == "" {
		t.Skip("TEST_DATABASE_URL not set")
	}
	return u
}

// openEmpty opens the store in a new schema of the test database, dropped after the test.
func openEmpty(t *testing.T, opts ...Option) *DB {
	t.Helper()
	base := testURL(t)
	schema := "t_" + strings.ReplaceAll(store.NewID(), "-", "")
	admin, err := sql.Open("pgx", base)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = admin.Close() })
	if _, err := admin.Exec(`CREATE SCHEMA ` + schema); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _, _ = admin.Exec(`DROP SCHEMA ` + schema + ` CASCADE`) })
	u, err := url.Parse(base)
	if err != nil {
		t.Fatal(err)
	}
	q := u.Query()
	q.Set("search_path", schema)
	u.RawQuery = q.Encode()
	db, err := Open(context.Background(), u.String(), opts...)
	if err != nil {
		t.Fatal(err)
	}
	return db
}

func TestConformance(t *testing.T) {
	storetest.Run(t, func(t *testing.T, clock *storetest.Clock) store.Store {
		return openEmpty(t, WithClock(clock.Now))
	})
}

func TestReopen(t *testing.T) {
	db := openEmpty(t)
	// A second migration run finds the current version and changes nothing.
	if err := db.migrate(context.Background()); err != nil {
		t.Fatal(err)
	}
	var version int
	if err := db.db.QueryRow(`SELECT version FROM schema_version`).Scan(&version); err != nil || version != baselineVersion {
		t.Fatalf("version = %d, %v", version, err)
	}
	_ = db.Close()
}

// TestBackupRoundTrip copies Postgres into a SQLite backup and the backup into a new Postgres
// database, as `migrate-sqlite` does.
func TestBackupRoundTrip(t *testing.T) {
	ctx := context.Background()
	src := openEmpty(t)
	defer src.Close()
	u, err := src.CreateUser(ctx)
	if err != nil {
		t.Fatal(err)
	}
	d, err := src.CreateDevice(ctx, u.ID, "iPad")
	if err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"Laptop", "Phone"} {
		if _, err := src.CreateDevice(ctx, u.ID, name); err != nil {
			t.Fatal(err)
		}
	}
	recs := []store.PushRecord{{ID: "r1", Schema: 24, Ciphertext: []byte{1, 2}, Blobs: []string{"b1"}}}
	if _, err := src.PushRecords(ctx, u.ID, d.ID, recs); err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(t.TempDir(), "backup.sqlite3")
	if err := src.Backup(ctx, path); err != nil {
		t.Fatal(err)
	}
	backup, err := sqlite.Open(path)
	if err != nil {
		t.Fatal(err)
	}
	defer backup.Close()
	dst := openEmpty(t)
	defer dst.Close()
	err = dst.Transfer(ctx, false, func(to transfer.Side) error {
		return backup.Transfer(ctx, func(from transfer.Side) error {
			_, err := transfer.Copy(ctx, from, to)
			return err
		})
	})
	if err != nil {
		t.Fatal(err)
	}
	devices, err := dst.ListDevices(ctx, u.ID)
	if err != nil || len(devices) != 3 || devices[0].Name != "iPad" || devices[2].Name != "Phone" {
		t.Fatalf("devices = %+v, %v", devices, err)
	}
	pull, err := dst.PullRecords(ctx, u.ID, 0, 10)
	if err != nil || len(pull.Records) != 1 || pull.LatestSeq != 1 || string(pull.Records[0].Ciphertext) != "\x01\x02" {
		t.Fatalf("pull = %+v, %v", pull, err)
	}
	// The seq counter came along, so the next push continues it.
	res, err := dst.PushRecords(ctx, u.ID, d.ID, []store.PushRecord{{ID: "r2", Schema: 24, Ciphertext: []byte{3}}})
	if err != nil || res[0].Seq != 2 {
		t.Fatalf("push = %+v, %v", res, err)
	}
}
