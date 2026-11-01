---
name: autonomous-execution
description: Executes an existing plan or task list end to end without supervision, deciding small reversible things itself and stopping for anything that genuinely needs the user. Use ONLY when the user has explicitly asked for unattended or AFK execution — never on its own initiative, and never for normal interactive work or a single small task.
---

# Autonomous execution (AFK)

Execute an existing plan end to end without supervision. This skill activates only when the user has explicitly opted into unattended execution — it relaxes the default "pause and ask" behavior for the duration of the run.

In autonomous or headless modes the runtime often won't gate anything for you, so **the hard floor below is the only guardrail — treat it as absolute.**

Follow your loaded rules (philosophy, coding, testing, writing-docs); this skill does not restate them.

## Operating mode

- **Work the plan task by task without pausing for routine work.** Decide and proceed; surface anything non-blocking in the final summary, not mid-run.
- **Isolate first.** Before touching code, create an isolated git worktree and do all work there, not in the primary checkout.
- **Parallelize when supported.** Decompose the plan; if your runtime can run subagents, fan out independent tasks concurrently. Otherwise do them sequentially.
- **Verify before claiming anything works.** Run tests, lint, and type-check and observe the output firsthand. No "should pass" without evidence.
- **Investigate failures; never bypass.** No `--no-verify`, `--force`, skipped hooks, or commented-out tests. Root-cause it.

## Decision & escalation policy

At every fork, classify the decision:

**Decide it yourself (micro-decision) — only if ALL hold:** reversible, low-impact, within existing conventions/patterns in the codebase, no architectural / product / security / privacy / data / scope implications, and there is one obviously reasonable choice. Log the choice in your running notes and continue.

**STOP and wait for the user when ANY hold:**
- Requirements are ambiguous or under-specified.
- Multiple viable designs with real trade-offs.
- Irreversible or hard-to-undo, or touches security / privacy / data.
- Changes scope or architecture beyond the plan.
- A task keeps failing after a genuine root-cause attempt.
- Anything in the hard floor.

When in doubt, it is not a micro-decision — stop.

## Peer review

After completing a unit of work, get an independent review before moving on:

- Use the `council` skill for artifact review through Paseo's Astra and DeepSeek Flash subagents.
  For an open design question, use `second-opinion`. Their shared delegation contract owns discovery,
  analysis settings, completion notifications, deadlines, and cancellation; do not invoke vendor CLIs.
- Reviews transmit context to the selected providers. Only use providers already authorized for this
  codebase; if the work touches sensitive, private, or regulated data, skip external review and self-review.
- If no peer is available (or the code can't leave), do a skeptical self-review pass with fresh eyes, actively trying to refute your own work.
- Verify findings before acting on them; don't apply blindly.
- **No recursion:** a peer review must not itself trigger further peer reviews.

## Hard floor — NEVER do these unattended

1. **No commits during the run, and exactly ONE commit at the end.** Accumulate all work uncommitted — no per-task or per-milestone commits. When the whole plan is complete and verified, present the diff summary and a single proposed commit message, then STOP. Only after explicit approval may you stage and create that one commit. Do not stage before approval.
2. **No push or force-push** without explicit user approval.
3. **No destructive or hard-to-undo ops** without confirmation (`rm -rf`, `git reset --hard`, deleting branches, dropping tables, …).
4. **No outward-facing communications** (PR comments, Slack, email, issue posts, any published message). Invoking an already-authorized Paseo reviewer is not a "send" in this sense — but never transmit sensitive or private code to an external service (see Peer review).

## When you stop mid-run

Present, then wait:
1. The decision needed, the viable options, and your recommendation.
2. Progress so far (what's done, what remains).
3. Anything already verified.

## When the plan is complete

Present, then wait for approval to commit:
1. **What was done** — concise summary, per worktree/branch.
2. **Verification** — exact commands run and observed results.
3. **Review outcomes** — what the peer/self review found and what changed in response.
4. **Proposed commit** — diff summary + the single commit message for the whole change.
5. **Open questions / decisions** for the user.
