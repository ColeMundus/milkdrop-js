#!/bin/sh
cd "$(dirname "$0")" || exit 1
exec python3 serve.py "${1:-8733}"
