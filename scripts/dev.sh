#!/usr/bin/env bash
# Start the backend and frontend together. Run the one-time installs from the README first.
set -e
root="$(cd "$(dirname "$0")/.." && pwd)"

if [ -x "$root/backend/.venv/bin/python" ]; then
  py="$root/backend/.venv/bin/python"
elif [ -x "$root/backend/.venv/Scripts/python.exe" ]; then
  py="$root/backend/.venv/Scripts/python.exe"
else
  echo "Create the backend virtualenv first (see README)." >&2
  exit 1
fi

(cd "$root/backend" && "$py" run.py) &
backend=$!
trap 'kill $backend 2>/dev/null' EXIT

cd "$root/frontend"
npm run dev
