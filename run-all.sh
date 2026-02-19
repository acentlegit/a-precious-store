#!/usr/bin/env bash
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "🚀 Starting Jewelry Living Space (Elite)..."

cd "$ROOT/backend"
cp -n .env.example .env 2>/dev/null || true
npm install
npm run dev &
B=$!

cd "$ROOT/frontend"
npm install
npm run dev &
F=$!

echo ""
echo "Backend  : http://localhost:9400"
echo "Frontend : http://localhost:5173"
echo ""

trap "kill $B $F 2>/dev/null || true" EXIT
wait
