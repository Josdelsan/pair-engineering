import type { Card } from "./api.ts";
export function route<T extends Pick<Card, "root" | "project" | "space" | "branch">>(
  text: string,
  cards: T[],
) {
  const order = text.match(
    /^(?:dile|pídele|envíale)\s+(?:a la |al? )?(?:de |del )?(.+?)\s+que\s+([\s\S]+)$/i,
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
