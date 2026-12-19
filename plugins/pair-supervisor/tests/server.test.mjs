import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import contribute from "../index.server.ts";
import { openStore } from "../server/store.ts";
import { deliver, loadCards } from "../server/board.ts";
import { group, parent, owner, classify, member, excerpt } from "../server/state.ts";
import { route } from "../shared/route.ts";
import { board, settings, instruction, checkRequest } from "../shared/api.ts";
import { consult } from "../server/assistant.ts";

function fixture(t) {
  const home = mkdtempSync(join(tmpdir(), "supervisor-test-"));
  const db = openStore("test", home);
  t.after(() => {
    db.close();
    rmSync(home, { recursive: true, force: true });
  });
  const space = {
    id: "w",
    projectId: "p",
    projectDisplayName: "iremotech-hackbox",
    title: "Vídeo",
    branch: "fix/stream",
  };
  const a = {
    id: "a",
    workspaceId: "w",
    title: "Reconexión",
    provider: "test",
    updatedAt: "2026-01-02",
    createdAt: "2026-01-01",
    pendingPermissions: [],
    capabilities: { supportsActiveTurnSteering: true },
    status: "idle",
    labels: {},
  };
  const agents = [a],
    sent = [];
  const handle = {
    refresh: async () => ({ agent: a }),
    send: async (...args) => {
      sent.push(args);
    },
    queue: { list: async () => ({ items: [] }) },
    timeline: {
      refetch: async () => ({
        agentId: "a",
        entries: [
          { timestamp: "2026-01-01", item: { type: "reasoning", text: "hidden" } },
          {
            timestamp: "2026-01-02",
            item: { type: "assistant_message", text: "Pendiente probar en iPhone." },
          },
        ],
      }),
    },
  };
  const page = (entries) => ({ entries, pageInfo: { hasMore: false } });
  const p = {
    agents: { list: async () => page(agents.map((agent) => ({ agent }))), ref: () => handle },
    hosts: { list: async () => ({ self: { serverId: "test" } }) },
    workspaces: { list: async () => page([space]) },
  };
  return { a, space, handle, agents, p, db, sent, home, target: { id: "a", workspace: "w" } };
}

test("two chats per workspace, nested child permissions outrank activity", async (t) => {
  const { a, agents, p, db, space } = fixture(t);
  agents.unshift({
    ...a,
    id: "grand",
    labels: { [parent]: "child" },
    pendingPermissions: [{ id: "perm", title: "Permitir prueba" }],
  });
  agents.push(
    { ...a, id: "b" },
    { ...a, id: "child", status: "running", labels: { [parent]: "a" } },
    { ...a, id: "hidden", metadata: { [owner]: "assistant" } },
    { ...a, id: "gone", archivedAt: "today" },
  );
  const cards = await loadCards(p, db);
  assert.equal(cards.length, 2);
  const c = cards.find((x) => x.root.id === "a");
  assert.equal(c.children.length, 2);
  assert.equal(c.stage, "Atención");
  assert.equal(c.reason, "Permitir prueba");
  assert.equal(c.history.length, 1);
  assert.equal(group(agents, [{ ...space, archivingAt: "now" }]).length, 0);
  assert.equal(route("Dile al de Hackbox que pruebe ahora", cards).candidates.length, 2);
  assert.equal(route("Dile al de Hack que pruebe ahora", cards).candidates.length, 0);
});

test("idle, interrupted and stale work never imply verification", async (t) => {
  const { a, p, db, handle } = fixture(t);
  const [c] = await loadCards(p, db);
  assert.equal(c.stage, "Por verificar");
  const history = [{ text: "Completado. Pruebas superadas." }];
  const facts = { history, stale: false, outcome: "completed" };
  assert.equal(classify(member(a), [], facts).stage, "Listos");
  assert.equal(classify(member(a), [member(a)], facts).stage, "En espera");
  assert.equal(classify(member(a), [], { ...facts, stale: true }).stage, "En espera");
  a.updatedAt = "later";
  handle.timeline.refetch = async () => {
    throw Error("offline");
  };
  db.turn(a.id, "1", "canceled");
  const [after] = await loadCards(p, db);
  assert.equal(after.stage, "Detenidos");
  assert.equal(after.stale, true);
  assert.deepEqual(after.history, c.history);
});

test("pin destination, preserve queue and never silently retry an uncertain delivery", async (t) => {
  const { a, p, db, sent, handle, target, home } = fixture(t);
  const send = (key) => deliver(p, db, target, "prueba", key);
  a.workspaceId = "moved";
  assert.equal((await send("m")).accepted, false);
  a.workspaceId = "w";
  a.pendingPermissions = [{ id: "perm" }];
  assert.equal((await send("m")).accepted, false);
  assert.equal(sent.length, 0);
  a.pendingPermissions = [];
  a.capabilities.supportsActiveTurnSteering = false;
  handle.queue.list = async () => ({ items: [{ id: "m" }] });
  const results = await Promise.all([send("m"), send("m")]);
  assert.equal(sent.length, 1);
  assert.equal(sent[0][1].activeTurnBehavior, "queue");
  assert.match(results[0].message, /En cola/);
  handle.send = async () => {
    throw Error("lost acknowledgement");
  };
  assert.match((await send("lost")).message, /incierta/);
  const reopened = openStore("test", home);
  assert.equal(reopened.reserve("lost", "a"), false);
  reopened.close();
});

test("native assistant requires opt-in, filters text and checks revocation", async (t) => {
  const { p, db, handle } = fixture(t);
  const cfg = { status: "ready", revision: "r", values: settings.schema.parse({}) };
  const config = { read: async () => cfg };
  let calls = 0;
  p.agents.create = async (input) => {
    calls++;
    assert.equal(input.background, true);
    assert.equal(input.config.toolPolicy.unmatched, "deny");
    return {
      ...handle,
      id: "assistant",
      refresh: async () => ({
        agent: { metadata: input.metadata, background: true, pendingPermissions: [] },
      }),
      run: async (prompt) => {
        assert.doesNotMatch(prompt, /synthetic-secret/);
        assert.match(prompt, /Sé breve/);
        return { status: "idle", lastMessage: "hecho" };
      },
    };
  };
  const ask = async () => consult(p, db, config, "r", "¿Qué falta?", await loadCards(p, db));
  await ask();
  assert.equal(calls, 0);
  cfg.values.enabled = true;
  cfg.values.rules = "Sé breve";
  assert.equal(excerpt("API_KEY=synthetic-secret"), "");
  handle.timeline.refetch = async () => ({
    agentId: "a",
    entries: [{ timestamp: "now", item: { type: "assistant_message", text: "token: synthetic-secret" } }],
  });
  db.turn("a", "t", "completed");
  assert.equal(await ask(), "hecho");
  assert.equal(calls, 1);
  cfg.revision = "changed";
  await ask();
  assert.equal(calls, 1);
});

test("real RPC contracts reject stale permissions and route exactly once", async (t) => {
  const { a, p, sent, home } = fixture(t);
  const old = process.env.PASEO_HOME;
  process.env.PASEO_HOME = home;
  const methods = {};
  const stop = contribute({
    registerSettings: () => ({ read: async () => ({ status: "ready", values: settings.schema.parse({}) }) }),
    addHook: () => {},
    handle: (rpc, fn) => {
      methods[rpc.name] = async (data) => rpc.output.parse(await fn(rpc.input.parse(data), { paseo: p }));
    },
  });
  try {
    assert.equal((await methods[board.name]({})).cards.length, 1);
    a.pendingPermissions = [{ id: "new", name: "prueba" }];
    assert.equal(await methods[checkRequest.name]({ id: "a", workspace: "w", request: "old" }), false);
    a.pendingPermissions = [];
    const cmd = {
      text: "Dile al de Hackbox que pruebe ahora",
      key: "test-message-001",
      host: "test",
      expected: { id: "a", workspace: "w" },
    };
    await assert.rejects(methods[instruction.name]({ ...cmd, host: "other" }));
    const replaced = await methods[instruction.name]({
      ...cmd,
      key: "stale-destination",
      expected: { id: "original", workspace: "w" },
    });
    assert.equal(replaced.accepted, false);
    assert.equal(sent.length, 0);
    assert.equal((await methods[instruction.name](cmd)).accepted, true);
    assert.deepEqual(sent, [["pruebe ahora", { messageId: cmd.key, activeTurnBehavior: "steer" }]]);
  } finally {
    stop();
    if (old === undefined) delete process.env.PASEO_HOME;
    else process.env.PASEO_HOME = old;
  }
});

test("pending background work prevents completion", (t) => {
  const { a } = fixture(t);
  for (const extra of [{ waitingOn: 1 }, { backgroundWork: { runningCount: 2, count: 2 } }]) {
    const result = classify(member({ ...a, ...extra }), [], {
      stale: false,
      outcome: "completed",
      history: [{ text: "Completado. Pruebas superadas." }],
    });
    assert.notEqual(result.stage, "Listos");
  }
});
test("failed root remains visible even with an active child", (t) => {
  const { a } = fixture(t);
  const result = classify(member({ ...a, status: "error" }), [member({ ...a, status: "running" })], {
    history: [],
    outcome: "failed",
    stale: false,
  });
  assert.equal(result.stage, "Detenidos");
});
test("a local ID collision cannot adopt another host's child", (t) => {
  const { a, space } = fixture(t);
  const remote = { ...a, id: "other", labels: { [parent]: a.id, "paseo.parent-server-id": "remote" } };
  const roots = group([a, remote], [space], "test");
  assert.equal(roots.length, 2);
  assert.equal(roots[0].children.length, 0);
});

test("summaries are scoped, invalidated on change, and never control status", async (t) => {
  const { p, db, handle } = fixture(t);
  const { summarizeProject, version } = await import("../server/summaries.ts");
  const cfg = {
    status: "ready",
    revision: "r",
    values: settings.schema.parse({ enabled: true, summaries: true }),
  };
  const config = { read: async () => cfg };
  const [card] = await loadCards(p, db);
  let emitted = 0;
  let answer = '[{"n":0,"texto":"Falta probar en el dispositivo.","stage":"Listos"}]';
  const native = {
    ...handle,
    id: "summary-session",
    refresh: async () => ({
      agent: { metadata: { [owner]: "assistant" }, background: true, pendingPermissions: [] },
    }),
    run: async () => {
      emitted++;
      return { status: "idle", lastMessage: answer };
    },
  };
  p.agents.create = async () => native;
  p.agents.ref = () => native;
  const run = (batch) => summarizeProject(p, db, config, "r", batch, () => true);
  await assert.rejects(run([card, { ...card, projectId: "other" }]));
  assert.equal(emitted, 0);
  await run([card]);
  assert.equal(emitted, 1);
  assert.equal(card.stage, "Por verificar");
  assert.equal(db.summary(card.root.id, version(card, "r")), "Falta probar en el dispositivo.");
  assert.equal(db.summary(card.root.id, version(card, "new")), undefined);
  const changed = { ...card, history: [{ text: "Cambió el resultado", at: "now" }] };
  answer = '[{"n":1,"texto":"Soy otro trabajo"}]';
  await assert.rejects(run([changed]));
  assert.equal(db.summary(card.root.id, version(changed, "r")), undefined);
  cfg.values.summaries = false;
  await assert.rejects(run([changed]));
  assert.equal(emitted, 2);
});

test("foreign child permission stays local", async (t) => {
  const { p, db, a, agents } = fixture(t);
  agents.push({
    ...a,
    id: "child",
    workspaceId: "another",
    labels: { [parent]: a.id },
    pendingPermissions: [{ id: "perm", title: "Proyecto privado XYZ" }],
  });
  const [card] = await loadCards(p, db);
  const { context } = await import("../server/assistant.ts");
  assert.equal(card.reason, "Proyecto privado XYZ");
  assert.doesNotMatch(JSON.stringify(context([card])), /Proyecto privado XYZ/);
});

test("malformed automatic summaries cannot keep spending quota after restart", async (t) => {
  const { p, db, handle } = fixture(t);
  const { createSummarizer } = await import("../server/summaries.ts");
  const config = {
    read: async () => ({
      status: "ready",
      revision: "r",
      values: settings.schema.parse({ enabled: true, summaries: true }),
    }),
  };
  const cards = await loadCards(p, db);
  let calls = 0;
  const native = {
    ...handle,
    id: "summary-session",
    refresh: async () => ({
      agent: { metadata: { [owner]: "assistant" }, background: true, pendingPermissions: [] },
    }),
    run: async () => {
      calls++;
      return { status: "idle", lastMessage: "invalid JSON" };
    },
  };
  p.agents.create = async () => native;
  p.agents.ref = () => native;
  const tick = () => createSummarizer(() => true)(p, db, config, "r", cards);
  tick();
  await new Promise(setImmediate);
  const result = tick();
  await new Promise(setImmediate);
  assert.equal(calls, 1);
  assert.equal(result.summaryWarning, true);
});
