# Hetzner server

Notenfeder runs on one Hetzner Cloud server (CAX11, Ubuntu LTS) with Docker Compose:

| Service | Task |
|---|---|
| `caddy` | HTTPS with Let's Encrypt, static sites, proxy of `/api` to the servers |
| `postgres` | PostgreSQL 17 with the databases `notenfeder_main` and `notenfeder_dev` |
| `server-main` | Sync server for `app.notenfeder.de` (image tag `latest`) |
| `server-dev` | Sync server for `dev.app.notenfeder.de` (image tag `dev`) |
| `ntfy` | Push notifications to the operator on new access requests |

| Address | Content | Folder on the server |
|---|---|---|
| `notenfeder.de` | Landing site, `www.` redirects there | `sites/landing` |
| `app.notenfeder.de` | App from `main`, `/api` → `server-main` | `sites/app` |
| `dev.app.notenfeder.de` | App from `dev`, `/api` → `server-dev` | `sites/app-dev` |
| `ntfy.notenfeder.de` | ntfy, only for signed-in users | `data/ntfy` |

Everything lives in `/opt/notenfeder`: the files of this folder, `.env`, `sites/` (uploaded by
GitHub Actions) and `data/` (`postgres/`, `main/` and `dev/` with photos and daily backups).

## Before the setup

1. Hetzner Console: server with your SSH key, IPv4 and IPv6, backups on, firewall with
   TCP 22, 80, 443 and UDP 443 in.
2. DNS: A and AAAA records for `notenfeder.de`, `www` (or CNAME), `app`, `dev.app`
   and `ntfy`.
3. A deploy key for GitHub Actions, on your computer:
   ```sh
   ssh-keygen -t ed25519 -f notenfeder-deploy -N "" -C github-actions
   ```

## Setup

1. Copy this folder to the server (from the repository root on your computer):
   ```sh
   scp -r deploy root@<server>:/opt/notenfeder
   ```
2. Run the setup on the server. It installs updates, Docker and rsync, allows SSH only with
   keys, creates the user `deploy` for GitHub Actions, the folders, `.env` with a new database
   password and the update timer:
   ```sh
   ssh root@<server>
   cd /opt/notenfeder
   bash setup.sh "ssh-ed25519 AAAA… github-actions"   # content of notenfeder-deploy.pub
   ```
3. Add the sign-in clients to `.env` (`nano .env`). Register the redirect URIs
   `https://app.notenfeder.de/` and `https://dev.app.notenfeder.de/` at Microsoft and Google.
4. Sign in to GHCR. On GitHub create a token (classic) with only `read:packages`, then:
   ```sh
   docker login ghcr.io -u Rakhoo   # password = token
   ```
5. Start and check:
   ```sh
   docker compose up -d
   docker compose ps
   curl https://app.notenfeder.de/api/v1/health
   ```
   Caddy fetches the certificates on the first request; DNS must point to the server first.
6. GitHub repository settings:
   - Variable `HETZNER_HOST`: IPv4 address of the server.
   - Secret `HETZNER_SSH_KEY`: content of `notenfeder-deploy` (the private key).
   - Secret `HETZNER_KNOWN_HOSTS`: output of `ssh-keyscan -t ed25519 <server>`.

   Then run the workflow "Deploy" manually, once on `main` with "Landingpage" and once on
   `dev`, or push.

The deploy key can only run rsync inside `/opt/notenfeder/sites` (`rrsync`), no shell.

## Notifications

The servers send a push via ntfy:

- when an account leaves its first access request (at most 10 per hour),
- daily at 8:00 (Europe/Berlin) with the number of open requests, as long as there are any.

The message names only the app address (main or dev), never the address or the reason of the
person. Decide with `admin approve` or `admin reject` (see `server/README.md`); then the
reminder stops. Both servers use `NOTIFY_URL` from `.env`; empty turns it off.

One-time setup on the server, in `/opt/notenfeder`:

1. Users: `mario` (admin, for the phone) and `notenfeder-server` (may only publish):
   ```sh
   docker compose exec ntfy ntfy user add --role=admin mario
   docker compose exec ntfy ntfy user add notenfeder-server
   docker compose exec ntfy ntfy access notenfeder-server notenfeder-admin write-only
   docker compose exec ntfy ntfy token add notenfeder-server
   ```
2. In `.env`:
   ```sh
   NOTIFY_URL=https://ntfy.notenfeder.de/notenfeder-admin
   NOTIFY_TOKEN=tk_…   # output of "token add"
   ```
   Then `docker compose up -d` (restarts the servers with the new variables).
3. Phone: install the ntfy app, add the server `https://ntfy.notenfeder.de` with user `mario`,
   subscribe to the topic `notenfeder-admin`.
4. Test:
   ```sh
   source .env && curl -H "Authorization: Bearer $NOTIFY_TOKEN" -d Test "$NOTIFY_URL"
   ```

## Update

- **Sites:** every push deploys (see the main README, section "Deployment").
- **Servers:** the timer `notenfeder-update.timer` pulls new images every 30 minutes and
  restarts the changed containers. Right away: `systemctl start notenfeder-update.service`.
  Back to an old state: `SERVER_TAG_MAIN=<commit-sha>` in `.env`, then `docker compose up -d`.
- **This folder** (compose, Caddyfile, timer): copy the files again, then run the setup
  (without a key it keeps the existing one) and restart what changed:
  ```sh
  scp deploy/* deploy/.env.example root@<server>:/opt/notenfeder/
  ssh root@<server> "cd /opt/notenfeder && bash setup.sh && docker compose up -d"
  ```
  Caddy reads a changed Caddyfile only after `docker compose restart caddy`.
- **Ubuntu:** `unattended-upgrades` installs security updates.

## Backup

- Hetzner backups (7 days) cover the whole disk.
- Each server writes a SQLite copy of its database every day to
  `data/<main|dev>/backup/notenfeder-<date>.sqlite3` (the last 7). It does not depend on the
  state of Postgres on disk and restores with one command.
- Photos are files in `data/<main|dev>/blobs/`.

## Restore

1. Stop the server: `docker compose stop server-main`.
2. Empty its database:
   ```sh
   docker compose exec postgres psql -U notenfeder -d postgres \
     -c "DROP DATABASE notenfeder_main" -c "CREATE DATABASE notenfeder_main OWNER notenfeder"
   ```
3. Load the wanted daily backup:
   ```sh
   mkdir -p restore && cp data/main/backup/notenfeder-<date>.sqlite3 restore/
   chown -R 65532:65532 restore
   docker compose run --rm -v "$PWD/restore:/restore" server-main \
     migrate-sqlite /restore/notenfeder-<date>.sqlite3
   ```
4. `docker compose start server-main`. Changes after the backup are then missing on the
   server. Devices that were further along get `410 server_restored` on their next pull and
   upload all their data again (docs/protocol.md 4).

For an older state, restore a Hetzner backup of the whole server in the Hetzner Console.

## Commands

```sh
docker compose logs -f caddy server-main                       # logs
docker compose exec server-main /notenfeder-server admin pending   # accounts, see server/README.md
docker compose exec ntfy ntfy user list                           # ntfy users and access
docker compose exec postgres psql -U notenfeder notenfeder_main    # database shell
systemctl list-timers notenfeder-update.timer                      # next update check
```
