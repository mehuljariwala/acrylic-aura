#!/bin/sh
set -eu
unset DATABASE_URL VERCEL RAZORPAY_KEY_ID RAZORPAY_KEY_SECRET RAZORPAY_WEBHOOK_SECRET
node tests/payments.mjs
DB=:memory: PORT=4382 node --import ./tests/mock-gateway.mjs server.mjs &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
kill -0 "$pid"
node tests/payment-browser.cjs
