#!/usr/bin/env bash
# Keep the entry point an orchestrator, not an agent implementation.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
fail() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }
if grep -Eq 'SKILL\.md|AGENTS\.md|CLAUDE\.md|manage_agent\(|cksum|Load the|\.pair-engineering' "$ROOT/install.sh"; then
  fail 'install.sh contains installation mechanics or agent-specific content'
fi
for agent in claude codex opencode; do
  grep -Fq 'plan_skill_links' "$ROOT/install/$agent.sh" || fail "$agent does not own its capability plan"
done
grep -Fq 'plan_skill_copies' "$ROOT/install/antigravity.sh" || fail 'antigravity does not own its capability plan'
grep -Fq 'Load the' "$ROOT/install/opencode.sh" || fail 'OpenCode does not own its command rendering'
for helper in "$ROOT/install/files.sh" "$ROOT/install/rules.sh"; do
  [ -f "$helper" ] || fail "missing shared helper: $helper"
  if grep -Eq 'CLAUDE_CONFIG_DIR|CODEX_HOME|XDG_CONFIG_HOME|plan_claude|plan_codex|plan_opencode|plan_antigravity|Load the' "$helper"; then
    fail "shared helper contains agent-specific decisions: $helper"
  fi
done
printf 'PASS: root dispatches; agents own their plans; helpers contain no agent-specific decisions.\n'
