# pair-engineering

My personal (and heavily opinionated) harness for working with Claude Code, OpenCode, Codex and Antigravity CLI through Paseo. It contains the rules and skills I use across all four agents.

## Installation

Requires Bash and standard macOS or Linux command-line tools.

```bash
git clone https://github.com/Josdelsan/pair-engineering.git
cd pair-engineering
./install.sh
```

The installer configures all four agents by default. Select agents with `--claude`, `--codex`, `--opencode` or `--antigravity`. Combine flags as needed. Add `--no-paseo` if the Paseo daemon is unavailable.

Keep the checkout on disk. Antigravity receives copies of skills. The other agents link to the checkout. Start a new session after installing.

To update, run `git pull --ff-only`, rerun the installer with the same flags and start a new session.

To uninstall, add `--uninstall` to your install command.
