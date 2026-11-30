// Nya vyer: Säljåret (dag för dag, veckodagar, plattformar), Veckans puls och Garderoben (osålt lager med bilder).
// Bara läsning av befintliga uppgifter. Pengar i ören.
import { addDays, daysBetween, weekStart } from './dates';
import { allLanded, isSold, type LandedItem } from './metrics';
import type { Dataset, ISODate, Ore } from './types';

export interface DayCell {
  date: ISODate;
  count: number;
  revenue: Ore;
}

const sold = (ds: Dataset) => allLanded(ds).filter((l) => isSold(l.item) && !!l.item.saleDate);

/** Varje dag ett år, med antal sålda och intäkt. */
export function yearHeat(ds: Dataset, year: number): DayCell[] {
  const map = new Map<string, DayCell>();
  for (let d = `${year}-01-01`; d.startsWith(String(year)); d = addDays(d, 1)) map.set(d, { date: d, count: 0, revenue: 0 });
  for (const l of sold(ds)) {
    const c = map.get(l.item.saleDate!);
    if (c) {
      c.count++;
      c.revenue += l.item.salePrice;
    }
  }
  return [...map.values()];
}

export const WEEKDAYS = ['Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag', 'Söndag'];

/** Försäljning per veckodag (måndag först) under ett år. */
export function weekdayStats(ds: Dataset, year: number): { day: string; count: number; revenue: Ore }[] {
  const out = WEEKDAYS.map((day) => ({ day, count: 0, revenue: 0 }));
  for (const c of yearHeat(ds, year)) {
    const wd = (new Date(`${c.date}T12:00:00`).getDay() + 6) % 7;
    out[wd].count += c.count;
    out[wd].revenue += c.revenue;
  }
  return out;
}

export interface PlatformStat {
  platform: string;
  count: number;
  revenue: Ore;
  profit: Ore;
  /** Snitt antal dagar från dropens datum till försäljning, null om okänt. */
  avgDays: number | null;
}

/** Per plattform under ett år: antal, intäkt, vinst och hur snabbt det säljer. Störst intäkt först. */
export function platformStats(ds: Dataset, year: number): PlatformStat[] {
  const m = new Map<string, PlatformStat & { days: number[] }>();
  for (const l of sold(ds)) {
    if (!l.item.saleDate!.startsWith(String(year))) continue;
    const p = l.item.platform ?? 'Okänd';
    const s = m.get(p) ?? { platform: p, count: 0, revenue: 0, profit: 0, avgDays: null, days: [] };
    s.count++;
    s.revenue += l.item.salePrice;
    s.profit += l.profit ?? 0;
    const d = daysToSell(l);
    if (d !== null) s.days.push(d);
    m.set(p, s);
  }
  return [...m.values()]
    .map(({ days, ...s }) => ({ ...s, avgDays: days.length ? Math.round(days.reduce((a, b) => a + b, 0) / days.length) : null }))
    .sort((a, b) => b.revenue - a.revenue);
}

/** Dagar från dropens datum till försäljningen. */
export function daysToSell(l: LandedItem): number | null {
  if (!l.item.saleDate || !l.drop?.date) return null;
  const d = daysBetween(l.drop.date, l.item.saleDate);
  return d >= 0 ? d : null;
}

export interface Pulse {
  count: number;
  revenue: Ore;
  profit: Ore;
}

/** Den här veckan (måndag till idag) mot samma dagar förra veckan. */
export function weekPulse(ds: Dataset, today: ISODate): { now: Pulse; before: Pulse; days: number } {
  const start = weekStart(today);
  const days = daysBetween(start, today) + 1;
  const prevStart = addDays(start, -7);
  const prevEnd = addDays(prevStart, days - 1);
  const now: Pulse = { count: 0, revenue: 0, profit: 0 };
  const before: Pulse = { count: 0, revenue: 0, profit: 0 };
  for (const l of sold(ds)) {
    const d = l.item.saleDate!;
    const t = d >= start && d <= today ? now : d >= prevStart && d <= prevEnd ? before : null;
    if (!t) continue;
    t.count++;
    t.revenue += l.item.salePrice;
    t.profit += l.profit ?? 0;
  }
  return { now, before, days };
}

/** Osålda plagg med antal dagar i lager, äldst först. */
export function wardrobe(ds: Dataset, today: ISODate): (LandedItem & { age: number })[] {
  return allLanded(ds)
    .filter((l) => !isSold(l.item) && l.drop.status === 'hemma')
    .map((l) => ({ ...l, age: Math.max(0, daysBetween(l.drop.date, today)) }))
    .sort((a, b) => b.age - a.age);
}

/** Längsta raden dagar i följd med minst en försäljning, och nuvarande rad fram till idag. */
export function sellingStreaks(cells: DayCell[], today: ISODate): { best: number; current: number } {
  let best = 0;
  let run = 0;
  let current = 0;
  for (const c of cells) {
    if (c.date > today) break;
    run = c.count ? run + 1 : 0;
    best = Math.max(best, run);
    current = run;
  }
  // Idag utan försäljning bryter inte raden än
  const t = cells.find((c) => c.date === today);
  if (t && !t.count) {
    const y = cells.find((c) => c.date === addDays(today, -1));
    if (y?.count) {
      let r = 0;
      for (let d = addDays(today, -1); ; d = addDays(d, -1)) {
        const c = cells.find((x) => x.date === d);
        if (!c?.count) break;
        r++;
      }
      current = r;
    }
  }
  return { best, current };
}

/** Hur "urblekta" jeansen på Idag är: 0 till 1, sålt mot målet (eller mot förra månaden om inget mål finns). */
export function fadeLevel(sold: Ore, target: Ore): number {
  if (target <= 0) return sold > 0 ? 1 : 0;
  return Math.max(0, Math.min(1, sold / target));
}

/** Avkastning i procent på hemkostnaden, avrundad. null om hemkostnaden är 0. */
export function roiPct(price: Ore, landed: Ore): number | null {
  return landed > 0 ? Math.round(((price - landed) / landed) * 100) : null;
}
