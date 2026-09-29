# Writing documentation

Document current contracts and intent in a clear canonical location, and update guidance when behavior changes.

## Organize for retrieval

- Give each document one topic and one primary purpose: reference, instructions, or explanation.
- Lead with the contract or task so the reader knows immediately when the document applies.
- Keep one authoritative home for each fact. Link to that source instead of maintaining competing copies.
- Use short indexes and stable section links. A reader should reach a topic from its area index in
  no more than two steps.
- Place enduring architecture and integration contracts with the project documentation; place local
  implementation context near the module it describes.

## Write useful content

- Describe durable intent, responsibilities, constraints, and observable behavior.
- Link to code, tests, or tool output for details they already define. Avoid duplicating schemas,
  signatures, generated inventories, or mechanically enforced style rules without a clear reader need.
- Distinguish implemented behavior, verified observations, proposals, and unresolved decisions.
  State version or environment limits when they affect a claim.
- Use specific instructions and examples that work in the stated environment. Name required inputs
  and capabilities instead of assuming the reader shares the author's setup.
- Remove preambles, repeated explanations, and vague advice that does not change what a reader does.
- Add lasting guidance for recurring patterns or established requirements, rather than turning every
  one-off mistake into another permanent rule.
- Keep historical narratives in change history unless understanding the history is necessary to use
  the current system correctly.

## Keep it concise and current

- Default limits are 50 lines for an index/README, 200 for a reference, how-to, or explanation,
  and 30 for a local agent entry point. Compact first, then split a distinct topic when necessary.
  A project may define a different convention explicitly.
- When a contract changes, update its owning document in the same change and remove stale references.
- Before finishing, check local links, names, commands, and assertions about current behavior.
  Replace unresolved assumptions with explicit questions or bounded statements.
- Keep examples shareable and self-contained for their intended audience.
