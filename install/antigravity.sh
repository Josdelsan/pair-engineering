# Antigravity CLI's layout. It does not follow symlinked skills, so skills are copied.
plan_antigravity() {
  plan_skill_copies
}

install_antigravity() {
  manage_agent antigravity "$HOME/.gemini/config" AGENTS.md plan_antigravity
}
