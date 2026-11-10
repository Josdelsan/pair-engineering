# Paseo

Install only where agents can reach the Paseo daemon.

## Models and delegation

- Discover providers with `paseo provider ls`, models with `paseo provider models <provider>` or
  `list_models`. Use only listed providers/models; never hardcode availability.
- Read context usage through `get_agent_status`: `contextWindowUsedTokens` / `contextWindowMaxTokens`.
- Start auxiliary sessions in the current workspace; with `paseo run`, specify provider and model.
  Use another existing workspace only when the task explicitly requires it. Do not invoke vendor CLIs
  to reach a model.
- Run in background, retain the agent id and inspect the outcome before reporting success.
- Use `paseo wait <id> --timeout 600 --json`; stop expired work with `paseo stop <id>`.
  A completion notification does not enforce the deadline.

## Workspaces and rotation

- Reviews and tests use additional sessions in the current workspace. Create a project, workspace or
  worktree only on explicit user request; otherwise do not use `paseo workspace create`,
  `paseo project create`, `paseo clone` or `--new-workspace`.
- Keep throwaway files/builds in the host's temporary directory or worktree scratch. Use available
  server ports and stop only processes you started.
- Rotate with `create_agent`: same `workspaceId`, continuation as `initialPrompt`, notifications on.
  Record the successor id and stop editing. Include the predecessor id in its prompt and require the
  successor to confirm via `get_agent_status` that the predecessor is idle before writing. If it cannot
  confirm, it must not write: one writer per worktree.

## Browser

Use Paseo's injected `browser_*` tools and shared browser profile; do not bootstrap a separate browser.
Keep the returned `browserId`, refresh snapshots after stale refs, and measure with `browser_evaluate`
when needed. Report observed results, not merely "looks right". If no browser host is connected, report
browser checks as unverified rather than app failures.
