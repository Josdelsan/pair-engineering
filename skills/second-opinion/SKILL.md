---
name: second-opinion
description: "Obtains one focused outside perspective on a decision with meaningful trade-offs. Use when another viewpoint could expose a weak assumption or when the user requests one. Supports a single provider and distinguishes independent review from self-review."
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

- Follow the user's reviewer preferences and the capabilities actually available.
- Prefer a fresh context that did not participate in producing the work. A different model or provider
  can add diversity, but is not required; a fresh session with the same provider is still useful.
- Record the reviewer/model when the host exposes it. If identity or context isolation cannot be
  established, disclose that limitation rather than asserting independence.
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
