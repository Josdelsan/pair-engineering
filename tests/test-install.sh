#!/usr/bin/env bash
# Integration tests using temporary checkouts and agent directories only.
set -euo pipefail
SOURCE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
BASE="$(mktemp -d "${TMPDIR:-/tmp}/pair-install-test.XXXXXX")"
BASE="$(cd "$BASE" && pwd -P)"
trap 'rm -rf -- "$BASE"' EXIT
REPO="$BASE/checkout with spaces"
mkdir -p "$REPO"
cp -R "$SOURCE/rules" "$SOURCE/skills" "$SOURCE/install" "$REPO/"
cp "$SOURCE/install.sh" "$REPO/"
export HOME="$BASE/home"
export CLAUDE_CONFIG_DIR="$HOME/.claude" CODEX_HOME="$HOME/.codex"
export XDG_CONFIG_HOME="$HOME/.config"
mkdir -p "$HOME"
fail() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }

bash "$REPO/install.sh" --opencode --no-paseo
for name in elicitation autonomous-execution implementation-plan new-session-prompt; do
  [ -L "$HOME/.config/opencode/skills/$name" ] || fail "$name must be installed as a skill"
  command="$HOME/.config/opencode/commands/$name.md"
  [ -f "$command" ] || fail "$name must also be a command"
  grep -Fq "Load the \`$name\` skill" "$command" || fail "command must reference its skill"
  grep -Fq '$ARGUMENTS' "$command" || fail "command must pass arguments"
done
for name in extra-opinion mockup-companion; do
  [ -L "$HOME/.config/opencode/skills/$name" ] || fail "$name must be a skill"
  [ ! -e "$HOME/.config/opencode/commands/$name.md" ] || fail "$name must not be a command"
done
[ ! -e "$HOME/.claude" ] || fail 'OpenCode must not install Claude'
[ ! -e "$HOME/.codex" ] || fail 'OpenCode must not install Codex'
COUNT=0
pass() { COUNT=$((COUNT+1)); printf 'PASS: %s\n' "$*"; }
run_install() { bash "$REPO/install.sh" "$@" > "$BASE/output" 2>&1 || { cat "$BASE/output" >&2; fail 'installer failed'; }; }
expect_failure() { if bash "$REPO/install.sh" "$@" > "$BASE/output" 2>&1; then fail 'installer unexpectedly succeeded'; fi; }
snapshot() {
  { find "$HOME" -type f -exec cksum {} \;
    while IFS= read -r link; do printf '%s -> %s\n' "$link" "$(readlink "$link")"; done < <(find "$HOME" -type l)
  } | LC_ALL=C sort
}
new_case() {
  REPO="$BASE/case-$COUNT/checkout with spaces"; HOME="$BASE/case-$COUNT/home"
  mkdir -p "$REPO" "$HOME"
  cp -R "$SOURCE/rules" "$SOURCE/skills" "$SOURCE/install" "$REPO/"; cp "$SOURCE/install.sh" "$REPO/"
  export HOME CLAUDE_CONFIG_DIR="$HOME/.claude" CODEX_HOME="$HOME/.codex" XDG_CONFIG_HOME="$HOME/.config"
}
pass 'OpenCode has all skills and exactly the requested command references'
run_install
check_install() {
  local mode="$1" config instructions dir name dest file installed link
  {
    echo '<!-- BEGIN pair-engineering -->'
    cat "$REPO/rules/core.md"; printf '\n\n'
    if [ "$mode" = paseo ]; then cat "$REPO/rules/paseo.md"; printf '\n\n'; fi
    echo '<!-- END pair-engineering -->'
  } > "$BASE/expected"
  for config in "$CLAUDE_CONFIG_DIR" "$CODEX_HOME" "$XDG_CONFIG_HOME/opencode" "$HOME/.gemini/config"; do
    instructions="$config/AGENTS.md"
    if [ "$config" = "$CLAUDE_CONFIG_DIR" ]; then instructions="$config/CLAUDE.md"; fi
    cmp -s "$BASE/expected" "$instructions" || fail "wrong $mode block in $instructions"
    grep -Fq 'Load `coding` and `verify` before the first code edit' "$instructions" || fail "missing pre-edit routing in $instructions"
    grep -Fq '`writing-docs`' "$instructions" || fail "missing docs routing in $instructions"
    grep -Fq '`delivery`' "$instructions" || fail "missing delivery routing in $instructions"
    for link in skills/coding/git.md skills/verify/local-data.md skills/extra-opinion/delegation.md; do
      grep -Fq "\`$link\`" "$instructions" && [ -f "$config/$link" ] || fail "unresolved $link from $instructions"
    done
    for dir in "$REPO"/skills/*; do
      name="${dir##*/}"; dest="$config/skills/$name"
      if [ "$config" = "$HOME/.gemini/config" ]; then
        [ -d "$dest" ] && [ ! -L "$dest" ] || fail "expected copied directory $dest"
      else
        [ -L "$dest" ] && [ "$(readlink "$dest")" = "$dir" ] || fail "wrong link $dest"
      fi
      for file in "$dir"/*; do
        installed="$dest/${file##*/}"
        [ ! -L "$installed" ] && cmp -s "$file" "$installed" || fail "missing or changed $installed"
        while IFS= read -r link; do
          [ -f "$dest/$link" ] || fail "unresolved $link from $installed"
        done < <(grep -Eo '\]\([a-zA-Z0-9./_-]+\.md([#][a-zA-Z0-9_-]+)?\)' "$installed" | sed -E 's/^..//; s/[#)].*$//')
      done
    done
  done
}
check_install paseo
[ "$(find "$HOME/.config/opencode/commands" -type f | wc -l)" -eq 4 ] || fail 'unexpected command count'
pass 'default installs all agents; Antigravity skills are copies'
snapshot > "$BASE/before"; run_install --claude --opencode --codex --antigravity --claude; snapshot > "$BASE/after"
cmp -s "$BASE/before" "$BASE/after" || fail 'reinstall changed contents or duplicated entries'
pass 'idempotent reinstall and repeated selectors'
paseo="$(head -n 1 "$REPO/rules/paseo.md")"
run_install --claude --no-paseo
if grep -Fq "$paseo" "$HOME/.claude/CLAUDE.md"; then fail 'Paseo not excluded'; fi
grep -Fq "$paseo" "$HOME/.codex/AGENTS.md" || fail 'another agent was changed'
run_install --claude; grep -Fq "$paseo" "$HOME/.claude/CLAUDE.md" || fail 'Paseo not reenabled'
pass 'no-paseo is scoped and reversible'

run_install --no-paseo
check_install portable
run_install
check_install paseo
pass 'all agents preserve resources and routing across both rule modes'

# Simulate the six-skill layout and old managed block without requiring Git history.
new_case
mv "$REPO/skills" "$BASE/current-skills"
mv "$REPO/rules" "$BASE/current-rules"
mkdir "$REPO/skills" "$REPO/rules"
for name in autonomous-execution elicitation extra-opinion implementation-plan mockup-companion new-session-prompt; do
  mkdir "$REPO/skills/$name"
  printf '%s\n' '---' "name: $name" 'description: Previous version' '---' > "$REPO/skills/$name/SKILL.md"
done
printf 'Previous rules\n' > "$REPO/rules/coding.md"
run_install
mv "$REPO/skills" "$BASE/old-skills"; mv "$REPO/rules" "$BASE/old-rules"
mv "$BASE/current-skills" "$REPO/skills"; mv "$BASE/current-rules" "$REPO/rules"
run_install
check_install paseo
run_install --uninstall
[ "$(find "$HOME" -type f -o -type l | wc -l)" -eq 0 ] || fail 'upgrade left managed files'
pass 'upgrade replaces old rules and installs new skills and references'

new_case
mkdir -p "$HOME/.claude" "$HOME/.codex"
printf 'My rules without a newline' > "$HOME/.claude/CLAUDE.md"
printf '# My rules\r\nKeep CRLF.\r\n' > "$HOME/.codex/AGENTS.md"
cp "$HOME/.claude/CLAUDE.md" "$BASE/original"; cp "$HOME/.codex/AGENTS.md" "$BASE/crlf"
chmod 640 "$HOME/.claude/CLAUDE.md"
run_install
printf '\r\nLater text without a newline' >> "$HOME/.claude/CLAUDE.md"
printf '\r\nLater text without a newline' >> "$BASE/original"
run_install --no-paseo; run_install --uninstall
cmp -s "$HOME/.claude/CLAUDE.md" "$BASE/original" || fail 'unrelated text changed'
cmp -s "$HOME/.codex/AGENTS.md" "$BASE/crlf" || fail 'CRLF changed'
mode="$(ls -ld "$HOME/.claude/CLAUDE.md" | awk '{print substr($1,1,10)}')"
[ "$mode" = '-rw-r-----' ] || fail "mode changed: $mode"
run_install --uninstall
pass 'uninstall preserves original bytes, later text and permissions'

new_case
mkdir -p "$HOME/.config/opencode/commands"; printf 'Foreign command' > "$HOME/.config/opencode/commands/elicitation.md"
snapshot > "$BASE/before"; expect_failure --opencode; snapshot > "$BASE/after"
cmp -s "$BASE/before" "$BASE/after" || fail 'conflict changed files'
pass 'foreign conflicts cause no writes'
new_case
run_install --opencode; printf '\nLocal edit\n' >> "$HOME/.config/opencode/commands/elicitation.md"
snapshot > "$BASE/before"; expect_failure --opencode; expect_failure --opencode --uninstall; snapshot > "$BASE/after"
cmp -s "$BASE/before" "$BASE/after" || fail 'edited command changed'
pass 'edited commands block update and uninstall'
new_case
run_install --claude
awk '/<!-- END pair-engineering -->/ { print "Local edit" } { print }' "$HOME/.claude/CLAUDE.md" > "$BASE/edited"
cp "$BASE/edited" "$HOME/.claude/CLAUDE.md"
snapshot > "$BASE/before"; expect_failure --claude; expect_failure --claude --uninstall; snapshot > "$BASE/after"
cmp -s "$BASE/before" "$BASE/after" || fail 'edited rules changed'
pass 'edited rule blocks are preserved'

new_case
run_install; rm "$HOME/.codex/skills/elicitation"; rm -rf "$REPO/skills/extra-opinion" "$REPO/skills/new-session-prompt"
run_install
[ -L "$HOME/.codex/skills/elicitation" ] || fail 'missing link not repaired'
[ ! -L "$HOME/.claude/skills/extra-opinion" ] || fail 'obsolete skill remains'
[ ! -e "$HOME/.config/opencode/commands/new-session-prompt.md" ] || fail 'obsolete command remains'
[ ! -e "$HOME/.gemini/config/skills/extra-opinion" ] || fail 'obsolete Antigravity skill directory remains'
pass 'updates repair missing entries and prune removed capabilities'
new_case
run_install --antigravity
printf '\nNew canonical text\n' >> "$REPO/skills/elicitation/SKILL.md"
run_install --antigravity
cmp -s "$REPO/skills/elicitation/SKILL.md" "$HOME/.gemini/config/skills/elicitation/SKILL.md" || fail 'Antigravity copy not refreshed'
pass 'rerunning refreshes Antigravity skill copies'
new_case
mkdir -p "$HOME/.gemini/config/skills/foreign"; printf 'Foreign skill' > "$HOME/.gemini/config/skills/foreign/SKILL.md"
run_install --antigravity; run_install --antigravity --uninstall
[ "$(cat "$HOME/.gemini/config/skills/foreign/SKILL.md")" = 'Foreign skill' ] || fail 'foreign skill changed'
[ "$(find "$HOME/.gemini" -type f | wc -l)" -eq 1 ] || fail 'managed Antigravity files remain'
[ "$(find "$HOME/.gemini/config/skills" -mindepth 1 -type d | wc -l)" -eq 1 ] || fail 'managed skill directories remain'
pass 'Antigravity uninstall leaves foreign skills and no empty managed directories'
new_case
run_install --antigravity; printf '\nLocal edit\n' >> "$HOME/.gemini/config/skills/mockup-companion/reference.md"
snapshot > "$BASE/before"; expect_failure --antigravity; expect_failure --antigravity --uninstall; snapshot > "$BASE/after"
cmp -s "$BASE/before" "$BASE/after" || fail 'edited Antigravity skill changed'
pass 'edited Antigravity skill files block update and uninstall'
new_case
run_install; mv "$REPO" "$BASE/moved checkout"; REPO="$BASE/moved checkout"; run_install
check_install paseo
[ "$(readlink "$HOME/.claude/skills/elicitation")" = "$REPO/skills/elicitation" ] || fail 'checkout not retargeted'
cmp -s "$HOME/.config/opencode/skills/mockup-companion/reference.md" "$REPO/skills/mockup-companion/reference.md" || fail 'resource missing'
pass 'moving the checkout preserves complete skill resources'
rm -rf "$REPO/rules" "$REPO/skills"; run_install --uninstall
[ "$(find "$HOME" -type f -o -type l | wc -l)" -eq 0 ] || fail 'managed files remain'
pass 'uninstall needs no canonical content'

new_case
expect_failure --claude --unknown; run_install --help
[ "$(find "$HOME" -type f -o -type l | wc -l)" -eq 0 ] || fail 'flags or help wrote files'
export CLAUDE_CONFIG_DIR="$HOME/custom claude" CODEX_HOME="$HOME/custom codex" XDG_CONFIG_HOME="$HOME/custom xdg"
run_install --no-paseo
[ -f "$CLAUDE_CONFIG_DIR/CLAUDE.md" ] && [ -f "$CODEX_HOME/AGENTS.md" ] && [ -f "$XDG_CONFIG_HOME/opencode/AGENTS.md" ] || fail 'custom path ignored'
pass 'flags and custom configuration directories work'
new_case
printf 'No frontmatter\n' > "$REPO/skills/elicitation/SKILL.md"; expect_failure --opencode; expect_failure --antigravity
[ "$(find "$HOME" -type f -o -type l | wc -l)" -eq 0 ] || fail 'bad metadata caused writes'
pass 'bad metadata fails before writes'

new_case
mkdir -p "$HOME/.claude"; printf 'Foreign target' > "$BASE/foreign"
ln -s "$BASE/foreign" "$HOME/.claude/CLAUDE.md"
snapshot > "$BASE/before"; expect_failure --claude; snapshot > "$BASE/after"
cmp -s "$BASE/before" "$BASE/after" || fail 'symlinked instructions changed'
[ "$(cat "$BASE/foreign")" = 'Foreign target' ] || fail 'foreign target changed'
pass 'symlinked instructions are not followed'
new_case
run_install --opencode
printf 'F\t0 0\t../../foreign\t-\n' >> "$HOME/.config/opencode/.pair-engineering/manifest"
snapshot > "$BASE/before"; expect_failure --opencode --uninstall; snapshot > "$BASE/after"
cmp -s "$BASE/before" "$BASE/after" || fail 'invalid manifest caused writes'
pass 'manifest paths cannot escape the agent directories'
new_case
run_install --claude
sed '/<!-- BEGIN pair-engineering -->/d; /<!-- END pair-engineering -->/d' "$HOME/.claude/CLAUDE.md" > "$BASE/no-markers"
cp "$BASE/no-markers" "$HOME/.claude/CLAUDE.md"
snapshot > "$BASE/before"; expect_failure --claude; snapshot > "$BASE/after"
cmp -s "$BASE/before" "$BASE/after" || fail 'missing markers caused duplicated rules'
pass 'missing managed markers do not duplicate rule text'

new_case
TOOLS="$BASE/standard-tools"; mkdir "$TOOLS"
for tool in bash dirname awk cat head dd cmp cksum cp ln mkdir mktemp mv rm rmdir grep readlink tail wc; do
  ln -s "$(command -v "$tool")" "$TOOLS/$tool"
done
PATH="$TOOLS" bash "$REPO/install.sh" > "$BASE/output" 2>&1 || { cat "$BASE/output" >&2; fail 'nonstandard dependency'; }
pass 'installation works without Python or third-party tools in PATH'
[ ! -e "$SOURCE/install/files.py" ] && [ ! -e "$SOURCE/tests/test_install.py" ] && [ ! -e "$SOURCE/tests/smoke_native.py" ] || fail 'Python files remain'
pass 'implementation and tests are Bash-only'
printf '\n%s checks passed.\n' "$COUNT"
