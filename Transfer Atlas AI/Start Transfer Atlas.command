#!/bin/sh
set -eu
project_dir="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
if ! command -v python3 >/dev/null 2>&1; then
  printf '%s\n' 'Transfer Atlas requires Python 3.9 or later.' >&2
  exit 1
fi
exec python3 "$project_dir/start_transfer_atlas.py" "$@"
