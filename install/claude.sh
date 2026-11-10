# Claude Code's layout and capability plan.
plan_claude() {
  plan_skill_links
}

install_claude() {
  manage_agent claude "${CLAUDE_CONFIG_DIR:-$HOME/.claude}" CLAUDE.md plan_claude
}
