# Handing work back

- Offer only capabilities available in this harness that require user action; no next action is also valid.
- Give one single-line invocation and absolute artifact path per fenced block; nothing else inside.
  Put conditions after the block.
- Use the capability's installed name and host prefix, not prose or a shell command.

  ```text
  /implementation-plan "/abs/design.md"
  ```

- Identify conversation-only artifacts as such. Offer `/new-session-prompt` when a clean session is needed.

## Local test accounts

Whenever you create local application accounts, always hand over the login URL, account identifiers
and roles, plus usable test-only credentials or exact passwordless sign-in steps, even if other work
is blocked. Store passwords in an owner-only local file (mode `0600`, outside tracked content) and
give its absolute path rather than printing passwords in chat or logs. Include all created accounts
and any reset/expiry conditions; state whether login was actually verified. Never invent credentials.
