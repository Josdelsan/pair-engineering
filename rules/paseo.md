# Paseo

> Host-specific rules. Install only on agents that can reach the Paseo daemon.

## Find a model

- `paseo provider ls` lists the providers with their status and modes.
- `paseo provider models <provider>` lists that provider's models; the `list_models` MCP tool answers
  the same question from inside an agent.
- Never use a provider or model the listing did not return, and never hardcode a list.
- Context usage is `get_agent_status`: `contextWindowUsedTokens` against `contextWindowMaxTokens`.

## Delegate

- Start auxiliary sessions in the current workspace. With `paseo run`, pass the provider and model
  explicitly; use another workspace only when the task explicitly requires an existing one.
- Run in the background, retain the agent id, and inspect its outcome before reporting success.

## Enforce a deadline

- Wait with `paseo wait <id> --timeout 600 --json`, and `paseo stop <id>` when it expires. The deadline
  is hard; a completion notification is the backstop, not the guarantee.
- Do not shell out to a vendor CLI to reach a model.

## Rotate a session

- Spawn the successor with `create_agent`: the same `workspaceId`, the continuation prompt as
  `initialPrompt`, notifications on.
- Confirm the predecessor is idle first, record the successor's id and stop editing: one writer per
  worktree at a time.

## Workspaces

- Stay in the current workspace. Reviews, auxiliary conversations and tests use additional sessions
  there, not new projects, workspaces or worktrees.
- Create a project, workspace or worktree only when the user explicitly requests one. Do not run
  `paseo workspace create`, `paseo project create`, `paseo clone` or pass `--new-workspace` otherwise.
- Put throwaway files and builds in the host's temporary directory or a scratch directory inside the
  current worktree. Start test servers on an available port; stop only the processes you started.

## Browser

The browser belongs to Paseo: the daemon injects `browser_*` tools into every agent it launches. There is
no separate app to start and no session to bootstrap — tabs share the Paseo browser profile, so a page you
are already signed in to opens signed in.

- `browser_new_tab` returns a `browserId`; every tab-scoped call needs it. `browser_resize` checks the same
  page at another viewport.
- `browser_snapshot` returns the page as an accessibility tree with element refs (`@e3`). Refs expire when
  the page changes: take a new snapshot rather than reusing one, or the call fails with
  `browser_stale_ref`.
- `browser_screenshot` is for a human eye, viewport or `fullPage`; reasoning reads the snapshot.
- `browser_logs` carries console messages and network entries. `browser_wait` waits for text or a URL.
- Interaction is `browser_click`, `fill`, `type`, `keypress`, `hover`, `select`, `drag`, `upload`, and
  `scroll`. Input is dispatched as real browser events, so CSS `:hover` fires and the page cannot tell an
  agent from a user.
- `browser_evaluate` runs a function in the page and returns bounded JSON. Measure with it — computed
  size, padding, contrast — instead of inferring from a picture.
- There are no assertion verbs: the check is whatever you assert from the snapshot or the evaluate
  result. Report the value you observed, never that it "looked right".
- Errors are structured: `browser_no_host` (desktop app not connected, retryable), `browser_denied`
  (non-`http(s)` URL, or no history to navigate), `browser_timeout`, `browser_stale_ref`.
