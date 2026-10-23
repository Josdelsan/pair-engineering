---
name: elicitation
description: Interviews the user about a plan or design one question at a time until shared understanding is reached, then gets one or two independent reviews of the synthesized plan based on interview length and revisits any substantive objections with the user. Use before building anything whose requirements are vague, underspecified or assumed rather than stated; when a request could reasonably be read two different ways; when a design decision would be expensive to reverse; when about to write a spec or plan from a one-line request; or when the user asks to elicit requirements, stress-test a plan, or says "interview me".
---

# Elicit and break down this plan, then get second opinions

Interview the user until you reach a shared understanding. Focus on decisions that
materially affect scope, feasibility, or would be expensive in time or resources to
reverse. Resolve prerequisite decisions before dependent ones.

For broad or abstract requests, establish the overall direction and boundaries
first. Avoid expanding every branch into detailed requirements.

When a remaining detail is inexpensive to reverse and does not block a consequential
decision, state a reasonable working assumption and leave it for implementation
rather than asking another question. Keep those assumptions visible so the user can
correct them.

If a question can be answered by exploring the codebase, explore the codebase
instead of asking.

## Asking

Ask when the user's answer would resolve a meaningful uncertainty or decision.
Progress updates, explanations, summaries, and transitions do not need a question
or confirmation.

Use the host's question tool when structured choices make answering easier. In
Claude Code that tool is `AskUserQuestion`. Use prose when open input is more
appropriate or no question tool is available.

Ask one question at a time and wait for the answer before asking the next. When
using the question tool, use one array entry per call.

- **Options are answers you would genuinely act on differently. Never pad to fill
  slots.** If you are inventing an option to reach a count, you have fewer real
  options than you think — use the real number.
- A fabricated option is worse than no option: it anchors the user toward a choice
  that was never real. Fewer real options beat more invented ones.
- Give a recommended answer when the available context supports one, and briefly
  explain why. When presenting options, put the recommendation first and label it
  `… (Recommended)`. `description` gives the consequence of choosing that option,
  not a restatement of its label.
- `AskUserQuestion` requires two to four options. Do not invent alternatives to
  satisfy that minimum; use prose when the tool cannot accommodate the genuine
  answer choices.
- The `question` field carries the full prose question — the nuance belongs there.
  Options are answer shapes, not the question itself.
- Never add an "Other" option. The host appends one itself.
- `header` is at most 12 characters.

When the question genuinely needs open input, explain why a useful set of options
or recommendation cannot yet be given, then let the user answer freely in prose.

## Visual decisions

When seeing a layout or interaction would help resolve a UI/UX decision, offer the
[mockup companion](../mockup-companion/SKILL.md). Ask before creation; an explicit
request for mockups counts as approval. Let the companion own model selection,
delegated creation, preview verification, and lifecycle management rather than
duplicating those instructions here.

Pass the current decision, established constraints, and relevant project context.
Keep the interview in this conversation, use the preview to ask the next meaningful
question, and carry the user's choice, assumptions, and reference into the synthesis.

## When you reach shared understanding

1. **Synthesize the plan.** Write a tight, self-contained summary of the plan as
   refined through the interview — the decisions made and the reasoning. This is the artifact
   the peers review, so it must stand on its own without this conversation.
2. **Get independent review proportional to interview length.** Count substantive
   interview questions answered before the first review. Exclude routine
   confirmations and questions arising from reviewer feedback.
   - **Five or fewer:** request one independent review through `second-opinion`.
   - **Six or more:** request two independent reviews of the same synthesized plan
     in separate contexts, using `second-opinion` for each.
   Follow `second-opinion` for reviewer selection and availability rather than
   hard-coding models or providers. For two reviews, coordinate selection before
   dispatch to prioritize capability and diversity across both reviewers.
   Ask each reviewer to critique the plan and propose revisions — risks, missed
   cases, weak assumptions, better alternatives.
3. **Revisit substantive objections.** Consider every substantive objection; with
   two reviewers, take the *union* of what they raise, not just what they agree on.
   A well-argued objection from one reviewer is enough to warrant consideration.
   Put each substantive point that needs a user decision to them one at a
   time, following the asking guidance above. Drop noise and anything already
   settled; relay judgement, not a transcript.
4. **Converge.** Once the objections are resolved or consciously dismissed,
   restate the final plan.
5. **Hand back the next step** as a paste-ready prompt:
   ```text
   /implementation-plan on the design we just agreed.
   ```
   When the next agent will not share this session, offer:
   ```text
   Hand off the design we just agreed to a fresh agent with the handoff workflow.
   ```

## Constraints

- One question at a time, always. Never batch.
- The peer pass is a second opinion, not a takeover — the user's decisions stand
  unless a peer surfaces something that genuinely changes their mind.
- Where the peers disagree with each other, put that disagreement to the user
  rather than picking a side yourself.
- The interview and peer pass are read-only except for user-approved mockup companion
  work in its isolated preview workspace and management of its preview process. The
  product checkout remains untouched; product implementation is a separate step.
