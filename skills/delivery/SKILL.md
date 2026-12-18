---
name: delivery
description: Use for pushes, pull requests, CI follow-up, merges, branch sync, cleanup and deployments.
---

# Delivery

Follow the repository's documented workflow, protections and recent PRs. Ask before
deviating or if the target is unclear. Respect explicit limits and check for unintended
deployments before triggering automation. Never bypass approvals.

## Request scope

- Review and status requests are read-only. Apply [verify](../verify/SKILL.md)
  before any push. A push request ends at the push.
  Use a PR to integrate into the default branch or `main` unless the user explicitly
  requests a direct push and repository protections allow it.
- A request to create or merge a PR or "take it to main" authorizes the cycle below without
  repeated confirmation. Reuse an existing PR when applicable. For a draft or
  open-only request, push and open the PR, then leave it open.
- A deployment request covers the intended version and environment. Full delivery
  includes integration through deployment. Both include production when clearly targeted.
  Only for these requests, approve the matching deployment if eligible after checks
  pass and verify the rollout. A PR or merge alone never authorizes deployment approval.

## Integration cycle

1. Verify the proposed revision. Push the task branch and open or update the PR
   as needed against the intended base. Never merge a draft or self-approve a PR.
2. Discover applicable checks from repository rules, workflows, recent PRs and
   external workers. Follow check runs, commit statuses and reviews for this revision.
   An empty list can mean registration is pending. Proceed without CI only when
   repository evidence confirms none applies and local verification is complete.
   Bound waits and report missing, inaccessible or stalled requirements as blockers.
3. Address in-scope failures and review comments. After changes, recheck affected
   evidence and follow CI on the new revision. Preserve other contributors' work.
4. Once requirements pass, confirm the target and current PR head still match the
   reviewed change. Merge automatically using the verified head SHA as a condition
   where supported. If the head or relevant base changed, reassess before merging.
   Confirm integration before syncing or cleaning up.

## After integration

- After merging into `main`, sync the confirmed `dev` or `develop` branch if present.
  Verify it contains all of main's history and retains its own work.
- After integration into main or development, delete the local and remote task branch
  only if fully merged, unchanged and unused. Never force deletion or remove shared or protected branches.

Report results, links and remaining blockers.
