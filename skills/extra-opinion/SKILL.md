---
name: extra-opinion
description: Gets two independent reviews of an implementation plan, a spec or a code change, from two different models, and reports what each found. Use before implementing a plan or a spec, before a change that is expensive to reverse, or when the user asks for another pair of eyes.
---

# Extra opinion

Two reviewers, two viewpoints, one artifact. Read-only: nobody edits while reviewing.

Review what exists on disk — a plan, a spec, a diff — not the conversation that produced it.

## Pick the artifact and the question

- **Implementation plan** (the usual case): does it cover the spec, in the right order, with the
  risks, the tests and the failure paths named? Could someone who was not in this conversation
  execute each step?
- **Spec**: what is ambiguous, contradictory or unimplementable? Which acceptance criterion is
  missing, and what did the text quietly decide?
- **Code change**: defects, not taste — a wrong assumption, an unhandled path, a test that would
  still pass with the bug in place.

Name the artifact by path and state one question. If the user named neither, review the plan or spec
this session is working from; for code, the diff against the parent branch.

## Two reviewers, independent

- Two separate contexts, the same brief, neither seeing the other's answer. No round trips unless a
  finding needs evidence.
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

- Choose the reviewers together. Prefer **different providers**; among comparably capable options,
  the most capable. Two opinions from the same model in the same vendor buy very little.
- Discover what the host can launch at runtime. Never hardcode a model list, and never assume a
  reviewer is available because a name appears in an older session.
- One reviewer available: run it and say the second opinion is missing. None: hand the user a
  self-contained brief rather than pretending to have reviewed.

## Report

- Findings per reviewer, attributed, each with severity, location and reason. Keep the two voices
  apart instead of merging them.
- Where they disagree, say so and explain it. Never average the disagreement away — it is the most
  useful thing this skill produces.
- Then your own assessment: which findings you verified, which you would act on, what stays open.
- Nothing is edited, committed or implemented as part of the review.
