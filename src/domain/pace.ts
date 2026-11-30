// Löpande summa per dag, till kurvan på Idag (jarvis-mod-2).
export function cumulative(values: number[]): number[] {
  let s = 0;
  return values.map((v) => (s += v));
}
