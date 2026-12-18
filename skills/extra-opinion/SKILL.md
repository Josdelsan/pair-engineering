---
name: extra-opinion
description: Review a plan, spec or diff independently on request, for consequential uncertainty or before high-risk changes.
---

# Extra opinion

## Choose review depth

Honor explicit reviewer counts and model requests for the whole pass. Otherwise
choose by impact, uncertainty and reversibility:

- Self-review and verify routine, reversible changes with clear coverage unless
  independent review was requested or required.
- Use one independent reviewer for a significant plan, uncertain contract or
  complex change where a second perspective could affect the decision.
- Use two independent reviewers before high-impact or hard-to-reverse decisions,
  including critical architecture, access control, secrets, payments, risky data
  migrations and critical concurrency.

An explicit independent review request gets at least one reviewer when available.
Nobody edits during review.

Review one artifact on disk or a self-contained synthesis supplied directly by the
caller. Never require writing a conversation-only design to disk for review.

## Pick the artifact and the question

- **Implementation plan** (the usual case): does it cover the spec, in the right order, with the
  risks, the tests and the failure paths named? Could someone who was not in this conversation
  execute each step?
- **Spec**: what is ambiguous, contradictory or unimplementable? Which acceptance criterion is
  missing, and what did the text quietly decide?
- **Code change**: defects, not taste — a wrong assumption, an unhandled path, a test that would
  still pass with the bug in place.

Identify the artifact by path or include the synthesis and state one question. If the user named neither, review the plan or spec
this session is working from; for code, the diff against the parent branch.
Identify the base and head SHAs and any pending changes in scope. Include the
intended behavior, deliberate contract changes and acceptance criteria in the brief.

## Independent review

Read [delegation](delegation.md) before launching reviewers.

- Give each reviewer the same initial brief in a separate context. Keep their answers independent.
- After fixes, reuse each available reviewer with their own findings, decisions and
  the delta since their review. Reassess affected conclusions when the base, head
  or pending work changes. Report which revision each opinion covers.
- Give each the artifact, the question, the constraints that must survive, and the evidence bar: a
  finding without a location and a reason is not a finding.
- Read-only. A reviewer that edits the tree, or delegates further, is out of contract.
- Use the host's bounded review path, not ad hoc unbounded reviewers.
  Set a time or step cap and required finding fields before launch; enforce the cap with host controls
  rather than claiming a bounded review. Without an enforceable cap, do not launch; report the bounded
  review path as unavailable so the caller can use its fallback.
- Only use providers authorized for this codebase. Keep sensitive, private or regulated material out
  of external reviews; report the limit instead of transmitting it.

## Choose the models

- When requesting two, choose the reviewers together. Prefer **different providers**; among comparably capable options,
  the most capable. Two opinions from the same model in the same vendor buy very little.
- Discover what the host can launch at runtime. Never hardcode a model list, and never assume a
  reviewer is available because a name appears in an older session.
- If only one of two is available, run it and disclose the gap. None: hand the user a
  self-contained brief rather than pretending to have reviewed.

## Report

- Attribute findings to each reviewer with severity, location and reason.
- Where they disagree, say so and explain it. Never average the disagreement away — it is the most
  useful thing this skill produces.
- Then your own assessment: which findings you verified, which you would act on, what stays open.
- Nothing is edited, committed or implemented as part of the review.
