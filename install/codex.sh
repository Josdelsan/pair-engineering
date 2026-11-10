# Codex's layout: keep skills private to CODEX_HOME, not shared .agents.
plan_codex() {
  plan_skill_links
}

install_codex() {
  manage_agent codex "${CODEX_HOME:-$HOME/.codex}" AGENTS.md plan_codex
}
