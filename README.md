# pair-engineering

Personal rules and skills for Claude Code, Codex, Antigravity CLI and OpenCode 2.

## Install from GitHub Releases

Each ZIP includes all four plugins. Download one from the latest release:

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

## Local build and releases

From a checkout, set `out="$PWD/.local-plugins"` and run `bash plugins/build.sh "$out"` instead of unzipping.
Add `--no-paseo` before the path for standalone agents.

Pushes to `main` run tests. Starting at `v0.1.0`, `fix:` and `perf:` bump the patch version and `feat:` bumps the minor.
Breaking changes bump the minor during 0.x. Documentation, tests and refactors alone skip publication.
GitHub Actions generates the tag, release notes and both ZIPs from the commits.
