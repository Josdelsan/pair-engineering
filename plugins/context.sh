#!/usr/bin/env bash
# Both SessionStart hosts accept plain text on stdout.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"
printf 'Installed instructions: %s/instructions.md\n' "$(pwd -P)"
printf 'Use the pair-engineering: prefix for these plugin skills.\n'
cat instructions.md
