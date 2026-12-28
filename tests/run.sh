#!/bin/sh
set -eu
DB=:memory: PORT=4381 node server.mjs &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$pid"
node tests/store.cjs
