# pair-engineering

A personal set of rules and skills for working with Claude Code, Codex, Antigravity CLI and OpenCode 2.

## Install

Choose one download. Both include plugins for all four agents.

- [Without Paseo](https://github.com/Josdelsan/pair-engineering/releases/latest/download/pair-engineering-no-paseo.zip) for standalone agents.
- [With Paseo](https://github.com/Josdelsan/pair-engineering/releases/latest/download/pair-engineering.zip) when the agents can reach the Paseo daemon.

Extract into a new directory and keep it. Run the following in Bash on macOS or Linux from your downloads directory.
For Paseo, replace the filename with `pair-engineering.zip`.

```bash
out="$HOME/pair-engineering-plugins"
unzip pair-engineering-no-paseo.zip -d "$out"
```

In the same shell, run only the commands for your agent.

```bash
# Claude Code
claude plugin marketplace add "$out"
claude plugin install pair-engineering@pair-engineering

# Codex
codex plugin marketplace add "$out"
codex plugin add pair-engineering@pair-engineering

# Antigravity CLI
agy plugin install "$out/antigravity"
```

**Codex** requires you to review and trust the plugin's `SessionStart` hook in `/hooks` after installation or changes.
Without trust the skills can appear while the rules are missing.

**OpenCode 2** users should add the absolute path printed by `echo "$out/opencode"` to the `plugins` array
in `~/.config/opencode/opencode.json`. Preserve existing entries. Start a fresh session in each agent.
