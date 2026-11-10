# Testing

## Behavior and reproducibility

- Derive expectations from requirements/contracts, not current output. Before fixing a bug, establish
  a reproducing test or focused check that fails for the right reason; verify the same expectation after the fix.
- Test public behavior and concrete outcomes, not success flags or existence alone. Assert order/counts
  only when contractual. Prefer real internal collaborators; control inputs at external boundaries.
- Give tests independent state and clean up owned resources; avoid order dependencies and leftovers.
- Control time, randomness and environment when they affect results. Wait for observable events, not arbitrary sleeps, and bound
  process/service waits. Make failures diagnostic without exposing sensitive input.

## Signal and scope

- Use the cheapest evidence that can falsify the claim: build/tests, logs, HTTP requests or queries.
  Use browsers for rendering/interaction; screenshots do not prove API correctness or passing tests,
  and builds do not prove layout.
- Never weaken assertions, skip failures or replace expected output just to pass. Explain intentional
  contract changes and preserve unaffected coverage. Inspect snapshot/golden updates against requirements before accepting them.
- Cover meaningful failures and discovered boundaries, not trivial implementation details.
- Follow "Keep the loop fast" for development and completion checks. Discover the project's actual
  commands. Test integrations at their claimed boundary; unit tests alone cannot verify
  rendering, host configuration loading or deployment behavior.
- Report executed scope and unavailable checks, including remaining visual, integration or human acceptance.

## Keep the loop fast

- Do not run tests routinely after edits, task boundaries or local commits, even if they take less than
  two minutes. Batch development work between meaningful verification points.
- During development, run focused tests only when they drive TDD, reproduce a bug or diagnose a concrete
  failure. Run a new failing TDD test alone, not the surrounding suite.
- Before push or release, run the directly and indirectly affected set: changed modules, callers,
  importers and suites importing them. Select it with project tooling, not guesses. A local commit alone
  is not a test gate. Reuse prior results only if the relevant code, configuration and environment are unchanged.
- When verification is warranted, use the full suite only for a failed targeted run needing wider
  diagnosis, shared schema/migration/configuration changes requiring broader coverage, or a release gate.
- Report what ran and what remains unverified. Do not call untested work green or rerun still-valid checks
  merely to repeat a gate.

## When not to write a test

Skip trivial accessors/logic-free one-liners, framework/generated boilerplate, branchless wiring and
exploratory scaffolding. Test specified behavior, bug fixes (failing first) and discovered edge cases.

## Isolate state per working tree

- Each tree owns its database; concurrent test runs must never share one. Refuse collisions explicitly.
- Derive stable database names through project tooling, not ad hoc guesses.
- Provision from a migrated template if available; otherwise migrate once. Reset before full runs
  rather than reprovisioning.
- Prefer separate databases on the existing server. Use a container only for requirements that server
  cannot meet, such as superuser access, connection limits or extensions.
- Never use or copy the development database for tests. Tear down its database when removing the tree.

Automate the lifecycle in the harness: provision on setup, reset before full runs, teardown with the tree.
