---
name: autonomous-execution
description: Executes an agreed delivery increment without supervision, deciding small reversible things itself and stopping at its acceptance boundary or anything that needs the user. Use ONLY when the user has explicitly asked for unattended or AFK execution — never on its own initiative, and never for normal interactive work or a single small task.
---

# Autonomous execution (AFK)

Use only when the user opts into unattended execution of an agreed increment, not an entire roadmap.
AFK changes supervision, not authorization. Routine local work does not require this skill.
An absent runtime approval prompt is not permission.

## Execute the increment

- Establish the increment, exclusions, acceptance boundary and a time or step budget before starting.
  Choose a reasonable budget if none is supplied; stop and report progress when it expires.
  Multiple increments require explicit authorization and a bounded overall run budget.
- Work task by task without pausing for routine decisions. Stop at the increment's
  acceptance boundary; extra commits, subagents or session rotation do not authorize further scope.
- Use an isolated task worktree, not the primary checkout.
  Reuse suitable isolation across tasks and rotations rather than provisioning it again.
- Parallelize independent tasks when the runtime supports it; otherwise work sequentially.
- Stop if a task still fails after a genuine root-cause attempt, or needs a decision outside the
  approved scope.

## Review

After completing a unit of work, request `extra-opinion` before moving on; request it before an
expensive-to-reverse decision as well. That skill owns reviewer selection, bounds, confidentiality
and evidence. Do not launch ad hoc reviewers. If peers are unavailable or the material cannot leave,
perform a skeptical self-review and disclose that it is not independent review.

Do not send outward-facing communications during unattended work. Already-authorized review
requests are the exception; they still follow `extra-opinion`'s confidentiality limits.

## Session hygiene

Use the host's reported context usage. Rotate at roughly **40% of the window**, and at a task boundary
when remaining tasks are independent of the current context. Finish or cancel in-flight work first.
Prepare the continuation with
`new-session-prompt` in the same worktree and, where supported, host workspace. Follow the host's status checks.
After launching the successor, the predecessor must stop editing and never resume. Before writing,
the successor must confirm that the predecessor is idle; otherwise it must not write.

## Escalation and handback

When blocked, report the decision needed, viable options and recommendation, progress, and observed
checks, then wait. Resolve ordinary implementation uncertainty from project evidence first.

At the acceptance boundary, report:

- Per worktree/branch, each task commit's SHA and one-line description, plus the tip's diffstat.
- Exact verification commands, observed results and deferred checks.
- Review findings, changes made in response and unresolved decisions.
- The proposed integration into the parent and any conflicts or remaining gates.
- The next increment, if applicable, deferred until authorized.
