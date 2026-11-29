// Stäm av en drop mot banken: det som faktiskt drogs (valuta, Doorzos avgifter) fördelas på plaggen
// efter deras inköpspris, så att summan av plaggens inköp blir exakt det som betalades.
import { allocate } from './money';
import type { Ore } from './types';

export interface CostChange {
  itemId: string;
  from: Ore;
  to: Ore;
}

/**
 * Nya inköpspriser så att summan blir `paid` (ören). Skillnaden fördelas i proportion till nuvarande inköpspris
 * (öresavrundning med största-rest, så summan stämmer på öret). Saknar alla plagg pris delas det lika.
 * Returnerar null om inget belopp angetts eller droppen saknar plagg.
 */
export function matchPaid(items: { id: string; cost: Ore }[], paid: Ore): CostChange[] | null {
  if (!items.length || !(paid > 0)) return null;
  const to = allocate(paid, items.map((i) => i.cost));
  return items.map((i, k) => ({ itemId: i.id, from: i.cost, to: to[k] })).filter((c) => c.from !== c.to);
}

/** Verklig kurs inklusive avgifter: yen per krona. null om något saknas. */
export function effectiveRate(yenTotal: number, paid: Ore): number | null {
  if (!(yenTotal > 0) || !(paid > 0)) return null;
  return Math.round((yenTotal / (paid / 100)) * 100) / 100;
}
