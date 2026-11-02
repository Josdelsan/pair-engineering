# mockup-companion reference

Load this when writing the manifest, an option URL or the decision record. Nothing here belongs in
the main conversation unless the user asks.

## Manifest: `.git/mockups/<topic>/mockup-manifest.json`

Fixed fields, no free-form sections:

```json
{
  "topic": "upload-outcomes",
  "branch": "mockup/upload-outcomes",
  "base_branch": "feat/uploads",
  "base_commit": "55f7a44",
  "port": 5210,
  "startup": "npm run dev -- --port 5210 --strictPort",
  "options": ["a", "b"],
  "scenarios": ["mixed", "progress", "failed"],
  "phase": "composition",
  "translatable": true,
  "components_reused": ["src/components/Switch.tsx", "src/styles/tokens.css"],
  "user_choice": "b",
  "user_reason": "B but showing all names, without +N",
  "rounds": 2,
  "created_at": "2026-10-28"
}
```

`translatable: false` means standalone fallback: state it in the report and never offer it as an
implementation base.

## decision.md template

```markdown
# <topic>

## Decision
<the one question this mockup answers>

## Options
- a — <what it proposes, what it gains, what it costs>
- b — <...>

## Assumptions to confirm
- <visible assumption, cheap to reverse>

## Not covered
- <states or breakpoints not built>

## Rounds
- r1 — composition, options a/b
- r2 — tuning on <winner> by user feedback: <change>

## User choice
<option> — reason: <user's words>. Adjustments: <list>.
```

## URL shapes

```
http://localhost:5210/?option=a
http://localhost:5210/?option=b&scenario=failed
http://localhost:5210/?option=b&tune=1
```

`option` = design alternative. `scenario` = data/state variant. `tune` = phase 2 on the winner.
Use these three words only; no synonyms, so the worker cannot reinterpret them.

## Ports

- Never the project's dev port (5173 in this workspace) — it belongs to the user's own session.
- Pick a free port in 5200-5299, verify it is free right before launch, and pass `--strictPort` so a
  collision fails loudly instead of silently picking another port.
- Historically used and to be treated as taken: 5192, 5193, 5201, 8021.
- One port per mockup; two mockups in parallel must not share one.

## Databases

If the mockup needs writes, use the per-worktree DB (`pp-agent-db up`, then `source
~/.paseo/agent-db/<slug>.env`), never the shared dev DB on 5432. Read-only mockups need none.

## Closing checklist

- [ ] switcher and losing options removed
- [ ] branch renamed `feat/…`
- [ ] manifest written with rounds and user choice
- [ ] only this preview's process stopped
- [ ] nothing committed, merged or published without explicit authorization
