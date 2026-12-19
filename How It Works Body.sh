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

PORT="$(node -e '
const net = require("net");
(async () => {
  for (let p = 5173; p < 5400; p++) {
    const ok = await new Promise((resolve) => {
      const s = net.createServer();
      s.once("error", () => resolve(false));
      s.listen(p, () => s.close(() => resolve(true)));
    });
    if (ok) {
      console.log(p);
      return;
    }
  }
  process.exit(1);
})();
')" || {
  echo "Could not find a free port."
  exit 1
}

URL="http://127.0.0.1:${PORT}/"
echo "How It Works Body"
echo "$URL"

cd apps/web
npm run dev -- --port "$PORT" --strictPort &
pid=$!

cleanup() {
  kill "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

ready=0
for _ in $(seq 1 80); do
  if node -e "fetch(process.argv[1]).then(() => process.exit(0)).catch(() => process.exit(1))" "$URL" 2>/dev/null; then
    ready=1
    break
  fi
  if ! kill -0 "$pid" 2>/dev/null; then
    echo "The web app stopped before it was ready."
    exit 1
  fi
  sleep 0.25
done

if [ "$ready" -eq 1 ] && command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL" >/dev/null 2>&1 || echo "Open this in your browser: $URL"
else
  echo "Open this in your browser: $URL"
fi

wait "$pid"
