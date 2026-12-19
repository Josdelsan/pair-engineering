import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
import type { Chat, Point } from "../shared/api.ts";

export function openStore(serverId: string, home = process.env.PASEO_HOME || join(homedir(), ".paseo")) {
  const dir = join(home, "pair-supervisor", createHash("sha256").update(serverId).digest("hex"));
  const cwd = join(dir, "assistant");
  mkdirSync(cwd, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(dir, "state.sqlite"));
  db.exec(`
    CREATE TABLE IF NOT EXISTS summaries(agent TEXT PRIMARY KEY, version TEXT, body TEXT, at INTEGER);
    CREATE TABLE IF NOT EXISTS progress(agent TEXT PRIMARY KEY, version TEXT, at INTEGER, points TEXT);
    CREATE TABLE IF NOT EXISTS turns(agent TEXT PRIMARY KEY, turn TEXT, outcome TEXT);
    CREATE TABLE IF NOT EXISTS deliveries(id TEXT PRIMARY KEY, target TEXT, at INTEGER, result TEXT);
    CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY, role TEXT, text TEXT);
    CREATE TABLE IF NOT EXISTS sessions(revision TEXT PRIMARY KEY, agent TEXT);
  `);
  db.prepare("DELETE FROM progress WHERE at < ?").run(Date.now() - 30 * 86400000);
  db.prepare("DELETE FROM summaries WHERE at < ?").run(Date.now() - 30 * 86400000);
  return {
    summary(id: string, version: string) {
      return db.prepare("SELECT body FROM summaries WHERE agent=? AND version=?").get(id, version)?.body as
        | string
        | undefined;
    },
    saveSummary(id: string, version: string, body: string) {
      db.prepare("INSERT OR REPLACE INTO summaries VALUES(?,?,?,?)").run(id, version, body, Date.now());
    },
    cwd,
    serverId,
    close: () => db.close(),
    progress(id: string) {
      const row = db.prepare("SELECT * FROM progress WHERE agent=?").get(id);
      return (
        row && {
          version: String(row.version),
          at: Number(row.at),
          history: JSON.parse(String(row.points)) as Point[],
        }
      );
    },
    save(id: string, version: string, history: Point[]) {
      db.prepare("INSERT OR REPLACE INTO progress VALUES(?,?,?,?)").run(
        id,
        version,
        Date.now(),
        JSON.stringify(history),
      );
    },
    turn(id: string, turn: string | null, outcome: string) {
      db.prepare(
        "INSERT INTO turns VALUES(?,?,?) ON CONFLICT(agent) DO UPDATE SET turn=excluded.turn,outcome=excluded.outcome WHERE excluded.outcome='running' OR turns.turn IS excluded.turn OR turns.outcome!='running'",
      ).run(id, turn, outcome);
      db.prepare("UPDATE progress SET version='' WHERE agent=?").run(id);
    },
    outcome(id: string) {
      return String(db.prepare("SELECT outcome FROM turns WHERE agent=?").get(id)?.outcome ?? "");
    },
    reserve(key: string, target: string) {
      return !!db
        .prepare("INSERT OR IGNORE INTO deliveries VALUES(?,?,?,'unknown')")
        .run(key, target, Date.now()).changes;
    },
    confirm(key: string, result: string) {
      db.prepare("UPDATE deliveries SET result=? WHERE id=?").run(result, key);
    },
    session(revision: string) {
      return db.prepare("SELECT agent FROM sessions WHERE revision=?").get(revision)?.agent as
        | string
        | undefined;
    },
    bind(revision: string, id: string) {
      db.prepare("INSERT OR REPLACE INTO sessions VALUES(?,?)").run(revision, id);
    },
    write(role: Chat["role"], text: string) {
      db.prepare("INSERT INTO messages(role,text) VALUES(?,?)").run(role, text);
      db.exec("DELETE FROM messages WHERE id <= (SELECT MAX(id)-40 FROM messages)");
    },
    messages() {
      return db.prepare("SELECT role,text FROM messages ORDER BY id").all() as Chat[];
    },
  };
}
export type Store = ReturnType<typeof openStore>;
