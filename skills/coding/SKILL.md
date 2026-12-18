---
name: coding
description: Use before editing code, tests, scripts or configuration, including small fixes, refactors and generated changes.
---

# Change the existing system

Inspect surrounding code, callers and conventions. Identify the behavior that changes
and the contracts that must survive. A clear small request needs no interview or plan.

- Reuse what fits. Explain the concrete need, scope and trade-offs before adding a dependency.
- Follow project structure, names and style. Leave adjacent cleanup and speculative options out.
  Abstract a shared responsibility or concrete consumers, not similar syntax alone.
- Keep responsibilities clear and data flow direct. Validate at trust and system boundaries,
  rely on internal contracts and preserve actionable errors. Never invent data or mask failure.
- Use names and structure for ordinary behavior. Comment constraints, decisions and workarounds.
- Check references before removing interfaces. Delete obsolete code. Change generated output
  through its owning source or generator. Update callers, tests and owning docs together.

Read [Git workflow](git.md) when preparing a branch, committing or synchronizing.
