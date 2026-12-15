#!/bin/sh
# Vercel build step: build the React frontend into frontend/dist.
set -e
cd frontend
npm ci --no-audit --no-fund
npm run build
# keep node_modules out of the Python function bundle
rm -rf node_modules
echo "Frontend built into frontend/dist"
