#!/usr/bin/env bash
# Sets up a fresh Ubuntu server for Notenfeder. Run as root from /opt/notenfeder, the folder
# that holds the files of deploy/. Safe to run again, e.g. after a change of these files.
#
#   bash setup.sh "<public key of the GitHub Actions deploy key>"
#
# Afterwards: fill in .env, sign in to GHCR, then `docker compose up -d` (see README.md).
set -euo pipefail

DIR=/opt/notenfeder
DEPLOY_KEY="${1:-}"
# User of the server containers (distroless "nonroot")
CONTAINER_UID=65532

if [ "$(id -u)" != 0 ]; then
	echo "Run as root." >&2
	exit 1
fi
if [ "$(pwd)" != "$DIR" ]; then
	echo "Run from $DIR." >&2
	exit 1
fi

echo "== System updates and packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get upgrade -yq
apt-get install -yq docker.io docker-compose-v2 rsync unattended-upgrades
# The deploy key depends on rrsync, which the rsync package of Ubuntu 24.04 and later ships
test -x /usr/bin/rrsync || { echo "rrsync is missing." >&2; exit 1; }
systemctl enable --now docker unattended-upgrades

echo "== SSH: keys only"
cat >/etc/ssh/sshd_config.d/00-hardening.conf <<'CONF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
CONF
sshd -t
systemctl try-reload-or-restart ssh

echo "== Deploy user for GitHub Actions (rsync into $DIR/sites only)"
id deploy >/dev/null 2>&1 || useradd --create-home --shell /bin/bash deploy
install -d -o deploy -g deploy -m 700 /home/deploy/.ssh
if [ -n "$DEPLOY_KEY" ]; then
	# rrsync limits the key to rsync inside the sites folder: no shell, no other files
	echo "command=\"/usr/bin/rrsync $DIR/sites\",restrict $DEPLOY_KEY" >/home/deploy/.ssh/authorized_keys
	chown deploy:deploy /home/deploy/.ssh/authorized_keys
	chmod 600 /home/deploy/.ssh/authorized_keys
elif [ ! -s /home/deploy/.ssh/authorized_keys ]; then
	echo "No deploy key given; GitHub Actions cannot deploy yet."
fi

echo "== Folders"
# The deploy user must pass through; scp may have created the folder only for root
chmod 755 "$DIR"
install -d -o deploy -g deploy -m 755 sites sites/landing sites/app sites/app-dev
install -d -o "$CONTAINER_UID" -g "$CONTAINER_UID" -m 700 data/main data/dev
install -d -m 700 data/postgres data/ntfy

echo "== Configuration"
if [ ! -f .env ]; then
	cp .env.example .env
	sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$(openssl rand -hex 24)/" .env
	echo "Created .env with a new database password. Add the sign-in clients there."
fi
chmod 600 .env

echo "== Update timer"
cp notenfeder-update.service notenfeder-update.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now notenfeder-update.timer

echo "Done. Next: fill in .env, docker login ghcr.io, docker compose up -d"
