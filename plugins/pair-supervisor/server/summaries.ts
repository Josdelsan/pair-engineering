import { createHash } from "node:crypto";
import { z } from "zod";
import type { PaseoApi } from "@getpaseo/client";
import type { Card } from "../shared/api.ts";
import type { Store } from "./store.ts";
import { consult, type Config } from "./assistant.ts";
import { excerpt } from "./state.ts";

const prompt =
  'Devuelve exclusivamente un array JSON de objetos {"n":0,"texto":"…"} con un elemento por trabajo, numerado como en los datos. En dos frases breves explica el último avance y qué falta. Sin repetir el título, sin suponer éxito, fechas ni permisos.';
const replies = z
  .array(z.object({ n: z.number().int().nonnegative(), texto: z.string().trim().min(1).max(340) }))
  .max(12);

export function version(card: Card, revision: string) {
  return createHash("sha256")
    .update(JSON.stringify([revision, card.projectId, card.stage, card.reason, card.history]))
    .digest("hex");
}

export async function summarizeProject(
  api: PaseoApi,
  db: Store,
  config: Config,
  revision: string,
  batch: Card[],
  live: () => boolean,
) {
  const answer = await consult(api, db, config, revision, prompt, batch, batch[0].projectId);
  if (!live()) return;
  const results = replies.parse(JSON.parse(answer));
  if (results.length !== batch.length || results.some((r, i) => r.n !== i || excerpt(r.texto) !== r.texto))
    throw new Error("Unusable summary");
  // The model supplies prose only, never authoritative states or destinations.
  results.forEach(({ n, texto }) => db.saveSummary(batch[n].root.id, version(batch[n], revision), texto));
}

export function createSummarizer(live: () => boolean) {
  const next = new Map<string, number>();

  let running = false;
  return (api: PaseoApi, db: Store, config: Config, revision: string, cards: Card[]) => {
    const now = Date.now();
    const enriched = cards.map((card) => ({
      ...card,
      summary: card.stale ? undefined : db.summary(card.root.id, version(card, revision)),
    }));
    const missing = enriched.filter((c) => c.summary === undefined && !c.stale && c.history.length);
    const project = missing.find((c) => (next.get(c.projectId) ?? 0) <= now)?.projectId;
    if (!running && project) {
      running = true;
      next.set(project, now + 180000);
      const batch = missing.filter((c) => c.projectId === project).slice(0, 12);
      // Reserve before dispatch. An empty value suppresses automatic retries, including after reload.
      for (const card of batch) db.saveSummary(card.root.id, version(card, revision), "");
      void summarizeProject(api, db, config, revision, batch, live)
        .catch(() => {
          /* The durable reservation signals a failed/incomplete attempt on the next read. */
        })
        .finally(() => {
          running = false;
        });
    }
    return { cards: enriched, summaryWarning: !running && enriched.some((c) => c.summary === "") };
  };
}
