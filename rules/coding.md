# Coding

Make the smallest coherent change that meets current requirements and fits the project.

- Read surrounding code, callers and conventions; identify changed behavior and contracts to preserve.
- Reuse existing mechanisms when they solve the problem. Add dependencies only for concrete needs;
  state their scope and trade-offs before adoption.
- Follow project structure, naming and style; avoid unrelated cleanup or architectural changes.
- Implement current needs, not speculative options, configuration or extension points. Abstract repeated responsibilities
  or multiple concrete consumers, not merely similar syntax or imagined future flexibility.
- Give functions and modules clear responsibilities; prefer direct data flow over pass-through layers.
- Validate at trust or system boundaries; rely on established internal contracts instead of redundant checks.
- Preserve actionable errors. Never disguise failure as success, use unrelated fallbacks or invent data.
- Explain ordinary behavior through names and structure; comment non-obvious constraints, decisions and workarounds.
- Remove obsolete code, not by commenting it out; check references before removing interfaces.
- Modify generated artifacts through their source or generator when that is how the project owns them.
- Update affected callers, tests and documentation together when interfaces change.
- Keep the changed surface passing the project's applicable formatting, lint, type and build checks;
  inspect the diff for unintended changes.
