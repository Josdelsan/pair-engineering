---
name: autonomous-execution
description: Execute an agreed increment only when the user explicitly requests unattended or AFK work.
---

# Autonomous execution (AFK)

Use only when the user opts into unattended execution of an agreed increment, not an entire roadmap.
AFK changes supervision, not authorization. Exclude routine interactive work and single small tasks.
An absent runtime approval prompt is not permission.

## Execute the increment

- Establish the increment, exclusions, acceptance boundary and a time or step budget before starting.
  Choose a reasonable budget if none is supplied; stop and report progress when it expires.
  Multiple increments require explicit authorization and a bounded overall run budget.
- Work task by task without pausing for routine decisions. Stop at the increment's
  acceptance boundary; extra commits, subagents or session rotation do not authorize further scope.
- Use an isolated task worktree, not the primary checkout.
  Reuse suitable isolation across tasks and rotations rather than provisioning it again.
- Parallelize independent tasks only with authorized, isolated writers. Follow
  [delegation](../extra-opinion/delegation.md) before assigning work.
- Stop if a task still fails after a genuine root-cause attempt, or needs a decision outside the
  approved scope.

## Review

Apply [review depth](../extra-opinion/SKILL.md#choose-review-depth) before consequential
decisions and at acceptance. Request independent review when warranted by risk or
explicitly required. Reuse valid reviews across tasks. Do not launch ad hoc reviewers.
If peers are unavailable or the material cannot leave,
perform a skeptical self-review and disclose that it is not independent review.

Do not send outward-facing communications during unattended work. Already-authorized review
requests are the exception; they still follow `extra-opinion`'s confidentiality limits.

## Session hygiene

Keep context focused and avoid repeated reads and large outputs. Aim to stay below
roughly 40–50% of the host-reported window when practical. Usage alone never triggers
rotation. Respect the user's choice to continue or start fresh. During authorized
unattended work, consider rotation at a natural boundary when it improves reliability.
Finish or cancel in-flight work first.
Use [new-session-prompt](../new-session-prompt/SKILL.md) for continuation and the
writer transition. Rotation never resets the run budget.

## Escalation and handback

When blocked, report the decision needed, viable options and recommendation, progress, and observed
checks, then wait. Resolve ordinary implementation uncertainty from project evidence first.

At the acceptance boundary, apply [verify](../verify/SKILL.md) to the whole increment.
Report:

- Per worktree/branch, each task commit's SHA and one-line description, plus the tip's diffstat.
- Exact verification commands, observed results and deferred checks.
- Review findings, changes made in response and unresolved decisions.
- The proposed integration into the parent and any conflicts or remaining gates.
- The next increment, if applicable, deferred until authorized.
