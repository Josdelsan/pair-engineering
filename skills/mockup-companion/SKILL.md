---
name: mockup-companion
description: "Use when the user asks to see or compare a UI change, or when a layout decision needs to be looked at. Builds real UI alternatives in the project's own worktree, decides visually, and keeps the winning branch mergeable instead of reimplementing a standalone mockup."
---

# Mockup companion

Decide UI visually on the real code: alternatives in the project's own worktree, tuned in two
phases, and the winner stays as a branch that can be merged as-is.

Detail (manifest fields, URL shapes, `decision.md` template, ports) lives in
[reference.md](reference.md). Load it when writing the manifest; do not restate it from memory.

## Two entry points, same body

- **Alone**: the user asks for a mockup or to compare layouts.
- **From `elicitation` or another workflow**: inherit the decision, constraints and context already
  agreed. Do not restart the interview, do not re-ask what is settled.
- Ask before creating, unless the request itself asks for mockups. Explaining a UI problem is not
  approval.

## Ask only what is missing

At most three, one line each, with a recommended default: the decision, the scope (screen, state),
the worker model (offer real available choices; reuse the session's choice).

The calling agent owns user questions and the decision. The worker implements and reports unknowns;
it does not interview the user or make product decisions.

## Work in the project's own worktree

- Branch `mockup/<topic>` from the HEAD of the branch in progress.
- Serve it on a port the project does not use for development, checked free immediately before launch
  and bound strictly, so a collision fails instead of silently taking another port. Never borrow the
  user's own development port or server.
- If the mockup needs writes, use the database the project's tooling gives this working tree; never
  the shared development database.
- Real components, tokens, layouts and theme from `src/`. No copies, no re-derived CSS, no second
  stack. If the mockup imports a component that exists in `src/`, implementation is a move, not a
  rewrite.
- A standalone app is a declared fallback, only when the project cannot start: mark the manifest
  `"translatable": false`, say so in the report, and never present it as an implementation base.
- Local sample data; implement only the states and interactions the decision needs.

## Options and phases

- One deployment, several options: `?option=a|b`. Visible switcher. Two by default; three only when
  the third answers a distinct question.
- States by `?scenario=`.
- **Phase 1 composition**: hierarchy, grouping, what is visible. **Phase 2 tuning**: `&tune=1` on the
  winner in the same server, using only the project's existing spacing/radius/size scale
  (`mt-2` translates, `7px` becomes debt).

## Present

- Give the user the URLs: one per option, plus any scenario worth showing. They compare; you do
  not certify. No browser automation, no screenshot run, no check list — a mockup is for the
  user's eyes, and the round trips cost more than they prove.
- State the differences and trade-offs in a few lines, and say openly what you have not looked at
  (auth state, live data, other breakpoints). Never claim the preview was verified.
- Let the user choose, adjust, reject or defer. Approved revisions go to the same worker session.
- Keep the server alive while the user compares.
- Screenshots only when the user asks for them.

## Limits

- Never commit, merge or publish; that needs the user's explicit authorization.
- Never touch the dev port or the shared dev DB.
- Never reimplement a project component inside the mockup.
- The worker implements directly and does not delegate further.

## Finish the slice

The winner is a branch, not a finished feature. Before calling it done:

- **The states the decision did not cover**: loading, empty, error, responsive, keyboard and
  accessibility. A comparison only builds what it needed to be compared.
- **Real contracts**: wire the actual API, session and data. Never invent API behaviour, and never
  change a package manifest, script or lockfile to make a check pass.
- **Acceptance**: the project's checks for what the slice touches, plus a visual observation when
  someone can actually see it. Say what was not verified instead of implying it was.
- **Outcome**: close with `COMPLETE`, `UNVERIFIED` or `BLOCKED`.
- **Worker failure**: an empty result is not completion. Keep the partial work and report it.

## Close

1. Write the manifest to `.git/mockups/<topic>/` (`decision.md` + `mockup-manifest.json`): base
   commit, branch, port, options, scenarios, rounds r1/r2, the user's choice and reason,
   assumptions, what is not covered, translatable or not.
2. The winner **stays**: remove the switcher and the losing options, rename the branch to `feat/…`.
   The remaining diff is the implementation.
3. Discarded worktrees: `worktree remove`. Stop only this preview's process.

## Output to the conversation

At most ten lines: decision being illustrated; option links with their differences; worker model;
what you have not looked at; the user's choice and adjustments; manifest path; server state and how
to restart; blockers with partial artifacts if incomplete.

No code dumps. An empty worker response is not completion.
