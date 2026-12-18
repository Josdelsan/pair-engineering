# Local test data and accounts

Resolve the effective target and ownership from project configuration. Recheck on
connection changes. Localhost alone proves neither. Stop on collisions. Ask if
shared, remote, production or real data could be affected or ownership remains unclear.

Use project tooling and existing local credentials. Within implementation or verification,
create, migrate, seed, reset or drop the task's own disposable test resources as needed.
Never use or copy a development database. Use synthetic identities, local fakes or
existing test integrations for email, SMS and payments.

## Database lifecycle

Automate setup, reset before full runs and teardown with the worktree in the project
harness. Derive stable names through project tooling. Allocate separate databases per
tree and never share one across concurrent runs. Prefer the existing server unless
requirements such as extensions or connection limits require a container. Provision
from a migrated template if available, otherwise migrate once and reset in place.

## Application accounts

Once you confirm the database is local, disposable and belongs to this worktree,
the same permissions apply whether you or the project harness provisioned and seeded it.
Reuse synthetic accounts or create the roles needed to test authentication and authorization.
Read test credentials from the private file or test fixture and sign in yourself.
If only a hash remains, reset that synthetic account's password through project tooling.
Keep usable passwords in the private file required by the core.

Even on a blocked task, provide the login URL, every identifier and role, absolute
password file path or exact passwordless steps, reset or expiry conditions and whether
sign-in was actually verified. Never invent credentials.
