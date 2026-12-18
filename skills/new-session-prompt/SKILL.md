---
name: new-session-prompt
description: Prepare or refresh a private continuation for a new session, rotation or worker that lacks the necessary context.
---

# New session prompt

One file per session, kept current, plus the prompt that points at it. The receiver is either a fresh
session starting a topic or a subagent this session orchestrates.

If the session loses its goal or repeats mistakes, propose a continuation and obtain
agreement before moving. For authorized rotation, stay in the same workspace and
worktree. Include the predecessor ID, request completion notifications and record the
successor ID. The predecessor stops editing permanently on launch. Confirm predecessor
inactivity via host status before writing. Use [delegation](../extra-opinion/delegation.md)
when launching a successor.

## The file

`parent-session-<stamp>.md` inside `<repository>/.sessions/`, where `<stamp>` is `YYYYMMDD-HHMMSS`
followed by the session id the host exposes (a short slug when it exposes none).

- Update this session's file in place, keeping its stamp. Match by session ID or the
  exact path retained in this session if no ID exists. Never rely on a shared current
  pointer. Resolve ambiguous ownership before updating. Avoid filename collisions.
- Resolve the local exclude file with `git rev-parse --git-path info/exclude`.
  Preserve its contents and exclude `.sessions/` locally. Never change shared
  `.gitignore` or write a tracked file. Outside Git use `${TMPDIR:-/tmp}/sessions/`.

## What it holds

1. **Topics** — one line each, with what that topic must produce.
2. **Decisions** — each decision taken, its reason, and what was rejected. The outcome and the why, never
   the argument that led there.
3. **Research** — what was investigated, what was found, what was ruled out, and where the evidence lives:
   paths, links, commands that reproduce it.
4. **State** — repository, branch or worktree, what is done, what is half-done, and any uncommitted work the
   receiver must preserve. Include current verification evidence and what invalidates it.
5. **Open questions** — what is not settled, with the options considered.
6. **Constraints** — task-specific limits and exceptions. Omit defaults the receiver already has;
   inline essential constraints it cannot otherwise access.

Updating means rewriting the sections that changed, not appending a log: the file must still read in one
pass. A decision without its reason is unusable, and a transcript is not context.

## For a new session

Use [handback](../implementation-plan/handback.md). Give one paste-ready line asking
the receiver to read the absolute file path in full, naming the topic and expected result.

## For a subagent

A subagent cannot see this conversation, so it gets the file and its own scope:

- Make sure the sections the worker needs are current — usually *Decisions*, *Constraints* and the exact
  interfaces it must consume or produce.
- Point it at the sections it needs rather than the whole file when the file carries other topics: "Read
  *Decisions* and *Constraints* of `/abs/path/parent-session-….md`".
- State the boundaries: what it may touch, what it must not, and how its result will be judged.

## Boundaries

- Write or update the file, then stop. Do not start the session or the subagent unless the user asked for
  that.
- Name what the receiver cannot reach: a conversation-only agreement, a file outside the repository, a
  service behind a login.
- Nothing is committed. A plan or brief that already exists is referenced, never duplicated.
