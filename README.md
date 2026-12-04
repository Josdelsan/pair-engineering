# pair-engineering

My personal (and heavily opinionated) harness for working with Claude Code, OpenCode, Codex and Antigravity CLI through Paseo. It contains the rules and skills I use across all four agents.

## Installation

Requires Bash and the standard macOS/Linux command-line tools.

```bash
git clone https://github.com/Josdelsan/pair-engineering.git
cd pair-engineering

./install.sh --claude              # Claude Code
./install.sh --opencode            # OpenCode
./install.sh --codex               # Codex
./install.sh --antigravity         # Antigravity CLI (agy)
```

Choose one agent, combine flags, or run `./install.sh` to install all four. Add `--no-paseo` to omit the Paseo rule.

Keep the checkout on disk: installed skills link to it, except for Antigravity, which does not follow symlinks and gets copies under `~/.gemini/config/` (rules in `AGENTS.md`, skills in `skills/`). Start a new agent session after installing.

To update, run `git pull --ff-only`, rerun the installer for the agents you use, and start a new session.

To uninstall, use the same agent flags with `--uninstall`, for example:

```bash
./install.sh --claude --uninstall
```
