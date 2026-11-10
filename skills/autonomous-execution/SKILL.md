---
name: autonomous-execution
description: Executes an agreed delivery increment without supervision, deciding small reversible things itself and stopping at its acceptance boundary or anything that needs the user. Use ONLY when the user has explicitly asked for unattended or AFK execution — never on its own initiative, and never for normal interactive work or a single small task.
---

# Autonomous execution (AFK)

Execute the approved increment without supervision, not an entire roadmap. This skill activates only
when the user explicitly opts into unattended execution; routine decisions within that scope need no pause.

In autonomous or headless modes the runtime often won't gate anything for you, so **the hard floor below is the only guardrail — treat it as absolute.**

Follow your loaded rules (philosophy, coding, testing, writing-docs); this skill does not restate them.

## Operating mode

- **One bounded delivery per run by default.** If the plan bundles independent deliveries, agree the
  current increment, exclusions and stopping point before starting. Multiple increments require explicit
  approval and a bounded run budget; neither extra commits nor session rotation resets that scope.
- **Work that increment task by task without pausing for routine work.** Stop at its acceptance boundary,
  report the result and propose the next increment; do not start it without authorization.
- **Isolate first.** Before touching code, create an isolated git worktree and do all work there, not in the primary checkout. Isolation is a git worktree and never a database: the project keeps one test database per working tree, see `testing` → *Isolate state per working tree*.
- **Parallelize when supported.** Decompose the plan; if your runtime can run subagents, fan out independent tasks concurrently. Otherwise do them sequentially.
- **Verify claims, not every edit.** Follow `testing` → *Keep the loop fast*: focused tests for TDD or
  concrete diagnosis, affected tests before push/release, not after each task or local commit. Observe
  results before claiming a check passed; report deferred checks as unverified. Keep applicable lint
  and type checks; do not use them as evidence that unrun tests passed.
- **Investigate failures; never bypass.** No `--no-verify`, `--force`, skipped hooks, or commented-out tests. Root-cause it.

## Decision & escalation policy

At every fork, classify the decision:

**Decide it yourself (micro-decision) — only if ALL hold:** reversible, low-impact, within existing conventions/patterns in the codebase, no architectural / product / security / privacy / data / scope implications, and there is one obviously reasonable choice. Log the choice in your running notes and continue.

**STOP and wait for the user when ANY hold:**
- Requirements are ambiguous or under-specified.
- Multiple viable designs with real trade-offs.
- Irreversible or hard-to-undo, or touches security / privacy / data.
- Changes scope or architecture beyond the approved increment, or unexpected work makes it substantially larger.
- A task keeps failing after a genuine root-cause attempt.
- Anything in the hard floor.

When in doubt, it is not a micro-decision — stop.

## Peer review

After completing a unit of work, get an independent review before moving on:

- Use `extra-opinion` for the ordinary "is this right?" check on one unit of work: two independent
  reviewers, cheap enough to run when the checks leave you unsure. For a decision that locks something
  hard to reverse there is no special skill — ask `extra-opinion` for it before implementing.
- **Never launch your own reviewer agent ad hoc.** A hand-rolled reviewer has no deadline, no answer
  schema and no evidence gate; that is how a ten-minute review becomes a four-hour one. Every review goes
  through an available review path that enforces a hard cap.
- Reviews transmit context to the selected providers. Only use providers already authorized for this
  codebase; if the work touches sensitive, private, or regulated data, skip external review and self-review.
- If no peer is available (or the code can't leave), do a skeptical self-review pass with fresh eyes, actively trying to refute your own work.
- Verify findings before acting on them; don't apply blindly.
- **No recursion:** a peer review must not itself trigger further peer reviews.

## Session hygiene

Rotate to a fresh session before the context degrades instead of carrying it to the end of the run:

- Read the context usage the host exposes. Rotate at roughly **40% of the window**, and always at a task
  boundary when the remaining tasks are independent of what is in this session.
- Rotate with a self-contained continuation brief: write it to an uncommittable location inside the
  repository (for example `.git/`), point the successor at it, spawn the successor in the **same
  worktree**, and stop editing.
- Exactly one writer per worktree at a time. The outgoing agent must be idle before the successor
  starts and must not resume afterwards; if work is still in flight, finish or cancel it first.

## Keep the branch close to the parent

- **At every task boundary — and at least once a day on a long feature — integrate the parent branch
  into yours**: `git fetch origin && git merge origin/<parent>` (`main`, `develop`, …). Resolve the
  conflicts right there, while they are three lines instead of three hundred.
- **Merge, never rebase**, a branch another agent or the host may have checked out: rewriting shared
  history loses their work and breaks the commit ids in every continuation brief.
- **One writer per worktree** still holds: you integrate into your own branch only.
- **After integrating, invalidate test evidence for affected code.** Include the merge's changes in the
  next verification point under `testing` → *Keep the loop fast*; integration alone is not a test trigger.
  A merge with no overlapping change needs nothing beyond the build/typecheck.
- **Never let the branch drift more than a day.** A branch measured in days behind its parent is the
  reason a feature ends in a twenty-file conflict resolution nobody can review.
- **The merge into the parent is still the host's call.** You deliver a branch that is already level with
  the parent, and you name any conflict you could not resolve.

## Commit shape

- **One task, one commit.** A commit is a unit you can revert alone. If a diff grows past roughly ten
  files or eight hundred lines, split it along the task or slice boundary before committing.
- **Docs travel with the change they describe**; a documentation-only sweep (indexes, ADR renumbering,
  drift fixes) is its own commit.
- **Local commits are rollback checkpoints, not test gates.** Keep build/typecheck and lint green on
  the changed surface; batch tests according to `testing` → *Keep the loop fast*. Before push/release,
  verify the affected set. Do not describe an untested checkpoint as test-verified.
- **Never commit a broken tip.** If a task is half-done when you must stop, commit it as `wip:` and say so
  in the report; the host will not merge a `wip:` tip.
- **Rollback is the point**: a reviewer or the host must be able to undo one task with
  `git revert <sha>` without unpicking the rest of the feature.

## Hard floor — NEVER do these unattended

1. **Commit per task, on the branch, never on the parent.** Each task ends with its own commit on the
   worktree branch, and standalone documentation work gets its own commit — never one 20k-line commit
   holding the whole feature. The app must build and typecheck; never commit known test failures as
   finished work. Local commits do not trigger test runs; follow `testing` → *Keep the loop fast* and
   disclose unrun checks. `wip:` commits are only for protecting work before a handoff, never the final tip.
   **Never merge, rebase or push into the parent branch** (`main`, `develop`, …). Stop at the branch tip,
   report the branch, the SHA of each commit and the checks you actually observed, then wait for explicit
   confirmation. The host merges.
2. **No push or force-push** without explicit user approval.
3. **No destructive or hard-to-undo ops** without confirmation (`rm -rf`, `git reset --hard`, deleting branches, dropping tables, …).
4. **No outward-facing communications** (PR comments, Slack, email, issue posts, any published message). Invoking an already-authorized reviewer is not a "send" in this sense — but never transmit sensitive or private code to an external service (see Peer review).

## When you stop mid-run

Present, then wait:
1. The decision needed, the viable options, and your recommendation.
2. Progress so far (what's done, what remains).
3. Anything already verified.

## When the approved increment is complete

Present, then wait for approval to commit:
1. **What was done** — concise summary, per worktree/branch.
2. **Verification** — exact commands run, observed results and checks deferred to the pre-push gate.
3. **Review outcomes** — what the peer/self review found and what changed in response.
4. **Commits** — the branch, the SHA and one-line message of every commit, and the diffstat of the tip.
5. **Merge proposal** — what merging into the parent branch would bring, the conflicts you expect, and the
   observed checks and any gate still required before publishing. Merging is the host's decision, not yours.
6. **Open questions / decisions** and the proposed next increment, deferred until authorized.
