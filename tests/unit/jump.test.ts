import { describe, expect, it } from 'vitest';
import { matchScore, searchItems, tokens } from '../../src/domain/jump';

const items = [
  { id: 'a', name: 'Nudie Jeans Grim Tim W31', productId: 'TS-Gar-2026-224', brand: 'Nudie Jeans', size: 'W31', saleDate: null },
  { id: 'b', name: "Levi's 511 W29 L32", productId: 'TS-Gar-2026-207', brand: "Levi's", size: 'W29 L32', saleDate: '2026-11-20' },
  { id: 'c', name: "Levi's 501 W32", productId: 'TS-Gar-2026-212', brand: "Levi's", size: 'W32', saleDate: null },
];

describe('sökrutan Hoppa till', () => {
  it('delar upp sökningen i ord', () => {
    expect(tokens('TS-Gar-2026-224')).toEqual(['ts', 'gar', '2026', '224']);
    expect(tokens('  Grim   Tim ')).toEqual(['grim', 'tim']);
  });
  it('alla ord måste finnas', () => {
    expect(matchScore('Nudie Jeans Grim Tim', 'grim tim')).toBeGreaterThan(0);
    expect(matchScore('Nudie Jeans Grim Tim', 'grim 501')).toBe(0);
    expect(matchScore('Kalkyl', '')).toBe(0);
  });
  it('hittar plagg på produkt-ID, slutet av ID, märke och storlek', () => {
    expect(searchItems(items, 'TS-Gar-2026-224')[0].id).toBe('a');
    expect(searchItems(items, '207')[0].id).toBe('b');
    expect(searchItems(items, 'levis w32').map((i) => i.id)).toEqual(['c']);
    expect(searchItems(items, "levi's").map((i) => i.id)).toEqual(['c', 'b']); // osålt först
    expect(searchItems(items, 'jacka')).toHaveLength(0);
  });
});

import { cumulative } from '../../src/domain/pace';
describe('kurvan på Idag', () => {
  it('löpande summa per dag', () => {
    expect(cumulative([0, 30000, 0, 12000])).toEqual([0, 30000, 30000, 42000]);
    expect(cumulative([])).toEqual([]);
  });
});
