import { defineRpc, defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

export const settings = defineSettings({
  id: "supervisor",
  scope: "host",
  version: 1,
  schema: z.object({
    enabled: z.boolean().default(false),
    summaries: z.boolean().default(false),
    provider: z
      .string()
      .trim()
      .regex(/^[\w.-]+\/[\w.-]+$/)
      .max(120)
      .default("codex/gpt-6.3-astra"),
    rules: z.string().max(4000).default(""),
  }),
});
export type Preferences = z.output<typeof settings.schema>;

export const stages = ["Atención", "En curso", "Por verificar", "Detenidos", "En espera", "Listos"] as const;
const member = z.object({
  id: z.string(),
  workspace: z.string(),
  title: z.string(),
  provider: z.string(),
  status: z.string(),
  running: z.boolean(),
  requests: z.array(z.object({ id: z.string(), title: z.string() })),
});
export type Member = z.infer<typeof member>;
const point = z.object({ at: z.string(), text: z.string() });
export type Point = z.infer<typeof point>;
const card = z.object({
  root: member,
  children: z.array(member),
  project: z.string(),
  projectId: z.string(),
  space: z.string(),
  branch: z.string(),
  stage: z.enum(stages),
  reason: z.string(),
  created: z.string(),
  updated: z.string(),
  history: z.array(point),
  summary: z.string().optional(),
  stale: z.boolean(),
});
export type Card = z.infer<typeof card>;
const chat = z.object({ role: z.enum(["user", "assistant"]), text: z.string() });
export type Chat = z.infer<typeof chat>;
export const board = defineRpc({
  name: "supervisor.board",
  input: z.object({}),
  output: z.object({
    cards: z.array(card),
    host: z.string(),
    messages: z.array(chat),
    busy: z.boolean(),
    summaryWarning: z.boolean().optional(),
    enabled: z.boolean(),
    fetchedAt: z.number(),
  }),
});
const target = z.object({ id: z.string().min(1), workspace: z.string().min(1) });
export type Target = z.infer<typeof target>;
export const checkRequest = defineRpc({
  name: "supervisor.request",
  input: target.extend({ request: z.string() }),
  output: z.boolean(),
});
export const instruction = defineRpc({
  name: "supervisor.instruction",
  input: z.object({
    text: z.string().trim().min(1).max(8000),
    key: z.string().min(12).max(120),
    host: z.string().min(1),
    target: target.optional(),
    expected: target.optional(),
  }),
  output: z.object({ message: z.string(), accepted: z.boolean(), choices: z.array(target).optional() }),
});
