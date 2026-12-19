import type { PaseoAgent, PaseoWorkspace } from "@getpaseo/client";
import type { Card, Member, Point } from "../shared/api.ts";

export const owner = "pair-supervisor.role";
export const parent = "paseo.parent-agent-id";

// Only short prose can leave the timeline. Discard suspicious lines before truncation.
export function excerpt(raw: string, limit = 420) {
  if (raw.includes("~~~") || raw.includes(String.fromCharCode(96).repeat(3))) return "";
  const sensitive =
    /(?:password|contrase[ñn]a|authorization|cookie|secret|token|api[-_ ]?key|private key|bearer|ssh-|https?:\/\/|\/Users\/|\/home\/|[\w.+-]+@[\w.-]+|[\w+/=-]{28,}|[A-Z_]{3,}\s*=)/i;
  return raw
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter((x) => x && !sensitive.test(x))
    .join(" ")
    .replace(/\s+/g, " ")
    .slice(0, limit);
}

export function member(a: PaseoAgent): Member {
  return {
    id: a.id,
    workspace: a.workspaceId ?? "",
    title: a.title || a.provider,
    provider: a.provider,
    status: a.status,
    running:
      !!a.activeTurn ||
      a.status === "running" ||
      a.status === "initializing" ||
      !!a.nextTurnPending ||
      !!a.backgroundWork?.runningCount,
    requests: a.pendingPermissions.map((p) => ({
      id: p.id,
      title: excerpt(p.title || p.name, 120) || "Solicitud de Paseo",
    })),
  };
}

export function group(agents: PaseoAgent[], spaces: PaseoWorkspace[]) {
  const active = new Map(
    spaces.filter((w) => !w.archivingAt && !w.internal && !w.background).map((w) => [w.id, w]),
  );
  const visible = agents.filter((a) => !a.archivedAt && !a.internal && !a.background && !a.metadata?.[owner]);
  const byId = new Map(visible.map((a) => [a.id, a]));
  const children = new Map<string, PaseoAgent[]>();
  const roots: PaseoAgent[] = [];
  for (const agent of visible) {
    let root = agent;
    const visited = new Set([agent.id]);
    while (root.labels?.[parent]) {
      const next = byId.get(root.labels[parent]);
      if (!next || visited.has(next.id)) break;
      visited.add(next.id);
      root = next;
    }
    if (root !== agent) {
      const list = children.get(root.id) ?? [];
      list.push(agent);
      children.set(root.id, list);
    } else {
      if (active.has(agent.workspaceId ?? "")) roots.push(agent);
    }
  }
  return roots.map((agent) => ({
    agent,
    space: active.get(agent.workspaceId!)!,
    children: children.get(agent.id) ?? [],
  }));
}

export type Snapshot = { history: Point[]; outcome: string; stale: boolean };
export function classify(root: Member, children: Member[], facts: Snapshot): Pick<Card, "stage" | "reason"> {
  const all = [root, ...children];
  const pending = all.flatMap((a) => a.requests);
  if (pending.length) return { stage: "Atención", reason: pending[0].title };
  const working = all.filter((a) => a.running).length;
  const text = facts.stale ? "" : (facts.history[0]?.text ?? "");
  if (
    !root.running &&
    /(?:necesito (?:que (?:decidas|elijas|confirmes)|tu (?:decisión|aprobación))|¿(?:prefieres|quieres que|autorizas)|awaiting your (?:approval|decision))/i.test(
      text,
    )
  )
    return { stage: "Atención", reason: "Posible decisión en el último mensaje" };
  if (working)
    return { stage: "En curso", reason: working === 1 ? "1 agente activo" : working + " agentes activos" };
  if (root.status === "error" || ["failed", "canceled"].includes(facts.outcome))
    return { stage: "Detenidos", reason: "Turno interrumpido o fallido" };
  if (
    all.some((a) => a.status === "error") ||
    /pendiente|falta (?:probar|validar|verificar)|sin (?:probar|verificar)|unverified|no (?:he|se ha) (?:podido )?(?:probado|probar|verifica)|failed|no verificado/i.test(
      text,
    )
  )
    return { stage: "Por verificar", reason: "Queda una comprobación o un error por revisar" };
  if (root.status === "closed" && facts.outcome !== "completed")
    return { stage: "Detenidos", reason: "Sesión cerrada sin resultado confirmado" };
  if (
    facts.outcome === "completed" &&
    !children.length &&
    /^(?:complete|verificado|completado)\b/i.test(text) &&
    /(?:pruebas (?:superadas|pasadas)|tests passed|checks passed)/i.test(text)
  )
    return { stage: "Listos", reason: "El agente declara el trabajo verificado" };
  return {
    stage: "En espera",
    reason: facts.stale ? "Información incompleta" : "Sin turno activo · revisa el resultado",
  };
}

export function route<T extends Pick<Card, "root" | "project" | "space" | "branch">>(
  text: string,
  cards: T[],
) {
  const order = text.match(
    /^(?:dile|pídele|envíale)\s+(?:al? |a la )?(?:de |del )?(.+?)\s+que\s+([\s\S]+)$/i,
  );
  if (!order) return null;
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const key = normalize(order[1]);
  const candidates = cards.filter(
    (c) =>
      key &&
      [c.project, c.space, c.root.title, c.branch].some((value) =>
        (" " + normalize(value) + " ").includes(" " + key + " "),
      ),
  );
  return { body: order[2].trim(), candidates };
}
