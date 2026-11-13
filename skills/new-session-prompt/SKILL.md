---
name: new-session-prompt
description: "Writes and keeps the context file that a fresh session or a subagent needs: this session's decisions and research, in one file updated as the session advances. Use before starting a new session on a topic, or before delegating to a subagent that cannot see this conversation."
---

# New session prompt

One file per session, kept current, plus the prompt that points at it. The receiver is either a fresh
session starting a topic or a subagent this session orchestrates.

## The file

`parent-session-<stamp>.md` inside `<repository>/.sessions/`, where `<stamp>` is `YYYYMMDD-HHMMSS`
followed by the session id the host exposes (a short slug when it exposes none).

- **One file per session, updated in place.** Before writing, look for this session's file: `.sessions/.current`
  holds the path of the one already created. If it exists, update it and **keep its original stamp**, so a
  prompt already handed out keeps resolving. Never create a second file for the same session.
- `.sessions/` is added to `.git/info/exclude`: visible in the editor, untracked in this clone, and no
  shared `.gitignore` change. No repository: `${TMPDIR:-/tmp}/sessions/`. Never a path git would track.

## What it holds

1. **Topics** — one line each, with what that topic must produce.
2. **Decisions** — each decision taken, its reason, and what was rejected. The outcome and the why, never
   the argument that led there.
3. **Research** — what was investigated, what was found, what was ruled out, and where the evidence lives:
   paths, links, commands that reproduce it.
4. **State** — repository, branch or worktree, what is done, what is half-done, and any uncommitted work the
   receiver must preserve.
5. **Open questions** — what is not settled, with the options considered.
6. **Constraints** — task-specific limits and exceptions. Omit defaults the receiver already has;
   inline essential constraints it cannot otherwise access.

Updating means rewriting the sections that changed, not appending a log: the file must still read in one
pass. A decision without its reason is unusable, and a transcript is not context.

## For a new session

One line, paste-ready, absolute path, topic and expected result:

```text
Read "/abs/path/parent-session-20261108-141530-1f40083.md" in full before anything else. It carries the
decisions and research from the session that started you. Topic: <topic>. <what to produce>.
```

Conditions go after the block, not inside it.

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
