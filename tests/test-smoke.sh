#!/usr/bin/env bash
# Drive the real smoke script with partial local responses and a synthetic credential.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
BASE="$(mktemp -d "${TMPDIR:-/tmp}/pair-fixture.XXXXXX")"
trap 'rm -rf -- "$BASE"' EXIT
export PATH="$BASE:$PATH" FIXTURE="$BASE"
cat > "$BASE/opencode" <<'STUB'
#!/usr/bin/env bash
echo 'server password synthetic-sentinel'
if [ "$CASE" = delayed ]; then echo 'server listening on http://127.0.0.1:1234'; fi
STUB
cat > "$BASE/curl" <<'STUB'
#!/usr/bin/env bash
case "$*" in
  */command) for name in elicitation autonomous-execution implementation-plan new-session-prompt verify delivery; do
    echo "{\"name\":\"$name\"}"
  done ;;
  */skill)
    if [ ! -e "$FIXTURE/scanned" ]; then touch "$FIXTURE/scanned"; echo '[]'; exit; fi
    for dir in "$PWD"/plugins/opencode/skills/*; do echo "{\"name\":\"${dir##*/}\"}"; done ;;
esac
STUB
# The app server returns the entire response on one line.
cat > "$BASE/codex" <<'STUB'
#!/usr/bin/env bash
if [ "$1" = plugin ]; then exit 0; fi
printf '{"id":2,"skills":[null'
for dir in "$PWD"/plugins/codex/skills/*; do printf ',{"name":"pair-engineering:%s"}' "${dir##*/}"; done
echo ']}'
STUB
printf '%s\n' '#!/usr/bin/env bash' '/bin/sleep 0.02' > "$BASE/sleep"
chmod +x "$BASE"/{opencode,curl,codex,sleep}
failed=0
if CASE=incomplete bash "$ROOT/tests/smoke-native.sh" > "$BASE/log" 2>&1 || ! grep -q "OpenCode startup incomplete" "$BASE/log" || grep -q synthetic-sentinel "$BASE/log"; then
  echo 'FAIL: incomplete startup must fail without printing credentials' >&2
  failed=1
fi
if ! CASE=delayed bash "$ROOT/tests/smoke-native.sh" > "$BASE/log" 2>&1 || ! grep -Eq "OpenCode skill: verify =[[:space:]]+1$" "$BASE/log"; then
  echo 'FAIL: a command catalog must not mask a pending skill catalog' >&2
  failed=1
fi
exit "$failed"
