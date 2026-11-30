// Utseenden: jarvis-mod-1 (skog, originalet) och jarvis-mod-2 (Selvedge, standard).
// "Byt varje måndag": första gången du öppnar Jarvis en ny vecka frågar appen om du vill byta, och du kan se
// hur det andra utseendet ser ut innan du svarar. Inget byts utan ditt ja.
import { isoWeek } from './dates';

export type DesignId = 'jarvis-mod-1' | 'jarvis-mod-2';
export const DESIGNS: { id: DesignId; mod: 1 | 2; name: string; about: string }[] = [
  { id: 'jarvis-mod-1', mod: 1, name: 'jarvis-mod-1', about: 'Skogsgrön, krämvit och serif. Originalet, med menyn i botten och sidomeny på datorn.' },
  {
    id: 'jarvis-mod-2',
    mod: 2,
    name: 'jarvis-mod-2 Selvedge',
    about: 'Ett tyg per del (rå denim, oliv, brun canvas, svart denim, manchester), läderlapp, guldsöm, fade-mätare, kvitto med stämpel, Tokyoklocka och Denimskolan.',
  },
];

/** Vilket utseende som gäller: mod-2 är standard. ("växla" fanns i en tidig version och räknas som mod-2.) */
export function activeMod(choice: string | undefined): 1 | 2 {
  return choice === 'jarvis-mod-1' ? 1 : 2;
}

/** Det andra utseendet. */
export function otherDesign(choice: string | undefined): DesignId {
  return activeMod(choice) === 1 ? 'jarvis-mod-2' : 'jarvis-mod-1';
}

/**
 * Ska Jarvis fråga om att byta utseende? Ja om "Byt varje måndag" är på och du inte redan svarat den här veckan.
 * Svarar med utseendet som föreslås, annars null.
 */
export function weeklySwitchDue(s: { design?: string; designWeekly?: boolean; designAskedWeek?: string }, today: string): DesignId | null {
  if (!s.designWeekly) return null;
  if (s.designAskedWeek === isoWeek(today)) return null;
  return otherDesign(s.design);
}
