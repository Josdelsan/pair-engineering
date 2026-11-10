---
name: implementation-plan
description: "Writes a self-contained implementation plan from an agreed design, supplied text, or a design file. Use when the user asks to write an implementation plan, turn the current design into executable tasks, or prepare work for another session. Produces one private plan file and stops; it does not implement the plan or create commits."
---

# Implementation plan

Write one private plan for the agreed delivery increment, executable without this conversation;
return its location and stop. A broad roadmap is not one execution plan.

## Establish the design and baseline

1. Use the design explicitly supplied with the request. Read it if it is a file path. When no design
   is supplied, use the decisions reached in the current conversation; do not start from a stale note
   merely because one exists on disk.
2. Inspect the repository's instructions, relevant implementation, tests, manifests and available
   verification commands. Resolve factual questions from those sources before asking the user.
3. Record the absolute repository root, branch/worktree and current changes. Identify untracked or
   uncommitted files that are required inputs: a new worktree from HEAD will not automatically contain
   them. The plan must explain how its executor preserves that baseline without staging or discarding it.
4. Resolve small implementation choices using the project's established patterns. If an unresolved
   decision would change the scope or produce materially different implementations, stop before
   writing the plan and ask a focused question through the host's question tool. If it has none, ask
   directly. Recommend the available elicitation skill when a larger requirements discussion is needed.

Planning is not permission to run a migration, alter a checkout, or implement a candidate solution.
If a proposed verification command has not been run, describe its expected result rather than claiming
it already passes. Keep source reads bounded to the design and omit sensitive values from the plan.

## Select private storage

- In the target repository, run `git rev-parse --git-common-dir`. Resolve the returned directory to
  an absolute path before creating its `plans` subdirectory. Use that shared Git directory rather than
  assuming `.git` is a directory in the current worktree.
- If Git cannot identify a repository, use a permitted temporary directory, preferring
  `${TMPDIR:-/tmp}/plans`, and tell the user about the fallback. Confirm that the resolved destination
  is outside the project tree; a project-local temporary folder is not an acceptable substitute.
- Name the file with the result of `date +%Y%m%d-%H%M%S`, followed by a short task slug and `.md`.
  Check for a collision and choose a unique suffix rather than replacing another plan.
- Never change `.gitignore` to accommodate the artifact. If the host's permissions prevent writing
  the chosen file, request that specific access or report the blocker; do not switch to implementation
  or write into a tracked documentation directory to get around the restriction.

Only the destination directory and this one plan file may be created by this workflow. Do not edit
source, tests, task boards, knowledge records, or repository configuration while preparing the plan.

## Define the work before ordering it

If the design spans independently useful deliveries, propose the smallest coherent first increment
and agree its scope before detailed planning. Record later increments as deferred, not executable tasks
in the same run. Each plan needs its own acceptance criteria and stopping point; splitting one giant
feature into many tasks or commits does not bound the delivery.

List each file this increment will create, modify or remove, with its responsibility. Choose
boundaries that follow the existing project; do not turn planning into an unrelated reorganization.
Include tests and documentation in this map, and distinguish files to inspect from files to change.

Within the increment, group work into reviewable outcomes. Each task must deliver a behavior or artifact that can be
checked independently. Include supporting configuration and documentation with the outcome they enable;
avoid standalone scaffolding steps whose correctness depends entirely on unspecified later work.

Order tasks by dependency. A new interface must be defined by an earlier task before another task
relies on it. If separate workers may receive individual tasks, repeat the relevant interface names,
types and constraints in their task rather than relying on shared conversational memory.

## Contents of each task

For every numbered task, specify:

- **Deliverable:** the observable result and why this task is a coherent unit of work.
- **Files:** exact repository-relative paths, labeled create/modify/remove/test. Include useful current
  line ranges for edits, without treating those ranges as stable after earlier tasks change the file.
- **Dependencies and interfaces:** the exact consumed and produced names, signatures, data shapes,
  error behavior and ownership assumptions that another task needs to know.
- **Acceptance cases:** named scenarios and concrete assertions derived from the design, including
  relevant negative cases. A generic instruction to test edge cases is not an acceptance criterion.
- **Execution checklist:** the steps needed to establish the failing behavior where appropriate,
  implement the outcome, and observe the stated passing checks. Name only task-scope commands
  (affected tests, lint, types); the whole-feature suite belongs to *Validation and smoke test*, never
  to a task's checklist.

Use a test-first cycle for defects and meaningful executable behavior: name the case, its assertion,
the exact command that demonstrates the expected failure, and the command/result that demonstrates
success. For documentation or other non-code deliverables, specify appropriate observable checks
instead of manufacturing a failing code test.

Verification commands must exist in the repository or be introduced explicitly by this plan. State
their working directory and what counts as passing. Include the available lint, type, build or other
checks relevant to the task; identify absent tooling rather than inventing a command for it.

Every task's verification uses the database that belongs to the execution worktree: name the
project's own tool or test command that supplies it, and never point a run at another tree's database.
Two runs that cannot be isolated must serialize rather than share one; the development database is
never a test database.

Describe contracts and decisions, not implementation bodies. Do not fill the plan with source code
that the executor should write against the actual files. Eliminate unresolved placeholders, vague
repair instructions, undefined symbols and references such as "do the same as an earlier task".
No task may stage, commit, push, publish, or bypass a failing gate as part of its completion.

## Assemble the plan

Begin with the increment title, a one-sentence goal and stopping point, the proposed architecture, the actual technology
choices, the absolute execution repository and the absolute plan path. Label the plan as a private
execution guide that is not to be committed.

Use these sections:

1. **Design:** this increment's agreed behavior, reasoning, exclusions, constraints and deferred work,
   inlined so the document stands alone. Deferred work is not permission to implement later increments.
   Do not replace the design with a link to this session or another brief.
2. **Repository baseline:** the relevant starting state and any prerequisite for preserving existing work.
3. **Global constraints:** exact supported versions, dependency restrictions, naming and platform rules
   established by the design or repository. These apply to every task.
4. **File map:** the responsibility and planned treatment of each affected file.
5. **Tasks:** the ordered, individually checkable outcomes and interfaces described above.
6. **Validation and smoke test:** exact acceptance commands for this increment and manual steps with
   expected observations. Follow `testing` → *Keep the loop fast* for when tests run and whether a full
   suite is justified; splitting deliveries does not create a full-suite gate after each task or increment.
   Name external access or human input that can block acceptance.

The final gate must exercise the claimed integration or user-facing behavior, not just its internal
units. For a visual change, describe the browser/manual observations required. If a gate cannot be
performed, the executor reports partial completion and its blocker instead of marking it passed.
End with the work uncommitted and awaiting review; authorization to execute is not approval to publish.

## Review once and return

Before returning the file, check that every in-scope design decision is covered, deferred work stays
outside the tasks, all file/interface names agree,
dependencies are ordered, and the verification steps have concrete outcomes. Remove placeholders and
accidental implementation or publication steps. Make necessary corrections in this same file.
Do this review yourself; do not start `extra-opinion`, external reviewers, or a second planning loop.

Return the absolute plan path and a one-line inventory of its tasks. Then offer the next steps as
separate fenced blocks, one prompt each, with the absolute path substituted and nothing else inside
the block. Follow each block with one line saying when to choose it. Choose only the applicable
prompts:

````text
/extra-opinion "<absolute-plan-path>"
````

**Extra opinion** — a plan needing an adversarial read, especially irreversible work or changes
involving authentication, authorization, cryptography, secrets, money or concurrency.

````text
/autonomous-execution "<absolute-plan-path>"
````

**Autonomous execution** — unattended execution under that workflow's permissions and escalation rules.

````text
Implement the plan at "<absolute-plan-path>" task by task: one commit per task, integrate the parent
branch at each boundary, and report the checks you actually ran.
````

**Implementation** — paste it here or in a fresh session; the plan is self-contained either way.


Offering these actions does not invoke them. Stop after delivering the plan.

## Branch cadence

- Commit per task on the feature branch, and integrate the parent branch (`git fetch && git merge
  origin/<parent>`) at every task boundary — at least once a day on a long feature.
- Put that integration in the plan as its own step when the branch will live more than a day, with the
  tier of verification it needs.
