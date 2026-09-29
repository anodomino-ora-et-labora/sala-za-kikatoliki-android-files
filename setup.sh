#!/usr/bin/env bash
# setup.sh — macOS/Linux entry point for scripts/setup.js.
# Usage (from the project root):  ./setup.sh
set -e
cd "$(dirname "$0")"
node scripts/setup.js