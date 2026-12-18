#!/usr/bin/env bash
# Optional native catalog smoke check. Requires Codex/OpenCode; no model requests.
set -euo pipefail
umask 077
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
BASE="$(mktemp -d "${TMPDIR:-/tmp}/pair-native.XXXXXX")"
PID=''
OCPID=''
cleanup() {
  if [ -n "$PID" ]; then kill "$PID" 2>/dev/null || :; wait "$PID" 2>/dev/null || :; fi
  if [ -n "$OCPID" ]; then kill "$OCPID" 2>/dev/null || :; wait "$OCPID" 2>/dev/null || :; fi
  rm -rf -- "$BASE"
}
trap cleanup EXIT
export HOME="$BASE/home" CLAUDE_CONFIG_DIR="$BASE/home/.claude" CODEX_HOME="$BASE/home/.codex"
export XDG_CONFIG_HOME="$HOME/.config" XDG_DATA_HOME="$HOME/.local/share" XDG_CACHE_HOME="$HOME/.cache" XDG_STATE_HOME="$HOME/.local/state"
export OPENCODE_TEST_HOME="$HOME" OPENCODE_DISABLE_AUTOUPDATE=true OPENCODE_DISABLE_DEFAULT_PLUGINS=true OPENCODE_DISABLE_MODELS_FETCH=true
unset OPENCODE_CONFIG OPENCODE_CONFIG_DIR OPENCODE_CONFIG_CONTENT
mkdir -p "$HOME"
cd "$BASE"
bash "$ROOT/install.sh" --no-paseo
oc_major="$(opencode --version | sed -E 's/^[^0-9]*([0-9]+).*/\1/')"
if [ "$oc_major" -ge 2 ]; then
  # OpenCode 2 dropped `debug skill`, `debug config` now lists sources only, and the shared background
  # service keeps a fixed port. Ask a private server in this sandbox for the catalogs instead.
  opencode serve --hostname 127.0.0.1 --port 0 > "$BASE/opencode.log" 2>&1 &
  OCPID=$!
  oc_url=''; oc_pw=''
  for _ in $(seq 1 30); do
    oc_url="$(sed -n 's#^server listening on \(http://[^ ]*\)$#\1#p' "$BASE/opencode.log" | head -n 1)"
    oc_pw="$(sed -n 's/^server password //p' "$BASE/opencode.log" | head -n 1)"
    [ -n "$oc_url" ] && [ -n "$oc_pw" ] && break
    sleep 1
  done
  [ -n "$oc_url" ] && [ -n "$oc_pw" ] || { echo 'OpenCode startup incomplete' >&2; exit 1; }
  oc_get() { curl -fsS -m 3 -u "opencode:$oc_pw" "$oc_url/api/$1"; }
  cmd_re() { printf '"name"[[:space:]]*:[[:space:]]*"%s"' "$1"; }
  # The two catalogs can finish scanning independently.
  catalogs_ready() {
    local dir name
    for name in elicitation autonomous-execution implementation-plan new-session-prompt; do
      grep -Eq "$(cmd_re "$name")" "$BASE/config.json" || return 1
    done
    for dir in "$ROOT"/skills/*; do
      grep -Eq "$(cmd_re "${dir##*/}")" "$BASE/skills.json" || return 1
    done
  }
  deadline=$((SECONDS + 30))
  until oc_get command > "$BASE/config.json" && oc_get skill > "$BASE/skills.json" && catalogs_ready; do
    [ "$SECONDS" -lt "$deadline" ] || { echo 'OpenCode catalogs incomplete' >&2; exit 1; }
    sleep 1
  done
else
  opencode debug config > "$BASE/config.json"
  opencode debug skill > "$BASE/skills.json"
  cmd_re() { printf '"%s"[[:space:]]*:' "$1"; }
fi
for name in elicitation autonomous-execution implementation-plan new-session-prompt; do
  count="$(grep -Eo "$(cmd_re "$name")" "$BASE/config.json" | wc -l)"
  [ "$count" -eq 1 ]
  printf 'OpenCode command: %s = %s\n' "$name" "$count"
done
for name in extra-opinion mockup-companion; do
  if grep -Eq "$(cmd_re "$name")" "$BASE/config.json"; then exit 1; fi
done
for dir in "$ROOT"/skills/*; do
  name="${dir##*/}"
  count="$(grep -Eo '"name"[[:space:]]*:[[:space:]]*"'"$name"'"' "$BASE/skills.json" | wc -l)"
  [ "$count" -eq 1 ]
  printf 'OpenCode skill: %s = %s\n' "$name" "$count"
done
mkfifo "$BASE/in" "$BASE/out"
exec 3<>"$BASE/in" 4<>"$BASE/out"
codex app-server < "$BASE/in" > "$BASE/out" 3>&- 4>&- 2> "$BASE/codex.log" &
PID=$!
printf '%s\n' '{"id":1,"method":"initialize","params":{"clientInfo":{"name":"pair-bash-smoke","version":"0.1"}}}' '{"method":"initialized","params":{}}' '{"id":2,"method":"skills/list","params":{"cwds":["'"$BASE"'"],"forceReload":true}}' >&3
found=0
while IFS= read -r -t 20 line <&4; do
  if printf '%s' "$line" | grep -Eq '"id"[[:space:]]*:[[:space:]]*2([,}[:space:]])'; then
    printf '%s\n' "$line" > "$BASE/codex.json"; found=1; break
  fi
done
[ "$found" -eq 1 ] || { echo 'Codex skills/list unavailable' >&2; exit 1; }
for dir in "$ROOT"/skills/*; do
  name="${dir##*/}"
  count="$(grep -Eo '"name"[[:space:]]*:[[:space:]]*"'"$name"'"' "$BASE/codex.json" | wc -l)"
  [ "$count" -eq 1 ]
  printf 'Codex skill: %s = %s\n' "$name" "$count"
done
printf 'Native catalog checks passed; no model requests made.\n'
