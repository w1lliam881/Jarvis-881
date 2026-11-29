import { describe, expect, it } from 'vitest';
import { effectiveRate, matchPaid } from '../../src/domain/reconcile';

describe('stäm av drop mot banken', () => {
  it('fördelar skillnaden efter inköpspris och summan blir exakt det som drogs', () => {
    const items = [
      { id: 'a', cost: 17240 },
      { id: 'b', cost: 12740 },
      { id: 'c', cost: 27400 },
      { id: 'd', cost: 0 },
    ];
    const ch = matchPaid(items, 65000)!;
    const after = items.map((i) => ch.find((c) => c.itemId === i.id)?.to ?? i.cost);
    expect(after.reduce((s, x) => s + x, 0)).toBe(65000);
    expect(after[3]).toBe(0); // plagg utan pris får ingen del
    expect(after[2] / after[0]).toBeCloseTo(27400 / 17240, 2); // samma proportioner som förut
  });
  it('Williams december-drop: 3 389 kr i appen, 3 858 kr dragna', () => {
    const items = Array.from({ length: 16 }, (_, k) => ({ id: String(k), cost: k === 0 ? 3389_00 - 15 * 20000 : 20000 }));
    const ch = matchPaid(items, 3858_00)!;
    const sum = items.reduce((s, i) => s + (ch.find((c) => c.itemId === i.id)?.to ?? i.cost), 0);
    expect(sum).toBe(3858_00);
    // Ett plagg på 200 kr får ca 13,8 % mer: 227,68 kr
    expect(ch.find((c) => c.itemId === '1')!.to).toBeGreaterThanOrEqual(22767);
    expect(ch.find((c) => c.itemId === '1')!.to).toBeLessThanOrEqual(22769);
  });
  it('alla utan pris delas lika, tomt belopp ger null', () => {
    expect(matchPaid([{ id: 'a', cost: 0 }, { id: 'b', cost: 0 }], 1001)!.map((c) => c.to).sort()).toEqual([500, 501]);
    expect(matchPaid([{ id: 'a', cost: 100 }], 0)).toBeNull();
    expect(matchPaid([], 100)).toBeNull();
  });
  it('verklig kurs inklusive avgifter', () => {
    expect(effectiveRate(52000, 3858_00)).toBe(13.48);
    expect(effectiveRate(0, 100)).toBeNull();
  });
});
