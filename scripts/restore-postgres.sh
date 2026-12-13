#!/usr/bin/env bash
set -Eeuo pipefail

if [[ $# -ne 2 ]]; then
  echo "Usage: $0 <backup.dump> <existing-empty-target-database>" >&2
  echo "This script never drops or cleans database objects. Restore into a newly created empty database." >&2
  exit 2
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_FILE="$(realpath "$1")"
TARGET_DB="$2"
COMPOSE_FILE="${COMPOSE_FILE:-$ROOT_DIR/docker-compose.prod.yml}"
ENV_FILE="${ENV_FILE:-$ROOT_DIR/.env.production}"

[[ -s "$BACKUP_FILE" ]] || { echo "Backup does not exist or is empty" >&2; exit 1; }
[[ -f "$ENV_FILE" ]] || { echo "Missing environment file: $ENV_FILE" >&2; exit 1; }
[[ "$TARGET_DB" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || { echo "Invalid target database name" >&2; exit 1; }

docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" exec -T postgres \
  pg_restore -U postgres --no-owner --no-acl --exit-on-error -d "$TARGET_DB" < "$BACKUP_FILE"
echo "Restore completed into $TARGET_DB. Validate it before switching application traffic."
