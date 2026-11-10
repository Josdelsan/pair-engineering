# OpenCode owns both its skill installation and its command aliases.
plan_opencode() {
  local name
  plan_skill_links
  mkdir "$work/commands"
  for name in elicitation autonomous-execution implementation-plan new-session-prompt; do
    # A removed canonical skill must not leave a dangling command alias.
    [ -f "$ROOT/skills/$name/SKILL.md" ] || continue
    printf '%s\n' '---' "description: Run the $name skill." '---' '' \
      "Load the \`$name\` skill and follow it for this request:" '' '$ARGUMENTS' \
      > "$work/commands/$name.md"
    printf 'F\t%s\tcommands/%s.md\t-\n' "$(cksum < "$work/commands/$name.md")" "$name" >> "$work/manifest"
  done
}

install_opencode() {
  manage_agent opencode "${XDG_CONFIG_HOME:-$HOME/.config}/opencode" AGENTS.md plan_opencode
}
