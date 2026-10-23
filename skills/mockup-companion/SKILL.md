---
name: mockup-companion
description: "Creates isolated, inspectable UI/UX mockups through a user-selected subagent so visual decisions do not fill the main conversation with implementation details. Use when a user requests a design preview or comparing layouts, navigation, or interactions would help them choose. Reusable directly in chat or from another workflow; ask before creation, discover available models, and retain the chosen design as a reference."
---

# Mockup companion

Help the user choose a UI/UX direction through bounded visual previews; keep mockup implementation in a subagent and the decision in the main conversation.

## Establish the decision and permission

1. Identify the concrete question the preview should answer, established constraints, and relevant
   project context. Reuse the calling workflow's answers rather than restarting its interview.
2. Offer the companion when seeing a design would materially help. Ask before creating mockups;
   an explicit request to create them counts as approval. Explaining a UI issue alone is not approval.
3. Default to one preview for a specified proposal or two alternatives for a comparison. Alternatives
   must differ on the decision at hand, not just incidental decoration. Add more only when another
   option would answer a distinct unresolved question.
4. Ask one question at a time, only for meaningful decisions. State inexpensive, reversible visual
   assumptions instead of interviewing about every detail. Do not require confirmations for updates.

The calling agent owns user questions and the final decision. The worker returns material unknowns
to that agent; it does not start its own interview or make consequential product decisions.

## Let the user select the worker model

- Inspect the host's available delegation tools, named agents, and provider/model listings. Establish
  which models can actually be launched with direct implementation and preview capabilities.
  Do not assume an installed skill, a model name, or a frontend agent exists on every host.
- Before the first delegation, ask whether the user has a model preference. Present a few genuine
  available choices with concise explanations, using the host's question tool when suitable. If the
  user already specified an available model for this session, honor it without asking again.
- Do not force a particular frontend agent, model, or vendor. On hosts with fixed-model named agents,
  offer only their supported mappings; do not claim a model can be selected independently of its agent.
  With only one eligible model, explain that limitation and let the user accept or decline it.
- Reuse the selected model throughout this mockup session, including alternatives and revisions,
  unless the user requests a change. Verify the launched identity where tools expose it; do not
  silently substitute a different model if the selection becomes unavailable.
- If no eligible worker is available or delegation fails, report the blocker and preserve a concise
  reusable brief and any useful partial work. Do not silently build in the main session or retry
  indefinitely. A worker must implement directly without recursively delegating.

## Bound the delegated work

Give the selected worker a self-contained brief containing:

- The UI/UX decision, requested alternatives, binding choices, and visible assumptions.
- Relevant project paths and guidance, source baseline, and the scope of working changes to include.
- Existing stack, components, styles, tokens, and assets to reuse, or how to discover them.
- The retained isolated workspace and permitted changes; exclude unrelated files and secret stores.
- Sample-data needs, target viewport, and only the interactions/states needed for the decision.
- Available preview/browser tools, required observations, and the result format below.
- A bounded scope and completion limit supported by the host; report controls that are unavailable.

Have the worker inspect necessary source itself. Do not copy a repository tour, full conversation,
implementation transcript, credentials, or unrelated customer data into the brief. Keep the worker
session reusable for revisions. Main-context updates should contain decisions, blockers, and results.

## Build an isolated preview

- Use a separate worktree or isolated source copy when project source is needed. Otherwise use a
  simple standalone workspace. Keep it in a retained private local location, not an automatically
  cleared temporary directory. Do not modify the original checkout, switch its branch, or commit.
- Inspect the relevant current source state. Include relevant tracked working changes and necessary
  non-sensitive untracked UI files in the isolated copy without altering or committing the originals.
  Do not copy environment/credential files. Record the commit when applicable and included changes;
  if the snapshot cannot faithfully represent the UI being discussed, report that before presenting it.
- Reuse the established frontend architecture, components, design tokens, styling, and assets where
  they serve the preview. Do not introduce another stack because it is easier for the worker.
  If no stack is established, choose the simplest runnable mockup without deciding the product stack.
- Use local sample data and implement only the states and interactions needed to compare designs.
  This is a disposable preview, not a production frontend slice or an authorization to add features.
- Inspect startup scripts and reused layouts/providers before launch. Disconnect live API, analytics,
  authentication, and other service initialization; an isolated worktree does not isolate network
  effects or shared resources. When the normal app shell needs real services, use an isolated preview
  entry point with the real visual components instead of activating those services.
- Prefer no login. If evaluating an authenticated state requires one, use a local-only fixture identity
  or simulated login. Supply disposable demo credentials when needed, clearly labeled as preview-only.
  Do not retrieve, reuse, or expose real account credentials or implement a production auth bypass.
- Keep necessary setup and dependency changes inside the preview workspace. Report setup that needs
  access or changes beyond that boundary instead of silently expanding scope.

## Verify and present

1. Have the worker start a preview with a known process or managed-terminal identity, its own available
   port, and a lifecycle that survives the worker's return. Do not reuse or stop an unidentified service.
2. Have the worker follow [browser verification](../browser-verification/SKILL.md) for each alternative
   and the decision-relevant interactions. It inspects rendering and useful evidence itself, returning
   a concise observation summary and artifact paths rather than filling the main session with captures.
3. Separate service reachability, rendered acceptance, and user-device access. An HTTP success does not
   establish correct rendering; a worker's localhost check does not prove the user's device can open it.
   Supply a current-device localhost or existing host-preview URL, with direct links or clear navigation
   to each labeled option. Do not set up external publishing or new network infrastructure by default.
4. If browser tooling or user-device access cannot be verified, say exactly what is unverified and
   provide focused manual checks. The user may inspect a reachable preview, but do not label it verified
   or treat its unverified behavior as established. Known broken alternatives must be repaired or
   reported as blocked, not offered as ready choices.
5. Present concise differences, relevant trade-offs, limitations, and access details. Let the user
   choose an option, request changes, reject the alternatives, or defer. Do not choose on their behalf.
   Send approved revisions to the same worker session and repeat affected checks.

Keep the preview available while the user compares alternatives. Browser-check cleanup does not end
the preview server's lifetime; the companion owns it until the comparison ends.

## Retain the reference and close the preview

- Retain the mockup files and alternatives. Keep a small local manifest with the workspace, source
  baseline, option entry points, startup command, working directory, and owned process/terminal details.
  Include required non-secret setup so the preview can be restarted after its server is stopped.
- Record the user's choice and rationale, requested adjustments, material assumptions, omissions, and
  verification status in a concise decision summary. If no choice was made, record that outcome.
- When the user selects a final direction, rejects the alternatives, explicitly defers, or cancels,
  stop only this companion's preview process and confirm its state. Do not terminate unrelated services.
  While awaiting the user, retain the process details for the supervising agent to manage cleanup.
- Retain files until cleanup is explicitly authorized. Do not automatically merge mockup code, start
  product implementation, commit, or publish. The design is a reference for a separately scoped step.

## Return to the conversation

Return a concise, readable result containing:

- The decision being illustrated and labeled option links with their meaningful differences.
- The selected model/agent when known, access instructions, and preview-only login details if needed.
- Observed render/interaction checks, evidence paths, limitations, and unverified access or behavior.
- The user decision and adjustments when made, retained reference/manifest paths, and server state.
- Restart details after shutdown, or the capability blocker and useful partial artifacts if incomplete.

Do not return code dumps or claim that a worker's empty response means completion. When invoked from
elicitation or another workflow, return the decision and reference there without restarting discovery.
