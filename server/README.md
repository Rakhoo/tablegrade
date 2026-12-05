# notenfeder-server

Sync server for Notenfeder. It stores accounts, devices, wrapped keys and encrypted records
and photos. It never sees plaintext.

## Structure

| Folder | Content |
|---|---|
| `cmd/notenfeder-server/` | Entry point: load configuration, HTTP server, clean shutdown |
| `internal/config/` | Configuration from environment variables |
| `internal/api/` | Routes under `/api/v1`, CORS, error format |
| `internal/auth/` | Sessions, passkey challenges |
| `internal/oidc/` | Microsoft and Google: code exchange, ID token check; `oidctest/` is a test provider |
| `internal/ratelimit/` | Rate limits per IP or account (token bucket in memory) |
| `internal/store/` | Store interface (data model, errors) |
| `internal/store/postgres/` | Postgres implementation (pgx), used in production: row locks for counters, baseline (version 2) plus append-only migrations |
| `internal/store/sqlite/` | SQLite implementation: WAL, one write connection, baseline (version 2) plus append-only migrations; local runs, tests and the backup files |
| `internal/store/transfer/` | Copies all tables between two stores of the same version: SQLite into Postgres (`migrate-sqlite`), Postgres into a SQLite backup |
| `internal/store/storetest/` | Shared tests for every store implementation |
| `internal/notify/` | Operator notifications via ntfy (new and open access requests) |
| `internal/hub/` | WebSocket notifications per account (interface, in-memory implementation) |
| `internal/blob/` | Encrypted photos as files (`DATA_DIR/blobs/<userId>/<blobId>`), interface for S3 later |
| `internal/vectors/` | Loads the test vectors for tests |
| `testdata/` | `vectors.json` and the script `gen-vectors.mjs` that generates it |

The interface to the app is described in [docs/protocol.md](../docs/protocol.md).

## Local development

Requirement: Go (version as in `go.mod`).

```sh
cd server
go run ./cmd/notenfeder-server   # starts on :8080, data in ./data/notenfeder.sqlite3
go vet ./... && go test ./...
```

The Postgres tests run only with a database (each test gets its own schema), e.g.:

```sh
docker run -d --name pg -e POSTGRES_PASSWORD=test -p 5432:5432 postgres:17-alpine
TEST_DATABASE_URL="postgres://postgres:test@localhost:5432/postgres?sslmode=disable" go test ./...
```

A schema change needs the same migration in both stores (`sqlite/schema.go`,
`postgres/schema.go`), so their versions stay equal and the copy between them works.

Regenerate the test vectors (only after a protocol change):

```sh
node server/testdata/gen-vectors.mjs
```

## Configuration

| Variable | Default | Meaning |
|---|---|---|
| `LISTEN_ADDR` | `:8080` | Address of the HTTP server |
| `DATA_DIR` | `./data` | Photo folder, daily backups and, without `DATABASE_URL`, the SQLite file |
| `DATABASE_URL` | empty | Postgres, e.g. `postgres://user:pass@db:5432/notenfeder?sslmode=disable`. Empty = SQLite |
| `APP_ORIGINS` | `https://app.notenfeder.de` | Allowed app origins (CORS, WebAuthn), comma-separated. Only `https://` or `http://localhost…` |
| `RP_ID` | `notenfeder.de` | WebAuthn RP ID; changing it later invalidates all passkeys |
| `DEV_AUTH` | empty | `1` enables the test sign-in `POST /api/v1/auth/dev/login` (tests only, never in production) |
| `TRUST_FORWARDED_FOR` | empty | `1` takes the client IP for rate limits from the last `X-Forwarded-For` entry (set it behind a proxy such as Caddy) |
| `OIDC_MICROSOFT_CLIENT_ID` | empty | Microsoft sign-in (tenant `consumers`). Empty = off |
| `OIDC_MICROSOFT_CLIENT_SECRET` | empty | Required when the Microsoft client id is set (platform "Web") |
| `OIDC_GOOGLE_CLIENT_ID` | empty | Google sign-in. Empty = off |
| `OIDC_GOOGLE_CLIENT_SECRET` | empty | Required when the Google client id is set |
| `NOTIFY_URL` | empty | ntfy topic URL: a push when an open account leaves its first contact data, and daily at 8:00 (Europe/Berlin) while requests are open. Empty = off |
| `NOTIFY_TOKEN` | empty | ntfy access token for `NOTIFY_URL` |

Secrets do not belong in the repo. On the server they are in the `.env` next to the compose
file ([deploy/](../deploy/README.md)).

## Operation

At start and every 24 hours afterwards, `Server.Maintain` runs:

- Remove deletions (tombstones) older than 180 days.
- Delete photos no record has referenced for 30 days.
- Delete expired device links.
- Database backup to `DATA_DIR/backup/notenfeder-<YYYY-MM-DD>.sqlite3`: SQLite with
  `VACUUM INTO`, Postgres as a copy of one snapshot into a SQLite file (package `transfer`).
  One file per day, the last 7 are kept. Photos are files in `DATA_DIR/blobs/`.

Logs: JSON lines on stderr. One line per request with route pattern, status and duration. The
logs contain no tokens, no ciphertext, no query and no client IP. Only Go-internal connection
errors can name an IP; the Docker log rotation limits how long they stay.

## Operation on the server

Setup, update, backup and restore on the Hetzner server: [deploy/README.md](../deploy/README.md).

### Move from SQLite to Postgres

`migrate-sqlite` copies a SQLite file (the former database or a daily backup) into the empty
Postgres database of `DATABASE_URL`, in one transaction, and compares the row counts. The
photo folder `DATA_DIR/blobs` is copied separately.

```sh
docker compose run --rm -v "$PWD/restore:/restore" server-main \
  migrate-sqlite /restore/notenfeder.sqlite3
```

The folder must belong to the container user (`sudo chown -R 65532:65532 restore`), as SQLite
writes its side files next to the database. `run` hands the arguments to the image's entry point, `exec` into a running container needs
the binary path (`/notenfeder-server admin …`).

### Approve accounts

New accounts wait for approval. They leave a contact address and a short reason. Commands
(run next to the server in the container):

```sh
docker compose exec server-main /notenfeder-server admin pending            # open requests
docker compose exec server-main /notenfeder-server admin list               # all accounts
docker compose exec server-main /notenfeder-server admin approve <id|mail>  # approve
docker compose exec server-main /notenfeder-server admin reject <id|mail>   # reject
docker compose exec server-main /notenfeder-server admin revoke <id|mail>   # open again
docker compose exec server-main /notenfeder-server admin emails             # addresses for mailings
docker compose exec server-main /notenfeder-server admin delete <id|mail>   # preview: which account
docker compose exec server-main /notenfeder-server admin delete <id> --yes   # delete account, data and photos
```

Each request is open, approved or rejected. A rejected account cannot sync; the app shows the
rejection. `revoke` makes a request open again.

For the dev server use `server-dev`. With `NOTIFY_URL` set, a new request sends a push via
ntfy, and a reminder follows daily at 8:00 while requests are open (setup:
`deploy/README.md`, section "Notifications"). The server sends no mails. After `approve`, notify the person yourself. For mailings about
maintenance or payment, use the list from `admin emails` as BCC. The app notices the approval
at the next start, when switching to the app or via "Status prüfen".

`admin delete` deletes like "Konto löschen" in the app: database rows and photos at once. The
daily backups keep the account for at most 7 days, the Hetzner backups of the server for 7 more. Connected devices notice it at their next request (`unauthorized`).

### Logs

`docker compose logs -f server-main`. The logs rotate at 10 MB (3 files).
