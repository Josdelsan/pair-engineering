---
name: second-opinion
description: "Obtains one focused outside perspective on a decision with meaningful trade-offs. Use when another viewpoint could expose a weak assumption or when the user requests one. Discovers available reviewers, prioritizes reasoning capability, and prefers different models and vendors among comparably capable options. Distinguishes independent review from self-review."
---

# Second opinion

Ask one bounded question in an independent context, then assess the response without changing the work under discussion.

## Inputs and capabilities

- The decision or question, relevant constraints, known facts, alternatives, and unresolved assumptions.
- The smallest artifact needed to reason about it, with sensitive material removed before sharing.
- An authorized reviewer or a way for the user to provide the brief to another session.

Use this for judgment and trade-offs. A systematic defect review of a code change needs its own
artifact scope and evidence requirements; an informal opinion is not a substitute for that review.

## Select the review context

- Follow explicit user reviewer preferences. Otherwise, inspect the host's available tools for
  reviewer discovery: named agents and provider/model listings where exposed.
  Establish the authoring model and vendor when known. Do not assume a reviewer is available merely
  because it is named in this skill or a previous session.
- Prioritize reasoning capability. Use current tool metadata, agent configuration, or verified model
  documentation to identify the most advanced, capable reasoning models available for this task.
  Do not infer capability solely from a model's name or release date; disclose uncertainty when the
  available evidence is incomplete.
- Among comparably capable candidates, prefer a different model and model vendor from the author.
  For multiple reviews, also prefer diversity between reviewers. Provider endpoints do not establish
  vendor diversity: two providers serving the same model are still the same model and vendor.
- Capability takes precedence over diversity. A same-vendor reviewer is acceptable, and a fresh
  context with the authoring model is preferable to a less capable same-vendor alternative chosen
  merely for a different model name. Do not choose a materially weaker model just to add a vendor.
- Always use a fresh review context that did not participate in producing the work. When selecting
  multiple reviewers, select them together before dispatch so each choice accounts for the others;
  give them the same neutral brief without sharing their responses with one another.
  For example, when Sol authored the work, prefer Astra and DeepSeek if discovery confirms they are
  available, top-capability choices that provide model/vendor diversity; these are not fixed pins.
- Record the reviewer/model when the host exposes it. If identity or context isolation cannot be
  established, disclose that limitation rather than asserting independence. Briefly explain the
  selection, including any capability trade-off or same-model/vendor fallback.
- If no separate reviewer is available, return an inline brief the user can take to another session.
  A self-critique may be useful in the meantime, but label it as such and never attribute it to a peer.

## Procedure

1. State one question. Include the known facts, constraints, candidate approaches, and the uncertainty
   the opinion should resolve. Avoid a repository tour or a full conversation transcript.
2. Make the brief self-contained and neutral. Do not identify the original author or imply that the
   reviewer should agree with an earlier conclusion. Distinguish established facts from assumptions.
3. Request a concise recommendation, its reasoning, the strongest counterargument, and evidence or
   additional information that could change the recommendation.
4. Give the review a bounded scope and a completion limit supported by the host. Do not launch recursive
   reviews. A failed or empty response is an unavailable opinion, not approval; report it and stop
   retrying unless there is a specific, bounded reason to try again.
5. Check factual claims against available evidence before adopting them. A confident recommendation
   does not override project requirements or decide a question that belongs to the user.

## Brief for a separate session

Supply these fields in ordinary text when direct delegation is unavailable:

- **Question:** the single decision to assess.
- **Established context:** relevant facts and sources.
- **Options and constraints:** what is feasible and what must remain true.
- **Unknowns:** assumptions that have not been verified.
- **Requested response:** recommendation, reasoning, counterargument, and missing evidence.
- **Scope:** read-only assessment; no implementation or further delegation.

## Report

Separate the reviewer's recommendation from your own assessment. Attribute only a response actually
received, describe any disagreement, and explain which claims you verified. State whether the review
used a separate context, another model/provider, or only self-critique, insofar as that is known.

Conclude with the decision this helps the user make and any remaining uncertainty. Do not edit files,
apply suggestions, or treat agreement as proof that an approach is correct.
