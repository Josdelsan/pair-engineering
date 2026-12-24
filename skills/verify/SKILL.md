---
name: verify
description: Use before code edits, bug fixes or test setup, when checking behavior, and at local delivery, push or release.
---

# Verify the requested outcome

## Before changing behavior

Identify observable acceptance criteria from the request and contracts. Find the project's
actual commands, setup, critical flows and selection tools. Use its verification guidance
for local details. Choose the cheapest check that could disprove each claim.

For a bug, demonstrate the right failure with a focused check before fixing it. Repeat
the same expectation after the fix. If reproduction is blocked, expose the gap before
proceeding and keep regression acceptance open.

Read [local data](local-data.md) before database, account or fixture work and
[test design](testing.md) when writing tests or choosing a strategy. During development
run focused tests only for TDD, reproduction or diagnosis. Run a new failing case alone.

## When the increment is ready to hand back

Even a one-line fix reaches acceptance. Batch across edits, tasks and commits.

- Inspect the full change including pending work. Use project tooling to select directly
  and indirectly affected modules, callers, importers and their suites. If selection is
  unavailable, trace dependencies and disclose uncertainty. Run the affected set and
  applicable formatting, lint, type and build checks.
- For web UI changes, open the running app with the integrated browser tools supplied by the current session.
  Sign in when needed, exercise the affected flow and report observed states or measurements.
  Builds, unit tests and HTTP requests alone cannot establish what the user sees or can do.
- Exercise other claims at their actual boundary. Check authorization with a real request
  as the relevant test identity. For installation, inspect an isolated profile and check
  host discovery separately.
- Tie checks to the tested commit and any staged, unstaged or untracked inputs.
  Before delivery, push or release, compare with that state and complete missing checks.
  Changes to relevant code, configuration or environment invalidate affected evidence.
  A non-overlapping merge needs only applicable build and type checks for that merge.
- Reserve a full suite for wider diagnosis after a targeted failure, shared schema,
  migration or configuration changes requiring it, or a release gate.

## Interpret results

Investigate failures with bounded, distinct hypotheses. Distinguish product defects
from setup failures. Never retry until green. Recheck affected claims after corrections.
Explain intentional contract changes and inspect snapshots against requirements.
Preserve unaffected coverage.

For each criterion distinguish passed, failed, blocked, unrun and inapplicable. Give
the evidence and limits, including pending visual, integration or human acceptance.
Keep simple reports brief. For long work retain commands, results, tested state and
environment so a successor can judge their validity.
