#!/usr/bin/env bash
set -euo pipefail
exec python3 tools/publish_launch_json.py "$@"
