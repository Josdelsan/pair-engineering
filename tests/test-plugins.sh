#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
base="$(mktemp -d "${TMPDIR:-/tmp}/pair-plugins.XXXXXX")"
trap 'rm -rf -- "$base"' EXIT
cd "$base"
unset PLUGIN_VERSION
for name in autonomous-execution coding delivery elicitation extra-opinion implementation-plan mockup-companion new-session-prompt verify writing-docs; do
  [ -s "$ROOT/skills/$name/SKILL.md" ] || { echo "Missing skill: $name" >&2; exit 1; }
done
if PLUGIN_VERSION=invalid bash "$ROOT/plugins/build.sh" invalid 2>/dev/null; then exit 1; fi
if bash "$ROOT/plugins/build.sh" --unknown invalid 2>/dev/null; then exit 1; fi
for mode in default versioned; do
  out="$(pwd -P)/plugins $mode"
  rules=("$ROOT/rules/core.md")
  if [ "$mode" = default ]; then
    version=0.1.0
    bash "$ROOT/plugins/build.sh" "$out"
  else
    version=1.12.3
    PLUGIN_VERSION="$version" bash "$ROOT/plugins/build.sh" "$out"
  fi
  [ "$(find "$out/antigravity/rules" -type f | wc -l)" -eq 1 ]
  for agent in claude codex opencode antigravity; do
    diff -r "$ROOT/skills" "$out/$agent/skills"
  done
  for manifest in "$out"/{antigravity,claude/.claude-plugin,codex/.codex-plugin}/plugin.json; do
    grep -Fq '"version":"'"$version"'"' "$manifest"
  done
  for rule in "${rules[@]}"; do
    { printf '%s\n' '---' 'trigger: always_on' '---'; cat "$rule"; } |
      cmp - "$out/antigravity/rules/${rule##*/}"
    cat "$rule"; printf '\n'
  done > expected
  cmp expected "$out/opencode/instructions.md"
  for agent in claude codex; do
    [ ! -e "$out/$agent/plugin.json" ]
    bash "$out/$agent/context.sh" > context
    head -1 context | grep -Fx "Installed instructions: $out/$agent/instructions.md"
    tail -n +3 context | cmp - expected
  done
  if bash "$ROOT/plugins/build.sh" "$out" 2>/dev/null; then exit 1; fi
done

# Reject metadata that the plugin cannot load and resources outside the package.
mkdir fixture
cp -R "$ROOT/plugins" "$ROOT/rules" "$ROOT/skills" fixture/
ln -s "$ROOT/README.md" fixture/skills/coding/external.md
if bash fixture/plugins/build.sh linked 2>/dev/null; then exit 1; fi
unlink fixture/skills/coding/external.md
printf 'No metadata\n' > fixture/skills/coding/SKILL.md
if bash fixture/plugins/build.sh malformed 2>/dev/null; then exit 1; fi
