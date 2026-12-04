#!/usr/bin/env bash
# Parse options and dispatch. Installation decisions belong to install/<agent>.sh.
set -euo pipefail
umask 077
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
source "$ROOT/install/files.sh"
source "$ROOT/install/rules.sh"
AGENTS=()
WITH_PASEO=1
ACTION=install

usage() {
  printf '%s\n' 'Usage: ./install.sh [--claude] [--opencode] [--codex] [--antigravity] [--no-paseo] [--uninstall]' \
    'No agent flags selects all four. Combine flags to select several.' \
    '--no-paseo excludes rules/paseo.md. --uninstall removes managed entries only.' \
    'Keep this checkout. After git pull, rerun the installer and start a new session.'
}
for arg in "$@"; do
  case "$arg" in
    --claude) AGENTS+=(claude) ;;
    --opencode) AGENTS+=(opencode) ;;
    --codex) AGENTS+=(codex) ;;
    --antigravity) AGENTS+=(antigravity) ;;
    --no-paseo) WITH_PASEO=0 ;;
    --uninstall) ACTION=uninstall ;;
    -h|--help) usage; exit 0 ;;
    *) die "Unknown option: $arg" ;;
  esac
done
[ "${#AGENTS[@]}" -gt 0 ] || AGENTS=(claude opencode codex antigravity)
: "${HOME:?HOME must be set}"
SEEN=' '
for agent in "${AGENTS[@]}"; do
  case "$SEEN" in *" $agent "*) continue ;; esac
  SEEN="$SEEN$agent "
  source "$ROOT/install/$agent.sh"
  "install_$agent"
done
