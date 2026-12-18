#!/usr/bin/env bash
# Package local marketplaces and standalone plugins without changing agent profiles.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
die() { printf 'pair-engineering: %s\n' "$*" >&2; exit 1; }

rules=("$ROOT/rules/core.md")
if [ "${1:-}" = --no-paseo ]; then shift; else rules+=("$ROOT/rules/paseo.md"); fi
[ "$#" -eq 1 ] && [ -n "$1" ] && [[ "$1" != -* ]] || die 'Usage: bash plugins/build.sh [--no-paseo] NEW_DIRECTORY'
version="${PLUGIN_VERSION-0.1.0}"
[[ "$version" =~ ^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$ ]] || die 'Expected PLUGIN_VERSION in X.Y.Z format'
out="$1"
mkdir "$out"
work="$(mktemp -d "${TMPDIR:-/tmp}/pair-pack.XXXXXX")"
trap 'rm -rf -- "$work"' EXIT
# Package only flat, regular skill resources with the metadata OpenCode reads.
for path in "$ROOT"/skills/*; do
  name="${path##*/}"
  [[ -d "$path" && ! -L "$path" && "$name" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || die "Invalid skill: $name"
  mkdir -p "$work/skills/$name"
  for file in "$path"/*; do
    [[ -f "$file" && ! -L "$file" && "${file##*/}" =~ ^[A-Za-z0-9][A-Za-z0-9._-]*$ ]] || die "Invalid resource: $file"
    cp "$file" "$work/skills/$name/"
  done
  awk -v name="$name" '
    NR == 1 && $0 != "---" { exit 1 }
    NR == 2 && $0 != "name: " name { exit 1 }
    NR == 3 && !/^description: [^[:space:]]/ { exit 1 }
    NR == 4 { exit ($0 != "---") }
    END { if (NR < 4) exit 1 }
  ' "$work/skills/$name/SKILL.md" || die "Invalid skill metadata: $name"
done
for agent in claude codex opencode antigravity; do
  mkdir "$out/$agent"
  cp -R "$work/skills" "$out/$agent/"
done

for rule in "${rules[@]}"; do
  cat "$rule" >> "$work/instructions.md"
  printf '\n' >> "$work/instructions.md"
done
cp "$ROOT/plugins/opencode.js" "$out/opencode/index.js"
cp "$work/instructions.md" "$out/opencode/"

info='"name":"pair-engineering","version":"'"$version"'","description":"Pair engineering rules and skills"'
mkdir "$out/antigravity/rules"
printf '{"$schema":"https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",%s}\n' "$info" > "$out/antigravity/plugin.json"
for rule in "${rules[@]}"; do
  { printf '%s\n' '---' 'trigger: always_on' '---'; cat "$rule"; } > "$out/antigravity/rules/${rule##*/}"
done

# A root plugin.json masks Codex's native SessionStart hook in CLI 0.170.
for agent in claude codex; do
  package="$out/$agent"
  mkdir "$package/.$agent-plugin" "$package/hooks"
  printf '{%s}\n' "$info" > "$package/.$agent-plugin/plugin.json"
  cp "$ROOT/plugins/context.sh" "$work/instructions.md" "$package/"
  root='${PLUGIN_ROOT}'
  if [ "$agent" = claude ]; then root='${CLAUDE_PLUGIN_ROOT}'; fi
  cat > "$package/hooks/hooks.json" <<JSON
{"hooks":{"SessionStart":[{"hooks":[{"type":"command","command":"bash \"$root/context.sh\""}]}]}}
JSON
done

mkdir -p "$out/.claude-plugin" "$out/.agents/plugins"
cat > "$out/.claude-plugin/marketplace.json" <<'JSON'
{"name":"pair-engineering","owner":{"name":"pair-engineering"},
 "plugins":[{"name":"pair-engineering","source":"./claude"}]}
JSON
cat > "$out/.agents/plugins/marketplace.json" <<'JSON'
{"name":"pair-engineering","plugins":[{"name":"pair-engineering",
 "source":{"source":"local","path":"./codex"},"category":"Productivity",
 "policy":{"installation":"AVAILABLE","authentication":"ON_INSTALL"}}]}
JSON
