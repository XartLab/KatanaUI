#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Deprecated shim: KatanaUI now strictly enforces Node.js 26 ('Lithium' LTS, >=26.13.0 <27).
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
echo "[KatanaUI] Note: verify_on_node22.sh is superseded by verify_on_node26.sh (Node.js 26 'Lithium' LTS enforced)." >&2
exec bash "$SCRIPT_DIR/verify_on_node26.sh" "$@"
