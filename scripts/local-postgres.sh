#!/usr/bin/env bash
#
# Start, stop and inspect a local PostgreSQL server for development.
#
# The server binaries are downloaded on first use from theseus-rs/postgresql-binaries,
# so no system package manager is required. Data lives outside the repository in
# ~/.local/share/canaveda by default. Override with CANAVEDA_PG_HOME, CANAVEDA_PG_DATA,
# CANAVEDA_PG_PORT, CANAVEDA_PG_USER and CANAVEDA_PG_DATABASE.

set -euo pipefail

PG_VERSION="${CANAVEDA_PG_VERSION:-19.0.0}"
PG_HOME="${CANAVEDA_PG_HOME:-$HOME/.local/share/canaveda}"
PG_DATA="${CANAVEDA_PG_DATA:-$PG_HOME/data}"
PG_PORT="${CANAVEDA_PG_PORT:-5432}"
PG_USER="${CANAVEDA_PG_USER:-canaveda}"
PG_DB="${CANAVEDA_PG_DATABASE:-canaveda}"
PG_BIN="$PG_HOME/pg/bin"

log() {
  printf '%s\n' "$*"
}

fail() {
  printf 'Error: %s\n' "$*" >&2
  exit 1
}

platform_asset() {
  local os arch
  os="$(uname -s)"
  arch="$(uname -m)"

  case "$os/$arch" in
    Linux/x86_64) printf 'x86_64-unknown-linux-gnu' ;;
    Linux/aarch64 | Linux/arm64) printf 'aarch64-unknown-linux-gnu' ;;
    Darwin/x86_64) printf 'x86_64-apple-darwin' ;;
    Darwin/arm64) printf 'aarch64-apple-darwin' ;;
    *) fail "unsupported platform $os/$arch. Install PostgreSQL manually and set CANAVEDA_PG_HOME." ;;
  esac
}

ensure_binaries() {
  if [[ -x "$PG_BIN/postgres" ]]; then
    return
  fi

  local asset url archive extract_dir
  asset="$(platform_asset)"
  url="https://github.com/theseus-rs/postgresql-binaries/releases/download/${PG_VERSION}/postgresql-${PG_VERSION}-${asset}.tar.gz"
  archive="$(mktemp -d)/postgresql.tar.gz"

  command -v curl >/dev/null 2>&1 || fail "curl is required to download PostgreSQL."
  mkdir -p "$PG_HOME"

  log "Downloading PostgreSQL $PG_VERSION for $asset..."
  curl -fsSL --retry 3 -o "$archive" "$url" || fail "could not download $url"

  extract_dir="$(mktemp -d)"
  tar xzf "$archive" -C "$extract_dir"
  rm -rf "$PG_HOME/pg"
  mv "$extract_dir/postgresql-${PG_VERSION}-${asset}" "$PG_HOME/pg"
  rm -rf "$extract_dir" "$(dirname "$archive")"

  [[ -x "$PG_BIN/postgres" ]] || fail "the PostgreSQL archive did not contain bin/postgres."
}

is_running() {
  "$PG_BIN/pg_ctl" -D "$PG_DATA" status >/dev/null 2>&1
}

ensure_initialized() {
  if [[ -f "$PG_DATA/PG_VERSION" ]]; then
    return
  fi

  log "Initializing PostgreSQL data directory at $PG_DATA..."
  mkdir -p "$PG_DATA"
  "$PG_BIN/initdb" -D "$PG_DATA" -U "$PG_USER" --auth=trust --encoding=UTF8 --locale=C
}

start() {
  ensure_binaries
  ensure_initialized

  if is_running; then
    log "PostgreSQL is already running on port $PG_PORT."
  else
    log "Starting PostgreSQL on port $PG_PORT..."
    "$PG_BIN/pg_ctl" \
      -D "$PG_DATA" \
      -l "$PG_HOME/server.log" \
      -o "-p $PG_PORT -k $PG_DATA -c listen_addresses=localhost" \
      -w start
  fi

  if ! "$PG_BIN/psql" -h localhost -p "$PG_PORT" -U "$PG_USER" -d postgres -tAc \
    "SELECT 1 FROM pg_database WHERE datname = '$PG_DB'" | grep -q 1; then
    log "Creating database $PG_DB..."
    "$PG_BIN/createdb" -h localhost -p "$PG_PORT" -U "$PG_USER" "$PG_DB"
  fi

  log ""
  log "PostgreSQL is ready."
  log "DATABASE_URL=postgresql://$PG_USER@localhost:$PG_PORT/$PG_DB"
}

stop() {
  ensure_binaries
  if ! is_running; then
    log "PostgreSQL is not running."
    return
  fi

  "$PG_BIN/pg_ctl" -D "$PG_DATA" -m fast -w stop
}

status() {
  ensure_binaries
  if is_running; then
    log "PostgreSQL is running on port $PG_PORT (data: $PG_DATA)."
    log "DATABASE_URL=postgresql://$PG_USER@localhost:$PG_PORT/$PG_DB"
  else
    log "PostgreSQL is not running."
    exit 1
  fi
}

case "${1:-start}" in
  start) start ;;
  stop) stop ;;
  restart)
    stop
    start
    ;;
  status) status ;;
  *)
    fail "usage: $0 {start|stop|restart|status}"
    ;;
esac
