#!/usr/bin/env bash
# Double-click launcher for the How It Works Body web app.
cd "$(dirname "$(readlink -f "$0")")"
printf '\033]0;How It Works Body\007'

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "How It Works Body needs Node.js and npm."
  echo "Install them from https://nodejs.org and try again."
  exit 1
fi

if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  branch="$(git rev-parse --abbrev-ref HEAD)"
  if ! git fetch origin "$branch" || ! git merge --ff-only "origin/$branch"; then
    echo "Could not update. Starting the copy already on this computer."
  fi
fi

if [ ! -f apps/web/package.json ]; then
  echo "How It Works Body could not find the web app next to this launcher."
  exit 1
fi

if [ ! -d apps/web/node_modules/vite ]; then
  echo "Installing dependencies..."
  (cd apps/web && npm install) || {
    echo "Could not install dependencies."
    exit 1
  }
fi

cd apps/web
exec node scripts/launch.mjs
