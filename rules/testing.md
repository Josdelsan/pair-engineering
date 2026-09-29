# Testing

Tests should demonstrate required observable behavior and detect meaningful regressions.

## Define the expected behavior

- Derive expectations from requirements or an explicit contract, not by copying the implementation's
  current output into an assertion.
- For a defect, establish a reproducing test or focused check before the fix. Confirm that it fails
  for the relevant reason, then verify that the fix satisfies the same expectation.
- Exercise public interfaces and observable effects. Prefer real internal collaborators; substitute
  controlled inputs at external boundaries such as network, filesystem, clock, randomness, or environment.
- Assert concrete outcomes: returned values, resulting state, emitted data, or required interactions.
  A success flag or existence check alone does not establish behavior it never examines.
- Test interaction order or call counts when that interaction is itself part of the contract.

## Make results reproducible

- Give tests their own state and clean up resources they create. They should not rely on execution
  order or leftovers from another test.
- Control time, randomness, and environment when those affect the result. Fixed fixtures are useful;
  accidental dependence on today's date or an uncontrolled identifier is not.
- Synchronize on observable events rather than sleeping and hoping an operation has finished.
  Put bounds on waits for external processes and services.
- Keep failure messages specific enough to diagnose the case without exposing sensitive input.

## Protect the signal

- Do not weaken assertions, skip failing checks, or replace expected output merely to obtain a pass.
  When a contract intentionally changes, explain the changed expectation and preserve unaffected coverage.
- Review snapshot or golden-file changes against the intended behavior before accepting them.
  Generated output is evidence to inspect, not its own justification.
- Add regression coverage for meaningful failure modes and discovered boundary cases. Avoid tests
  that only repeat trivial implementation details without protecting an observable requirement.
- Use focused checks during development, then run the relevant broader suite before reporting completion.
  Verify the commands the project actually provides rather than assuming a particular test stack.
- Check integrations at the boundary they claim to support. Unit tests do not establish that a page
  renders, a host loads configuration, or a deployment behaves correctly.
- Report unavailable checks and their consequences explicitly. Distinguish passing tests from aspects
  that still need visual, integration, or human acceptance.
