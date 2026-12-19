import type { PaseoApi, PaseoAgent, PaseoWorkspace } from "@getpaseo/client";
import type { Card, Point, Target } from "../shared/api.ts";
import { classify, excerpt, group, member, owner } from "./state.ts";
import type { Store } from "./store.ts";

async function pages<T>(
  read: (
    cursor?: string,
  ) => Promise<{ entries: T[]; pageInfo: { hasMore: boolean; nextCursor?: string | null } }>,
) {
  const rows: T[] = [];
  let cursor: string | undefined;
  do {
    const { entries, pageInfo } = await read(cursor);
    rows.push(...entries);
    if (!pageInfo.hasMore) break;
    if (!pageInfo.nextCursor || cursor === pageInfo.nextCursor) throw new Error("Listado incompleto");
    cursor = pageInfo.nextCursor;
  } while (cursor);
  return rows;
}

export async function inventory(p: PaseoApi, serverId: string) {
  const [agents, spaces] = await Promise.all([
    pages((cursor) =>
      p.agents.list({
        filter: { includeArchived: false, excludeSubagents: false },
        page: { limit: 100, cursor },
      }),
    ),
    pages<PaseoWorkspace>((cursor) => p.workspaces.list({ page: { limit: 100, cursor } })),
  ]);
  return group(
    agents.map((e) => e.agent),
    spaces,
    serverId,
  );
}

export async function snapshot(p: PaseoApi, db: Store, a: PaseoAgent) {
  const old = db.progress(a.id);
  const outcome = db.outcome(a.id);
  const version = a.updatedAt + ":" + (a.activeTurn?.turnId || a.status);
  const age = Date.now() - (old?.at ?? 0);
  if (old && old.version === version && (a.status !== "running" || age < 60000))
    return { history: old.history, outcome, stale: false };
  try {
    const timeline = await p.agents.ref(a.id).timeline.refetch({ direction: "tail", limit: 32 });
    if (timeline.error || timeline.agentId !== a.id) throw new Error("Historial incompleto");
    const points: Point[] = [];
    let stale = false;
    for (const e of [...timeline.entries].reverse()) {
      if (e.item.type === "user_message" && !points.length) stale = true;
      if (e.item.type !== "assistant_message") continue;
      const text = excerpt(e.item.text);
      if (!text && !points.length) stale = true;
      if (text) points.push({ at: e.timestamp, text });
      if (points.length === 3) break;
    }
    const history = [...points, ...(old?.history ?? [])]
      .filter((point, i, all) => all.findIndex((q) => q.at === point.at) === i)
      .slice(0, 3);
    if (!points.length && history.length) stale = true;
    if (!stale) db.save(a.id, version, history);
    return { history, outcome, stale };
  } catch {
    return { history: old?.history ?? [], outcome, stale: true };
  }
}

export async function loadCards(p: PaseoApi, db: Store) {
  const groups = await inventory(p, db.serverId);
  const cards: Card[] = [];
  // Bound concurrent tail reads on a cold start.
  async function worker() {
    while (groups.length) {
      const { agent, space, children } = groups.pop()!;
      const facts = await snapshot(p, db, agent);
      const root = member(agent),
        members = children.map(member);
      const updated = [agent, ...children]
        .map((a) => a.updatedAt)
        .sort()
        .at(-1)!;
      cards.push({
        root,
        children: members,
        project: space.projectCustomName || space.projectDisplayName,
        projectId: space.projectId,
        space: space.title || space.name || space.id,
        branch: space.branch || "",
        created: agent.createdAt,
        updated,
        history: facts.history,
        stale: facts.stale,
        ...classify(root, members, facts),
      });
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return cards.sort((a, b) => b.updated.localeCompare(a.updated));
}

export async function current(p: PaseoApi, t: Target) {
  const handle = p.agents.ref(t.id);
  const a = (await handle.refresh())?.agent;
  if (
    !a ||
    a.id !== t.id ||
    a.workspaceId !== t.workspace ||
    a.archivedAt ||
    a.internal ||
    a.background ||
    a.metadata?.[owner]
  )
    return null;
  return { a, handle };
}

export async function deliver(p: PaseoApi, db: Store, t: Target, text: string, key: string) {
  const live = await current(p, t);
  if (!live || live.a.providerUnavailable || live.a.status === "closed")
    return { accepted: false, message: "El destinatario ya no está disponible. Actualiza el tablero." };
  const { a, handle } = live;
  if (a.pendingPermissions.length)
    return { accepted: false, message: "Resuelve primero la solicitud original en Paseo." };
  if (!db.reserve(key, a.id))
    return { accepted: false, message: "Instrucción ya registrada. Comprueba el chat antes de repetirla." };
  const behavior = a.capabilities.supportsActiveTurnSteering ? "steer" : "queue";
  try {
    await handle.send(text, { messageId: key, activeTurnBehavior: behavior });
  } catch {
    return { accepted: false, message: "Entrega incierta. Comprueba el chat original. No se reintentará." };
  }
  const queued = await handle.queue
    .list({ timeout: 1500 })
    .then((q) => q.items.some((x) => x.id === key))
    .catch(() => false);
  const label = queued ? "En cola" : "Aceptado por Paseo · lectura sin confirmar";
  db.confirm(key, label);
  return { accepted: true, message: (a.title || a.provider) + " · " + label };
}
