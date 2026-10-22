---
name: frontend-implementation
description: "Implements or supervises a bounded frontend slice, including components, styling, client state, API integration, and acceptance evidence. Use for new screens, components, substantial redesigns, or complete user-facing flows; simple logic or styling fixes usually need a smaller workflow."
---

# Frontend implementation

Deliver the agreed user-facing behavior within a defined slice, and distinguish implementation from verified acceptance.

## Inputs and capabilities

- The target screens or flow, user-visible requirements, and acceptance criteria.
- Existing design tokens, components, accessibility conventions, and API contracts.
- Allowed files and changes, approved verification commands, and an accessible test environment.
- Read/edit capabilities for implementation; a browser or human observation for required visual checks.

Resolve consequential missing requirements before editing. If the host cannot edit or run the
required checks, describe what can be delivered and what remains blocked. Do not assume that another
agent, a browser, or a particular package runner is installed.

## Establish the slice

1. Read the relevant project guidance, implementation, and available checks. Inspect the current UI
   when it is available and its behavior affects the change.
2. Define the routes/components, interactions, and states the slice must cover. Include relevant
   loading, empty, error, responsive, and keyboard-access cases rather than only a successful screenshot.
3. Identify the boundaries: backend contracts, dependencies, package files, unrelated modules, and
   private paths. A needed change outside the agreed scope is a decision to surface, not permission
   to expand the assignment.
4. Record how the result will be evaluated, including the checks and visual observations required.

## Implement directly or delegate

The primary agent can implement the slice itself. If an authorized frontend worker is available,
provide a self-contained brief with the scope, binding design choices, interfaces, relevant files,
approved checks, and expected result. Share only the necessary, sanitized context.

The worker owns implementation inside the slice. The supervisor owns requirement decisions, review,
visual acceptance, and integration. These are responsibilities, not a claim that permissions or a
sandbox enforce them. Preserve existing work when choosing an isolated workspace.

Follow existing components and design patterns. Make deliberate visual choices where the brief
allows them. Keep logic, state transitions, accessibility, and error handling consistent with the
actual contracts; do not introduce invented API behavior or change a package script to make a check pass.

If a delegated worker lacks context, it reports the missing information to the supervisor. The
supervisor resolves repository facts and asks the user about intent when needed. Preserve useful
partial work when a worker fails; do not treat an empty result as completion or restart blindly.

## Verify and integrate

- Run the agreed checks that apply to the changed behavior and inspect their results. Resolve
  reproducible failures within scope; report blocked verification and out-of-scope repairs.
- For rendered acceptance, use [browser verification](../browser-verification/SKILL.md) when available,
  or the agreed manual observations. If neither is available, visual acceptance remains unverified.
- Review the changed files against the brief. A worker's report does not substitute for inspecting
  its output and the evidence it supplies.
- Integrate only after checking that the destination still matches the expected baseline. Preserve
  conflicting user work and request a resolution instead of force-applying a patch.
- Repeat affected verification after integration changes. Publishing or committing requires its own authorization.

## Report

Summarize the delivered behavior, affected files, checks actually run, visual observations, and gaps.
Conclude with one of these explicit outcomes:

| Outcome | Meaning |
|---|---|
| `COMPLETE` | The agreed slice and its required acceptance checks are satisfied |
| `UNVERIFIED` | Implementation is present, but named acceptance evidence is unavailable |
| `BLOCKED` | Missing context, access, or a known unresolved failure prevents completion |

A known defect is not a successful slice awaiting a cosmetic review. State it plainly and identify
the next action needed. Always return a readable result, not just the last tool invocation.
