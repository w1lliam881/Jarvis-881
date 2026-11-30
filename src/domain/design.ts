// Utseenden: jarvis-mod-1 (skog, nuvarande) och jarvis-mod-2 (Växtfärg).
// "växla" byter varje måndag: jämna veckor mod-2, udda veckor mod-1.
import { isoWeek } from './dates';

export type DesignChoice = 'jarvis-mod-1' | 'jarvis-mod-2' | 'växla';
export const DESIGNS: { id: DesignChoice; name: string; about: string }[] = [
  { id: 'jarvis-mod-1', name: 'jarvis-mod-1', about: 'Skogsgrön, krämvit och serif. Originalet.' },
  { id: 'jarvis-mod-2', name: 'jarvis-mod-2', about: 'Växtfärg: varje del har sin egen naturliga färg (indigo, gråbo, persimon, blågrönt, saflor), rubriker som tygpaneler, docka och sökruta.' },
  { id: 'växla', name: 'Byt varje måndag', about: 'Växlar mellan mod-1 och mod-2 varje vecka.' },
];

/** Vilket utseende som gäller idag: 1 eller 2. */
export function activeMod(choice: DesignChoice | undefined, today: string): 1 | 2 {
  if (choice === 'jarvis-mod-2') return 2;
  if (choice === 'växla') return Number(isoWeek(today).slice(-2)) % 2 === 0 ? 2 : 1;
  return 1;
}
