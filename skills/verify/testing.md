# Choosing tests

Test public behavior, meaningful failures and discovered boundaries. Assert concrete
outcomes beyond success flags or existence. Assert order and counts only when contractual.
Use real internal collaborators and control inputs at external boundaries.

- For a complete journey, exercise it end to end and capture the step that failed.
- For an invariant, try to falsify it across inputs, including boundary values.
- For an equivalent rewrite, compare both versions on the same synthetic inputs.
  Normalize only irrelevant differences and name intended exceptions.

Cover specified behavior and regressions. Trivial accessors, logic-free wiring,
generated boilerplate and exploratory scaffolding seldom warrant new tests.
Still check the result at the boundary it affects.

Isolate state and clean up owned resources. Control relevant time, randomness and
environment. Wait for observable events with bounded timeouts. Keep diagnostics
actionable and free of sensitive inputs. Use host temporary storage or worktree
scratch, available ports and stop only processes you started.
