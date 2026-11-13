# Paseo

Install only where agents can reach the Paseo daemon.

## Workspaces

- Before accessing another project's code or working across repositories, resolve each target through
  Paseo's available project/workspace interfaces and pin its `workspaceId` and directory. Do not infer
  identity from names or treat the active-workspace list as the full project registry. If placement
  remains missing or ambiguous, discover it read-only or ask before writing.
- Keep helpers, reviews and tests in the current workspace unless the task requires isolation or
  another resolved target. Apply `philosophy`'s isolation authority through Paseo's available interfaces.
  New projects or unrelated repositories still need explicit authorization; do not create a workspace
  merely to avoid resolving ambiguity.
- Keep throwaway files/builds in the host's temporary directory or worktree scratch. Use available
  server ports and stop only processes you started.

## Delegation and rotation

- Delegate through Paseo, not vendor CLIs. Follow its native guidance and exposed tool schemas;
  discover available profiles/providers/models instead of guessing or hardcoding availability.
- Run delegated work asynchronously with completion notifications. Retain agent IDs, bound work by
  time or steps, stop expired work and inspect outcomes before reporting success. Notifications do not
  enforce deadlines.
- Use reported context usage, not estimates, when deciding whether to rotate.
- Rotate in the same workspace with a self-contained continuation and the predecessor's ID. Enable
  completion notifications, record the successor's ID and stop editing. Before writing, the successor
  must confirm through Paseo status that the predecessor is idle; otherwise it must not write:
  one writer per worktree.

## Browser

Use Paseo's injected browser tools and shared browser profile; do not bootstrap a separate browser.
Verify with observed measurements, not merely "looks right". If no browser host is connected, mark
browser checks as unverified, not app failures.
