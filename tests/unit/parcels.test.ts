import { describe, expect, it } from 'vitest';
import { dropCustoms, dropShipping, dropStats, landedForDrop, nextParcelName } from '../../src/domain/metrics';
import { desiredAll, isBalanced } from '../../src/domain/ledger';
import { validateMutations } from '../../src/data/backend';
import type { Parcel } from '../../src/domain/types';
import { ds, mkDrop, mkItem } from './helpers';

const pk = (p: Partial<Parcel> & { id: string }): Parcel => ({ name: p.id, shipping: 0, customs: 0, shippingDate: null, customsDate: null, ...p });

describe('paket i en drop', () => {
  const p1 = pk({ id: 'p1', name: 'Paket 1', shipping: 30000, customs: 9000, shippingDate: '2026-12-10', customsDate: '2026-12-12' });
  const p2 = pk({ id: 'p2', name: 'Paket 2', shipping: 10000, customs: 0 });
  const drop = mkDrop({ id: 'd1', name: 'December', shipping: 0, customs: 0, packages: [p1, p2] });
  const items = [
    mkItem({ id: 'a', cost: 10000, weightKg: 1, packageId: 'p1' }),
    mkItem({ id: 'b', cost: 20000, weightKg: 2, packageId: 'p1' }),
    mkItem({ id: 'c', cost: 50000, weightKg: 1, packageId: 'p2' }),
    mkItem({ id: 'd', cost: 5000, weightKg: 1 }),
  ];
  const L = landedForDrop(drop, items, 0);
  const by = (id: string) => L.find((l) => l.item.id === id)!;

  it('fördelar varje pakets frakt (vikt) och tull (inköp) bara på plaggen i paketet', () => {
    expect(by('a').shippingShare).toBe(10000);
    expect(by('b').shippingShare).toBe(20000);
    expect(by('a').customsShare).toBe(3000);
    expect(by('b').customsShare).toBe(6000);
    expect(by('c').shippingShare).toBe(10000);
    expect(by('c').customsShare).toBe(0);
    expect(by('d').shippingShare).toBe(0);
  });
  it('summan av andelarna är exakt dropens frakt och tull', () => {
    expect(L.reduce((s, l) => s + l.shippingShare, 0)).toBe(dropShipping(drop));
    expect(L.reduce((s, l) => s + l.customsShare, 0)).toBe(dropCustoms(drop));
    expect(dropShipping(drop)).toBe(40000);
    expect(dropStats(ds([drop], items), drop).cost).toBe(85000 + 40000 + 9000 + 4 * ds([], []).settings.packaging);
  });
  it('frakt utan paket går bara på plagg utan paket', () => {
    const d2 = { ...drop, shipping: 7000, customs: 1000 };
    const l = landedForDrop(d2, items, 0).find((x) => x.item.id === 'd')!;
    expect(l.shippingShare).toBe(7000);
    expect(l.customsShare).toBe(1000);
  });
  it('ett paket utan ikryssade plagg fördelas på hela dropen så inget försvinner', () => {
    const d3 = { ...drop, packages: [...drop.packages!, pk({ id: 'p3', shipping: 4000 })] };
    const l3 = landedForDrop(d3, items, 0);
    expect(l3.reduce((s, l) => s + l.shippingShare, 0)).toBe(44000);
  });
  it('okänt paket-id räknas som inget paket', () => {
    const l = landedForDrop(mkDrop({ id: 'd1', shipping: 500, packages: [pk({ id: 'p1' })] }), [mkItem({ id: 'x', packageId: 'borta' })], 0);
    expect(l[0].shippingShare).toBe(500);
  });
  it('utan paket blir det som förut', () => {
    const plain = mkDrop({ id: 'd1', shipping: 3000, customs: 900 });
    const it2 = [mkItem({ id: 'a', cost: 10000, weightKg: 1 }), mkItem({ id: 'b', cost: 20000, weightKg: 2 })];
    expect(landedForDrop(plain, it2, 0).map((l) => [l.shippingShare, l.customsShare])).toEqual([
      [1000, 300],
      [2000, 600],
    ]);
  });
  it('bokför frakt och tull per paket med paketets datum', () => {
    const v = desiredAll(ds([drop], items)).filter((x) => x.key?.includes(':pkg:'));
    expect(v.map((x) => [x.key, x.date, x.lines[0].debit])).toEqual([
      ['drop:d1:pkg:p1:shipping', '2026-12-10', 30000],
      ['drop:d1:pkg:p1:customs', '2026-12-12', 9000],
      ['drop:d1:pkg:p2:shipping', '2026-10-01', 10000],
    ]);
    expect(v[0].lines[0].account).toBe(5710);
    expect(v[1].lines[0].account).toBe(5720);
    for (const x of v) expect(isBalanced(x.lines)).toBe(true);
  });
  it('namnger nästa paket med första lediga nummer', () => {
    expect(nextParcelName([])).toBe('Paket 1');
    expect(nextParcelName([pk({ id: 'a', name: 'Paket 1' })])).toBe('Paket 2');
    expect(nextParcelName([pk({ id: 'a', name: 'Paket 2' })])).toBe('Paket 1');
  });
  it('stoppar ogiltiga belopp på paket', () => {
    const bad = { ...drop, packages: [pk({ id: 'p', shipping: 12.5 })] };
    expect(() => validateMutations([{ kind: 'put', collection: 'drops', record: bad as never, expectedVersion: null }])).toThrow(/paket/);
  });
});
