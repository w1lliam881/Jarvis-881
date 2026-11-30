import { describe, expect, it } from 'vitest';
import { platformStats, sellingStreaks, wardrobe, weekdayStats, weekPulse, yearHeat } from '../../src/domain/insights';
import { ds, mkDrop, mkItem } from './helpers';

const d = ds(
  [mkDrop({ id: 'd1', date: '2026-11-01' }), mkDrop({ id: 'd2', date: '2026-11-25', status: 'beställd' })],
  [
    mkItem({ id: 'a', saleDate: '2026-11-23', salePrice: 50000, platform: 'Vinted' }), // måndag förra veckan
    mkItem({ id: 'b', saleDate: '2026-11-30', salePrice: 30000, platform: 'Vinted' }), // måndag denna vecka
    mkItem({ id: 'c', saleDate: '2026-11-11', salePrice: 70000, platform: 'Plick' }),
    mkItem({ id: 'e', saleDate: '2025-12-01', salePrice: 10000, platform: 'Plick' }),
    mkItem({ id: 'f' }),
    mkItem({ id: 'g', dropId: 'd2' }),
  ],
);

describe('Säljåret', () => {
  it('en ruta per dag, bara årets försäljning', () => {
    const h = yearHeat(d, 2026);
    expect(h).toHaveLength(365);
    expect(h.find((c) => c.date === '2026-11-30')).toEqual({ date: '2026-11-30', count: 1, revenue: 30000 });
    expect(h.reduce((s, c) => s + c.count, 0)).toBe(3);
  });
  it('veckodagar med måndag först', () => {
    const w = weekdayStats(d, 2026);
    expect(w[0]).toMatchObject({ day: 'Måndag', count: 2, revenue: 80000 });
    expect(w[2]).toMatchObject({ day: 'Onsdag', count: 1 });
  });
  it('plattformar: intäkt, vinst och dagar till försäljning', () => {
    const p = platformStats(d, 2026);
    expect(p.map((x) => x.platform)).toEqual(['Vinted', 'Plick']);
    expect(p[0]).toMatchObject({ count: 2, revenue: 80000, avgDays: 26 }); // 22 och 29 dagar
    expect(p[1]).toMatchObject({ count: 1, avgDays: 10 });
  });
  it('rader av dagar med försäljning', () => {
    const cells = [
      { date: '2026-11-27', count: 1, revenue: 1 },
      { date: '2026-11-28', count: 1, revenue: 1 },
      { date: '2026-11-29', count: 1, revenue: 1 },
      { date: '2026-11-30', count: 0, revenue: 0 },
    ];
    expect(sellingStreaks(cells, '2026-11-30')).toEqual({ best: 3, current: 3 });
    expect(sellingStreaks(cells, '2026-11-28')).toEqual({ best: 2, current: 2 });
  });
});

describe('Veckans puls och Garderoben', () => {
  it('måndag till idag mot samma dagar förra veckan', () => {
    const p = weekPulse(d, '2026-11-30');
    expect(p.days).toBe(1);
    expect(p.now).toMatchObject({ count: 1, revenue: 30000 });
    expect(p.before).toMatchObject({ count: 1, revenue: 50000 });
  });
  it('bara osålda plagg som kommit hem, äldst först', () => {
    const w = wardrobe(d, '2026-11-30');
    expect(w.map((x) => x.item.id)).toEqual(['f']);
    expect(w[0].age).toBe(29);
  });
});
