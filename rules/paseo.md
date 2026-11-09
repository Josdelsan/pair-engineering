# Paseo

> Host-specific rules. Install only on agents that can reach the Paseo daemon.

## Find a model

- `paseo provider ls` lists the providers with their status and modes.
- `paseo provider models <provider>` lists that provider's models; the `list_models` MCP tool answers
  the same question from inside an agent.
- Never use a provider or model the listing did not return, and never hardcode a list.
- Context usage is `get_agent_status`: `contextWindowUsedTokens` against `contextWindowMaxTokens`.

## Delegate

- `paseo run "<prompt>"` from inside an agent places the new agent in **this** workspace as its
  subagent. Pass `--provider` and `--model` explicitly; `--workspace <id>` only to place it elsewhere,
  and never `--new-workspace`.
- Run it in the background and read it with `paseo logs <id>`; `paseo inspect <id>` gives its state.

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

- Work in the workspace you are already in. Never create a workspace, project or worktree of your own:
  another session, a review or a test belongs inside this one.
