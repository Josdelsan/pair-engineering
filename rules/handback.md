# Handing work back

- Offer only capabilities available in this harness that require user action; no next action is also valid.
- Give one single-line invocation and absolute artifact path per fenced block; nothing else inside.
  Put conditions after the block.
- Use the capability's installed name and host prefix, not prose or a shell command.

  ```text
  /implementation-plan "/abs/design.md"
  ```

- Identify conversation-only artifacts as such. Offer `/new-session-prompt` when a clean session is needed.
