---
name: mockup-companion
description: Compare UI alternatives visually in the invoking checkout when the user requests or accepts a preview.
---

# Mockup companion

Decide UI visually on the real code: alternatives in the branch and worktree where the skill was
invoked, tuned in two phases, and the winner stays as the implementation diff in that same checkout.

Detail (manifest fields, URL shapes, `decision.md` template, ports) lives in
[reference.md](reference.md). Load it when preparing the preview or writing the manifest.

## Two entry points, same body

- **Alone**: the user asks for a mockup or to compare layouts.
- **From `elicitation` or another workflow**: inherit the decision, constraints and context already
  agreed. Do not restart the interview, do not re-ask what is settled.
- Ask before creating, unless the request itself asks for mockups. Explaining a UI problem is not
  approval.

## Ask only what is missing

At most three, one line each, with a recommended default: the decision, the scope (screen, state),
the worker model (offer real available choices; reuse the session's choice).

Follow [delegation](../extra-opinion/delegation.md). The worker is the sole writer
until it stops. Confirm that before the caller edits or cleans up.

The calling agent owns user questions and the decision. The worker implements and reports unknowns;
it does not interview the user or make product decisions.

## Stay in the invoking branch and worktree

- Work directly in the branch and worktree where the skill was invoked. Do not create, switch,
  rename or remove branches or worktrees unless the user explicitly requests it.
- Record the checkout path, current branch (or detached HEAD), base commit and existing changes
  before editing. Preserve the user's pre-existing work; never reset, stash or overwrite it to
  prepare a preview. If the requested edits conflict with it, ask before proceeding.
- Give the worker that exact checkout path and current branch/HEAD. Delegation must reuse this
  worktree, not create another workspace checkout or worktree.
- Serve it under [reference.md → Ports](reference.md#ports).
- Read-only mockups need no DB. For writes, use [local data](../verify/local-data.md) and include the preview's database setup in the worker brief.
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

- Keep the private manifest out of commits.
- The worker implements directly and does not delegate further.

## Finish the slice

The winner is a diff in the invoking checkout, not a finished feature. Only finish it when
implementation is authorized. Apply [verify](../verify/SKILL.md) at that delivery.

- **The states the decision did not cover**: loading, empty, error, responsive, keyboard and
  accessibility. A comparison only builds what it needed to be compared.
- **Real contracts**: wire the actual API, session and data. Never invent API behaviour, and never
  change a package manifest, script or lockfile to make a check pass.
- **Acceptance**: the project's checks for what the slice touches, plus a visual observation when
  someone can actually see it. Say what was not verified instead of implying it was.
- **Outcome**: close with `COMPLETE`, `UNVERIFIED` or `BLOCKED`.
- **Worker failure**: an empty result is not completion. Keep the partial work and report it.

## Close

1. Resolve the private manifest directory with `git rev-parse --git-path mockups/<topic>`
   (`decision.md` + `mockup-manifest.json`); `.git` may be a file in a linked worktree. Record the
   base commit, invoking branch/HEAD, port, options, scenarios, rounds r1/r2, the user's choice
   and reason, assumptions, what is not covered, translatable or not.
2. The winner **stays in the same branch and worktree**: remove only the switcher and losing
   alternatives introduced by this mockup. Preserve unrelated and pre-existing changes; do not
   rename the branch. The remaining mockup diff is the implementation.
3. If discarded, revert only this mockup's own edits without disturbing pre-existing work.
   Do not remove the invoking worktree. Stop only this preview's process.

## Output to the conversation

At most ten lines: decision being illustrated; option links with their differences; worker model;
what you have not looked at; the user's choice and adjustments; manifest path; server state and how
to restart; blockers with partial artifacts if incomplete.

No code dumps.
