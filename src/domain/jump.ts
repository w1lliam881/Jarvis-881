// Sök i "Hoppa till" (sökrutan): plagg efter namn, produkt-ID, märke, modell och storlek, och sidor efter namn.
// Alla ord måste finnas. Produkt-ID som stämmer exakt kommer först.

export interface Searchable {
  id: string;
  name: string;
  productId?: string;
  brand?: string;
  model?: string;
  size?: string;
  saleDate?: string | null;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9åäöéü ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Ord i sökningen. "ts gar 224" och "TS-Gar-2026-224" ger samma ord. */
export function tokens(q: string): string[] {
  return norm(q).split(' ').filter(Boolean);
}

/** Poäng för en text mot sökorden, 0 = ingen träff. */
export function matchScore(text: string, q: string): number {
  const ts = tokens(q);
  if (!ts.length) return 0;
  const t = ` ${norm(text)} `;
  let score = 0;
  for (const k of ts) {
    if (t.includes(` ${k} `)) score += 3;
    else if (t.includes(` ${k}`)) score += 2;
    else if (t.includes(k)) score += 1;
    else return 0;
  }
  return score;
}

/** Plagg som passar sökningen, bäst först. Osålda före sålda vid lika poäng. */
export function searchItems<T extends Searchable>(items: T[], q: string, limit = 8): T[] {
  const nq = norm(q).replace(/ /g, '');
  const scored: { it: T; s: number }[] = [];
  for (const it of items) {
    const pid = norm(it.productId ?? '').replace(/ /g, '');
    let s = matchScore([it.name, it.productId, it.brand, it.model, it.size].filter(Boolean).join(' '), q);
    if (pid && nq && pid === nq) s += 100;
    else if (pid && nq.length >= 3 && pid.endsWith(nq)) s += 20;
    if (s > 0) scored.push({ it, s: s + (it.saleDate ? 0 : 0.5) });
  }
  return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.it);
}
