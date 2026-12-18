# Local Git workflow

Identify the parent and current worktree from project or host evidence. At task boundaries
and at least daily on long work, fetch and merge the parent into the task branch.
Resolve conflicts there. Record any unavailable synchronization and its impact.
After a merge, apply the evidence rules in [verify](../verify/SKILL.md) at the next check.

Keep commits independently reviewable and revertible. Around ten files or 800 lines,
look for coherent splits. Keep supporting tests and docs with their behavior and unrelated
documentation separate. Inspect the staged diff, including pre-existing staged work.
Do not commit to the parent without explicit instruction.

Local commits are rollback points. A `wip:` checkpoint can protect unfinished work before
a handoff. Report it as unfinished and never leave one as the final delivery tip.
