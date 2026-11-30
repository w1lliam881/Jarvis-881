// Måndagsfrågan: om "Byt varje måndag" är på frågar Jarvis första gången i veckan om utseendet ska bytas.
// "Visa först" byter tillfälligt så att du kan titta runt. Inget sparas förrän du trycker Byt eller Behåll.
import { useStore } from '../../data/store';
import { updateSettings } from '../../data/actions';
import { DESIGNS, weeklySwitchDue, type DesignId } from '../../domain/design';
import { isoWeek, todayISO } from '../../domain/dates';
import { setDesign } from '../screens/Utseende';

const peekAt = (m: 1 | 2 | null) => window.dispatchEvent(new CustomEvent('jarvis-mod-peek', { detail: m }));

export function WeeklyDesign({ enabled, peek }: { enabled: boolean; peek: 1 | 2 | null }) {
  const { ds } = useStore();
  if (!enabled || !ds) return null;
  const today = todayISO();
  const next = weeklySwitchDue(ds.settings, today);
  if (!next) return null;
  const d = DESIGNS.find((x) => x.id === next)!;
  const answer = async (id: DesignId | null) => {
    peekAt(null);
    if (id) await setDesign(id, { designAskedWeek: isoWeek(today) });
    else await updateSettings({ designAskedWeek: isoWeek(today) }, 'Behöll utseendet den här veckan');
  };
  const peeking = peek === d.mod;
  return (
    <div className="no-print fixed inset-x-0 top-[max(10px,env(safe-area-inset-top))] z-[85] flex justify-center px-3" role="region" aria-label="Byta utseende den här veckan?">
      <div className="pop w-full max-w-[460px] rounded-2xl bg-surface p-3.5 shadow-xl ring-1 ring-line">
        <div className="text-[15px] font-semibold">{peeking ? `Du tittar på ${d.name}` : `Ny vecka. Byta till ${d.name}?`}</div>
        <p className="m-0 mt-1 text-[13px] text-muted">
          {peeking ? 'Titta runt i appen. Inget är sparat än.' : `${d.about} Tryck Visa först för att se hur det ser ut.`}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {peeking ? (
            <>
              <button type="button" className="btn btn-primary h-10 min-h-0 flex-1 px-3 text-[14px]" onClick={() => void answer(next)}>
                Byt till den
              </button>
              <button type="button" className="btn btn-ghost h-10 min-h-0 flex-1 px-3 text-[14px]" onClick={() => peekAt(null)}>
                Tillbaka
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-soft h-10 min-h-0 flex-1 px-3 text-[14px]" onClick={() => peekAt(d.mod)}>
                Visa först
              </button>
              <button type="button" className="btn btn-primary h-10 min-h-0 flex-1 px-3 text-[14px]" onClick={() => void answer(next)}>
                Byt
              </button>
              <button type="button" className="btn btn-ghost h-10 min-h-0 flex-1 px-3 text-[14px]" onClick={() => void answer(null)}>
                Behåll
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
