---
name: delivery
description: Use for pushes, pull requests, CI follow-up, merges, branch sync, cleanup and deployments.
---

# Delivery

Follow the repository's documented workflow, protections and recent PRs. Ask before
deviating or if the target is unclear. Respect explicit limits and check for unintended
deployments before triggering automation. Never bypass approvals.

- A push request ends at the push. Review and status requests are read-only.
- A PR request includes pushing, following checks and review comments, fixing issues
  in scope and automatically merging the verified revision once all requirements pass.
  Recheck after changes. Never self-approve or merge a draft or an open-only PR.
- After merging into `main`, sync the confirmed `dev` or `develop` branch if present.
  Verify it contains all of main's history and retains its own work.
- After integration into main or development, delete the local and remote task branch
  only if fully merged, unchanged and unused. Never force deletion or remove shared or protected branches.
- A deployment request covers the intended version and environment. Full delivery
  includes the PR through deployment. Both include production when clearly targeted.
  Once checks pass, approve the matching deployment if eligible and verify the rollout.

Report results, links and remaining blockers.
