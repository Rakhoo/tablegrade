# Hosting migration: Hetzner and notenfeder.de

Plan to move from Cloudflare Pages and the private Raspberry Pi to a Hetzner Cloud server with
the domain `notenfeder.de`. Status: planned, not started.

## Decisions

- Hetzner **Cloud server** (e.g. CAX11, ARM), not Webhosting M. Shared hosting cannot run the Go
  server as a long-running process, offers no Docker and no WebSocket.
- Server database: **PostgreSQL** with `pgx` as the new dependency (approved).
- Separate **dev environment** for app and server on the same machine. The landing page has no
  dev environment.
- Landing page in **German only**.
- No server-side rendering for the app: data lives only on the device and the server sees only
  ciphertext. Instead: lazy loading per route.

## Target

| Address                        | Content                    | Technology                           |
| ------------------------------ | -------------------------- | ------------------------------------ |
| `notenfeder.de`                | Landing page, legal pages  | Static HTML and CSS, no React        |
| `app.notenfeder.de`            | PWA (`main`)               | Vite build, browser routing          |
| `app.notenfeder.de/api/v1`     | Sync server (`main`)       | Go, PostgreSQL, WebSocket            |
| `dev.app.notenfeder.de`        | PWA (`dev`)                | Vite build, browser routing          |
| `dev.app.notenfeder.de/api/v1` | Sync server (`dev`)        | Go, own PostgreSQL database          |

- One Cloud server with Docker Compose: Caddy, two Go server containers (`main`, `dev`),
  PostgreSQL with two databases.
- Caddy handles TLS, the COOP/COEP headers, the SPA fallback and the proxy to `/api`.
- The API lives on the same origin as the app, so CORS is not needed.
- WebAuthn RP ID: `notenfeder.de` for `main`. For `dev`, `dev.app.notenfeder.de`, so dev
  passkeys stay separate.

## Phase 1: Routing in the app

1. Replace `createHashRouter` with `createBrowserRouter` in `src/router.tsx`.
2. Check `src/lib/paths.ts` and all links for hash remains (`#/`, `location.hash`).
3. Adapt `src/main.tsx`; the switch for landing and legal pages depends on the hash today.
4. VitePWA: set `navigateFallback: "index.html"` and exclude `/api` via
   `navigateFallbackDenylist`.
5. Add lazy loading per route (`lazy` in React Router) to shrink the start bundle.
6. Redirect old `#/…` URLs once at startup, so bookmarks keep working.
7. Vite's dev server already has an SPA fallback; check `npm run dev`.

## Phase 2: PostgreSQL in the server

1. New package `server/internal/store/postgres` that implements `store.Store`.
2. Own Postgres baseline: takes over the schema of SQLite version 2, with its own append-only
   migrations.
3. Run the shared suite `storetest` against both stores. CI starts Postgres as a service
   container.
4. New config variable `DATABASE_URL` in `server/internal/config/config.go`. If set, the server
   uses Postgres, otherwise SQLite.
5. SQLite stays for local tests and `npm run test:e2e`.
6. New command `notenfeder-server migrate-sqlite`: copies all tables in one transaction and
   compares row counts afterwards.
7. Blobs stay files in a volume (`server/internal/blob`); copy them with `rsync`.
8. The protocol does not change, so `docs/protocol.md` and `server/testdata/` stay as they are.

## Phase 3: Static landing page

1. New folder `landing/` next to `src/`: `index.html`, legal pages, CSS, images.
2. Port the content of `src/features/landing/` to HTML. Minimal JavaScript only for carousel
   and video.
3. SEO: `<title>`, meta description, Open Graph, `sitemap.xml`, `robots.txt`, canonical URLs.
4. Legal pages (imprint, privacy) become separate pages on `notenfeder.de`.
5. Build produces two outputs: `dist/app` and `dist/landing`.
6. The app on `app.notenfeder.de` in a browser tab shows only a short install hint with a link
   to the landing page. The install steps (`InstallSteps.tsx`) stay in the app.
7. Share CSS variables between landing and app so both look the same.
8. Remove `src/features/landing/` afterwards.

## Phase 4: Server, deploy, domain

1. Set up the server: firewall, SSH keys, automatic updates, Docker.
2. New folder `deploy/` with `compose.yaml` (Caddy, server `main`, server `dev`, Postgres) and
   `Caddyfile`.
3. Move the headers from `public/_headers` into the `Caddyfile`, then delete `_headers`.
4. Backups: daily `pg_dump` of both databases and the blob folders, plus Hetzner snapshots.
5. CI:
   - `server-image.yml` stays (GHCR), with tags for `main` and `dev`.
   - `deploy.yml` builds app and landing page and copies them via SSH (`rsync`). `dev` deploys
     only the app.
   - Server updates stay pull-based via a systemd timer, as on the Pi today.
   - Remove Cloudflare Pages steps.
6. DNS: A and AAAA records for `notenfeder.de`, `app.notenfeder.de`, `dev.app.notenfeder.de`.

## Phase 5: Switch for users

1. Microsoft and Google: add the new redirect URIs; keep the old ones for now.
2. Move server data: stop the Pi, run `migrate-sqlite`, copy blobs, start the new server.
3. Configure the new `main` server: `RP_ID=notenfeder.de`,
   `APP_ORIGINS=https://app.notenfeder.de`.
4. Every device:
   1. Sync completely on the old app.
   2. Install the new app.
   3. Sign in with Microsoft or Google.
   4. Enter the recovery key.
   5. Register a new passkey.
5. The old app on `pages.dev` shows a notice with a link to the new address. It asks to sync
   first, because local OPFS and IndexedDB data are bound to the origin.
6. After a transition period: switch off Cloudflare Pages and the Pi.

**Risk:** a device with changes that are not synced loses them, because the new origin starts
with an empty database.

## Documentation to update

- `README.md`: hosting, routes, project structure.
- `CLAUDE.md`: tech stack (Hetzner instead of Cloudflare and Pi, PostgreSQL), server baseline.
- `server/README.md`: operation, backup, migration.

## Manual steps for the developer

- Order the Cloud server and the domain at Hetzner.
- Set up DNS.
- Add the deploy SSH key as a GitHub secret.
- Change the redirect URIs at Microsoft and Google.
