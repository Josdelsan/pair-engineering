# Writing documentation

- Document current intent, contracts, responsibilities, constraints and observable behavior.
- Give each document one topic and purpose. Lead with its contract or task and name required inputs
  and capabilities; use working, self-contained examples.
- Keep one authoritative home per fact. Link to code, tests or output instead of duplicating schemas,
  signatures, generated inventories or enforced style without a reader need.
- Use short indexes and stable links; topics should be reachable from their area index within two steps.
- Keep lasting architecture/integration contracts in project docs and local context near its module.
- Distinguish implemented and verified behavior from proposals and unknowns. State relevant version
  or environment limits; replace assumptions with explicit questions or bounded claims.
- Remove preambles, repetition and vague advice. Keep established requirements and recurring guidance,
  not rules for every isolated mistake. Put history in change history unless needed to use the current system.
- Default limits: index/README 50 lines, reference/how-to/explanation 200, local agent entry point 30.
  Follow explicit project exceptions; compact first, then split distinct topics if needed.
- Update owning docs and remove stale references in the same change as the contract. Check local links, names, commands
  and claims before finishing; keep examples shareable for their audience.
