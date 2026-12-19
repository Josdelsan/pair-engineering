# Pair Supervisor for Paseo

Use this optional plugin to supervise existing chats on one host. It lives outside the four native agent bundles. The interface and the command examples are in Spanish.

## Local setup

Use Paseo 0.21.5 and Node 22.13+ with npm. From this directory run `npm ci --ignore-scripts`, `npm run typecheck` and `npm test`.
Check the intended daemon with `paseo daemon status --json`. Review the source before enabling plugins in Settings → Plugins. The switch is host-wide. Trusted plugins run without a sandbox and can access host files, processes, credentials and network services. See the [Paseo plugin guide](https://paseo.sh/docs/plugins.md).

For a trusted local checkout on that host, run `paseo plugin install "$PWD"` and check `paseo plugin ls pair-supervisor` for `running`. Keep that directory. After changes, run `paseo plugin reload pair-supervisor` and inspect `paseo plugin logs pair-supervisor` for failures.
Disable with `paseo plugin disable pair-supervisor`. Disabling retains local data and existing background sessions.

## Daily use

1. Open **Trabajos**. Each active main chat has a card. Paseo-linked child agents appear under their parent. Provider-internal tasks may only expose an activity count. Select a project or **Solo atención**. On a phone, use **Orquestador** to switch views.
2. Expand a title for recent excerpts. Open the source conversation to read the full reasoning behind a change. The chat footer shows progress for the selected main chat.
3. Choose **Responder** and check the recipient. The microphone opens the original Paseo chat for native dictation. The board keeps its own draft in client memory. You can also use keyboard dictation directly in the text field.
4. Open **Orquestador** in the workspace Explorer. The panel and board share a host conversation. Panel placement depends on the workspace. Try `pendientes`, then `Dile al de Hackbox que pruebe ahora` only if you intend to send that instruction. Supported verbs are `dile`, `pídele` and `envíale`. The plugin matches project, workspace, branch or main chat title. Choose among multiple matches. No match creates no work.
5. Check receipt in the original chat after an uncertain delivery. Acknowledgement means Paseo accepted the message. An active turn can be steered when supported, otherwise the message is queued. A pending permission must be resolved at its source.
6. Keep specification, design and release decisions in the original conversation. The plugin never approves requests, archives workspaces, merges or deploys. A recipient can act on instructions with its existing permissions.

## Model and rules

Open **Settings → Plugins → Supervisor**. By default the board uses local excerpts from recent assistant messages, excluding tool output and reasoning. The board refreshes every 15 seconds while mounted. States are estimates. **En espera** includes turns without enough evidence of completion. Review originals before relying on **Listos**.

**Consultas con IA** enables one provider/model for current and future projects on this host. The default is `codex/gpt-6.3-astra`. Pick an installed, authenticated provider. Enter rules such as “Prioriza decisiones pendientes. Separa hechos de suposiciones. No decidas diseño ni producción.” Save to start a new session on the next query.

Open questions use a background Paseo session in a dedicated directory without a code worktree. The provider receives the question, rules and bounded, filtered context for up to 40 recent jobs across projects. Filtering is heuristic. Sensitive material may remain. The plugin requests denial of unmatched permission prompts. Tools a provider allows without asking are outside this policy. Only enable trusted providers and projects. Custom rules guide replies and cannot change delivery logic.

**Resúmenes automáticos** is a separate opt-in. It sends changed excerpts in project-specific background sessions, up to 12 cards per batch, at most once per project every three minutes while a surface is open. It consumes provider quota. Failed versions keep the local excerpt until inputs or settings change. AI prose never determines routing or completion. Disabling AI stops new calls. A call already sent cannot be recalled.

## Local data and pilot

Paseo owns the original timelines. SQLite under `$PASEO_HOME/pair-supervisor/<host hash>/state.sqlite` (default home `~/.paseo`) stores up to three filtered excerpts per root, latest turn outcomes, summaries, delivery keys and results, background session references and the last 40 global messages. Progress and summary records older than 30 days are pruned on startup. Settings use Paseo host storage. No database is checked into the repository.

Compare similar sessions with and without the board. Record time to identify what changed, chats opened to find pending decisions, missed blockers and wrong recipients. Stop the pilot on a misdirected message. Multiple daemons have independent boards. This increment does not create investigations or clean up scheduled worktrees.
