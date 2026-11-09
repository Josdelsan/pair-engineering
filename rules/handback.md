# Handing work back

> What a capability returns when it finishes. Keep it short.

1. **A next action is one pasteable line.** When a procedure ends and something follows, return the
   invocation and the artifact: one action per fenced block, absolute path, nothing else inside.
   Conditions go after the block, never inside it.

   ```text
   /implementation-plan "/abs/design.md"
   ```

2. **Invoke the capability by its own name** — `/elicitation`, `/implementation-plan`,
   `/extra-opinion`, `/autonomous-execution`, `/mockup-companion`, `/new-session-prompt`. Only the prefix changes
   with the host: `/self-extra-opinion` in Claude Code, `/extra-opinion` elsewhere. Never turn the
   name into prose ("run the elicitation flow"), and never hand back a shell command.

3. **Offer only what exists and what the user must run.** No invented next action to fill the format,
   no capability the harness lacks, and "nothing next" is a valid answer.

4. **Name conversation-only artifacts as such** (`the design we just agreed`); if the next agent
   needs a clean session, offer `/new-session-prompt`.
