---
name: audit-docs
description: "Reviews documentation and inline guidance for stale claims, broken references, and conflicts with applicable project rules. Use for a requested documentation audit or after changes that may leave guidance outdated. Returns findings without editing files."
---

# Documentation audit

Report checkable discrepancies between documentation, the current implementation, and the rules that apply to the project.

## Inputs and capabilities

- A repository or supplied document set, the intended audit scope, and relevant project guidance.
- Read/search access to the selected documents and their supporting sources, or equivalent supplied excerpts.
- A way to identify the version, environment, or source revision a claim concerns when that matters.

If project rules are unavailable, audit factual drift against the supplied implementation and label
policy assessment as unavailable. Do not invent conventions and report their absence as violations.
If source access is missing, request the specific evidence needed or report the affected claim as unverified.

## Procedure

1. Establish the corpus. Start with the documentation entry points and the paths named by the user.
   Include inline guidance when it affects a claim. Exclude dependencies, generated output, private
   credentials, and unrelated repositories. For a large corpus, choose explicit batches and track coverage.
2. Establish the comparison sources. Read the applicable rules and locate the code, configuration,
   manifests, or tests that define the behavior described. Check that they concern the same version.
3. Inspect the selected documents for the following discrepancies:
   - Paths, commands, flags, or interfaces that no longer match their defining source.
   - Instructions that conflict with an applicable project rule or another authoritative contract.
   - Planned behavior presented as implemented, or unverified behavior presented as established.
   - Duplicated contracts whose copies disagree or have unclear ownership.
   - Structure, length, or organization that violates the project's documented conventions.
   - Missing prerequisites or ambiguous instructions that lead to materially different actions.
4. Verify each candidate finding. Cite the offending excerpt and the source that contradicts it.
   A command's absence from one manifest is not proof it is unavailable everywhere; check its documented
   invocation and relevant definitions. A preference about wording is not a correctness defect.
5. Consolidate repeated instances of the same underlying problem. Prioritize misleading operational
   guidance and incorrect contracts ahead of cosmetic improvements.

Parallel readers are optional when the host supports authorized delegation. Give each a bounded
document set and verify their findings yourself. Otherwise inspect the batches sequentially.

## Report

For each finding, provide:

- **Location:** file and line range, or a stable heading when line numbers are unavailable.
- **Claim:** the specific misleading statement or instruction, with a short excerpt.
- **Evidence:** the conflicting source or applicable rule, and what it establishes.
- **Impact:** what a reader could do incorrectly as a result.
- **Suggested correction:** a concrete edit, removal, relocation, or clarification.
- **Confidence:** distinguish confirmed discrepancies from questions requiring more evidence.

Finish with the highest-impact corrections, reviewed coverage, excluded material, and unresolved claims.
If no discrepancies were confirmed, say so for the reviewed scope only. Do not certify the whole
repository when only selected documents or excerpts were examined.

## Boundaries

This is a read-only review. Do not repair documents, change source, stage files, or run undocumented
commands to see what happens. Inspect command definitions as evidence; report runtime questions that
need a separately authorized check. Suggestions are not permission to apply them.
