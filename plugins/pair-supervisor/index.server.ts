import type { PluginServerContext, PluginHandlerContext } from "@getpaseo/plugin/server";
import { board, instruction, checkRequest, settings, type Card } from "./shared/api.ts";
import { current, deliver, inventory, loadCards } from "./server/board.ts";
import { createSummarizer } from "./server/summaries.ts";
import { consult } from "./server/assistant.ts";
import { route } from "./shared/route.ts";
import { owner, member, excerpt } from "./server/state.ts";
import { openStore, type Store } from "./server/store.ts";

type Api = PluginHandlerContext["paseo"];
export default function contribute(server: PluginServerContext) {
  const config = server.registerSettings(settings);
  let live = true;
  let storage: Store | undefined;
  let host = "";
  let busy = false;
  const summarize = createSummarizer(() => live);
  let cache: { cards: Card[]; fetchedAt: number } | undefined;
  let pending: Promise<Card[]> | undefined;
  let generation = 0;
  function invalidate() {
    generation++;
    cache = undefined;
  }
  async function store(p: Api) {
    if (!host) host = (await p.hosts.list()).self.serverId;
    if (!live) throw new Error("Plugin cerrado");
    return (storage ??= openStore(host));
  }
  async function read(p: Api, db: Store) {
    if (cache && Date.now() - cache.fetchedAt < 5000) return cache;
    const before = generation;
    pending ??= loadCards(p, db).finally(() => {
      pending = undefined;
    });
    const result = { cards: await pending, fetchedAt: Date.now() };
    if (before === generation) cache = result;
    return result;
  }

  server.addHook("agent.turn.before", async ({ agent, turnId }, { paseo }) => {
    if (agent.background || agent.metadata[owner]) return;
    (await store(paseo)).turn(agent.id, turnId, "running");
    invalidate();
  });
  server.addHook("agent.turn.after", async ({ agent, turnId, outcome }, { paseo }) => {
    if (agent.background || agent.metadata[owner]) return;
    (await store(paseo)).turn(agent.id, turnId, outcome.kind);
    invalidate();
  });
  for (const event of [
    "agent.permission.before",
    "agent.permission.after",
    "agent.archive.after",
    "agent.create.after",
    "agent.close.after",
  ] as const)
    server.addHook(event, async () => invalidate());

  server.handle(board, async (_, { paseo }) => {
    const db = await store(paseo);
    const [result, state] = await Promise.all([read(paseo, db), config.read()]);
    const summaries =
      state.status === "ready" && state.values.enabled && state.values.summaries
        ? summarize(paseo, db, config, state.revision, result.cards)
        : {};
    return {
      ...result,
      ...summaries,
      host,
      messages: db.messages(),
      busy,
      enabled: state.status === "ready" && state.values.enabled,
    };
  });
  server.handle(checkRequest, async (t, { paseo }) => {
    const live = await current(paseo, t);
    return !!live?.a.pendingPermissions.some((r) => r.id === t.request);
  });
  server.handle(instruction, async ({ text, key, target, expected, host: origin }, { paseo }) => {
    const db = await store(paseo);
    if (origin !== host) throw new Error("El host ha cambiado");
    if (target) {
      const result = await deliver(paseo, db, target, text, key);
      invalidate();
      return result;
    }
    const { cards } = await read(paseo, db);
    const order = route(text, cards);
    const save = (message: string) => {
      db.write("user", excerpt(text, 1500) || "Consulta privada");
      db.write("assistant", message);
      return { accepted: true, message };
    };
    if (order) {
      // Re-resolve against a fresh inventory, even if a cached match was unique.
      const fresh = (await inventory(paseo, host)).map(({ agent, space }) => ({
        root: member(agent),
        project: space.projectCustomName || space.projectDisplayName,
        space: space.title || space.name || space.id,
        branch: space.branch || "",
      }));
      const { candidates, body } = route(text, fresh)!;
      if (candidates.length !== 1)
        return {
          accepted: false,
          message: candidates.length
            ? "Elige el destinatario. Aún no se ha enviado."
            : "Sin coincidencias. No se ha creado ni enviado nada.",
          choices: candidates.map((c) => ({ id: c.root.id, workspace: c.root.workspace })),
        };
      const dest = candidates[0];
      if (
        !expected ||
        expected.id !== dest.root.id ||
        expected.workspace !== dest.root.workspace ||
        order.candidates.length !== 1 ||
        order.candidates[0].root.id !== dest.root.id ||
        order.candidates[0].root.workspace !== dest.root.workspace
      )
        return { accepted: false, message: "Han cambiado los trabajos. Revisa el destino antes de enviar." };
      const result = await deliver(paseo, db, dest.root, body, key);
      invalidate();
      return result.accepted ? save(dest.project + " · " + result.message) : result;
    }
    if (/^(?:dile|pídele|envíale)\b/i.test(text))
      return {
        accepted: false,
        message: "No se ha enviado nada. Usa «Dile al de [trabajo] que [mensaje]» o abre la tarjeta.",
      };
    const state = await config.read();
    if (
      state.status !== "ready" ||
      !state.values.enabled ||
      /^(estado|pendientes|resumen|ayuda)$/i.test(text)
    ) {
      const focus = cards.filter(
        (c) => c.stage === "Atención" || c.stage === "Por verificar" || c.stage === "Detenidos",
      );
      return save(
        [
          cards.length + " trabajos · " + focus.length + " por revisar",
          ...focus.slice(0, 10).map((c) => c.project + " · " + c.root.title + " — " + c.reason),
          "Para enviar escribe «Dile al de [proyecto o título] que [mensaje]».",
          state.status === "ready" && state.values.enabled
            ? ""
            : "IA desactivada. Actívala en Ajustes → Plugins → Supervisor para consultas abiertas.",
        ].join("\n"),
      );
    }
    if (busy) return { accepted: false, message: "Hay una consulta en curso. Tu borrador se conserva." };
    if (!db.reserve(key, "assistant"))
      return { accepted: false, message: "Esta consulta ya está registrada." };
    busy = true;
    db.write("user", excerpt(text, 1500) || "Consulta privada");
    void consult(paseo, db, config, state.revision, text, cards)
      .catch(() => "No se pudo consultar al proveedor. Revisa los ajustes del host.")
      .then((reply) => {
        if (live) db.write("assistant", reply);
      })
      .finally(() => {
        busy = false;
      });
    return { accepted: true, message: "Consultando al orquestador…" };
  });
  return () => {
    live = false;
    storage?.close();
  };
}
