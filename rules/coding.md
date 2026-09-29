# Coding

Implement the smallest coherent change that satisfies the current requirements and fits the existing project.

## Understand the change

- Read the surrounding implementation, callers, and applicable conventions before choosing a design.
- Identify the behavior that must change and the contracts that must remain intact.
- Prefer an existing project mechanism when it already solves the problem. Introduce a dependency
  only for a concrete need, with its scope and trade-offs made explicit before adoption.

## Keep the implementation focused

- Follow the project's structure, naming, and style. Avoid unrelated cleanup or architectural changes.
- Implement present requirements rather than speculative options, extension points, or configuration.
- Introduce abstractions for existing repeated needs or multiple concrete consumers, not imagined
  future flexibility. Similar syntax alone does not establish a shared responsibility.
- Keep each function or module responsible for a clear part of the behavior. Prefer direct data flow
  over layers that only pass values through.
- Validate input where it crosses a trust or system boundary. Within a controlled interface, use its
  established contract instead of repeating checks the caller or type system already guarantees.
- Preserve failure information that callers need to act correctly. Do not turn an error into apparent
  success, hide it behind an unrelated fallback, or continue with invented data.

## Make changes maintainable

- Use names and structure to explain ordinary behavior. Add comments for non-obvious constraints,
  decisions, or workarounds rather than narrating the code.
- Remove obsolete code when the change makes it unnecessary; do not leave disabled implementations
  as comments. Check references and callers before removing an interface.
- Change generated artifacts through their source or generator when that is how the project owns them.
- Update affected callers, tests, and documentation together when an interface intentionally changes.
- Let the project's configured formatter, linter, and type checker govern mechanical conventions.
  Run applicable checks and examine the resulting diff for unintended changes.
