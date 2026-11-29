package main

import (
	"context"
	"errors"
	"fmt"
	"io"
	"maps"
	"os"
	"slices"

	"github.com/Rakhoo/tablegrade/server/internal/config"
	"github.com/Rakhoo/tablegrade/server/internal/store/postgres"
	"github.com/Rakhoo/tablegrade/server/internal/store/sqlite"
	"github.com/Rakhoo/tablegrade/server/internal/store/transfer"
)

// migrateUsage explains the move of a SQLite database (or a daily backup) into Postgres.
const migrateUsage = `Usage: migrate-sqlite <file>
  copies all accounts and records from a SQLite file (the former database or a daily backup)
  into the empty Postgres database of DATABASE_URL`

// migrate copies the SQLite file at path into the Postgres database of DATABASE_URL, which must
// be empty. All rows go in one transaction; the row counts of both sides must match.
func migrate(args []string, out io.Writer) error {
	if len(args) != 1 {
		return errors.New(migrateUsage)
	}
	cfg, err := config.FromEnv()
	if err != nil {
		return err
	}
	if cfg.DatabaseURL == "" {
		return errors.New("DATABASE_URL is not set")
	}
	// Open would create a missing file, so a typo must fail first.
	if _, err := os.Stat(args[0]); err != nil {
		return err
	}
	ctx := context.Background()
	src, err := sqlite.Open(args[0])
	if err != nil {
		return err
	}
	defer src.Close()
	dst, err := postgres.Open(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer dst.Close()
	users, err := dst.ListUsers(ctx)
	if err != nil {
		return err
	}
	if len(users) > 0 {
		return fmt.Errorf("the Postgres database already has %d accounts", len(users))
	}
	var copied map[string]int64
	err = dst.Transfer(ctx, false, func(to transfer.Side) error {
		return src.Transfer(ctx, func(from transfer.Side) error {
			copied, err = transfer.Copy(ctx, from, to)
			if err != nil {
				return err
			}
			counted, err := transfer.Count(ctx, to)
			if err != nil {
				return err
			}
			if !maps.Equal(copied, counted) {
				return fmt.Errorf("row counts differ: copied %v, found %v", copied, counted)
			}
			return nil
		})
	})
	if err != nil {
		return err
	}
	for _, name := range slices.Sorted(maps.Keys(copied)) {
		fmt.Fprintf(out, "%-13s %d\n", name, copied[name])
	}
	fmt.Fprintln(out, "Done. Copy the photo folder (DATA_DIR/blobs) as well.")
	return nil
}

// runMigrate is the entry point of "notenfeder-server migrate-sqlite …".
func runMigrate(args []string) {
	if err := migrate(args, os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
