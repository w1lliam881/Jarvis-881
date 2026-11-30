// Mer → Utseende: välj bland Jarvis utseenden och slå på "Byt varje måndag" (frågar dig först).
import { Check } from 'lucide-react';
import { useData } from '../../data/store';
import { updateSettings } from '../../data/actions';
import { DESIGNS, activeMod, type DesignId } from '../../domain/design';
import type { Settings } from '../../domain/types';
import { isoWeek, todayISO } from '../../domain/dates';
import { Card, Page, Section, Toggle, TopBand, cx } from '../components/ui';

/** Sparar valt utseende och tar bort en tidigare förhandsvisning (?mod=1/2) på den här enheten. */
export async function setDesign(id: DesignId, extra: Partial<Settings> = {}): Promise<boolean> {
  try {
    localStorage.removeItem('jarvis-mod-preview');
  } catch {
    /* ingen lagring */
  }
  const ok = await updateSettings({ design: id, ...extra }, `Utseende: ${id}`);
  window.dispatchEvent(new CustomEvent('jarvis-mod-refresh'));
  return ok;
}

/** Litet provtyg av utseendet: färgerna och typsnittet som det ser ut. */
function Swatch({ mod }: { mod: 1 | 2 }) {
  if (mod === 1)
    return (
      <span className="swatch swatch-1" aria-hidden>
        <span className="swatch-band" style={{ background: '#173f31', color: '#f4f1e6', fontFamily: 'Fraunces, Georgia, serif' }}>
          12 480 kr
        </span>
        <span className="swatch-row">
          {['#173f31', '#e9b44c', '#9edbb8', '#f2f4ef'].map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
        </span>
      </span>
    );
  return (
    <span className="swatch swatch-2" aria-hidden>
      <span className="swatch-band swatch-denim">
        <b className="swatch-patch">881</b>
        <span style={{ fontFamily: "'Bricolage Grotesque Variable', sans-serif", fontWeight: 800, fontStretch: '85%' }}>12 480 kr</span>
      </span>
      <span className="swatch-row">
        {['#24365a', '#4b5634', '#7d5028', '#26282d', '#6b2c38'].map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
      </span>
    </span>
  );
}

export function Utseende() {
  const ds = useData();
  const s = ds.settings;
  const current = activeMod(s.design);
  return (
    <>
      <TopBand title="Utseende" back="#/mer" sub="Välj hur Jarvis ser ut. Allt innehåll är detsamma." />
      <Page>
        <Section title="Teman">
          <div className="grid gap-3 sm:grid-cols-2">
            {DESIGNS.map((d) => {
              const on = current === d.mod;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => !on && void setDesign(d.id)}
                  className={cx('card flex flex-col gap-3 p-3 text-left transition-colors', on ? 'ring-2 ring-accent' : 'active:scale-[0.99]')}
                >
                  <Swatch mod={d.mod} />
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block text-[16px] font-semibold">{d.name}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted">{d.about}</span>
                    </span>
                    <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-full', on ? 'bg-accent text-surface' : 'ring-1 ring-line')}>{on && <Check size={16} aria-hidden />}</span>
                  </span>
                  <span className="text-[13px] font-semibold text-accent">{on ? 'Används nu' : 'Tryck för att byta'}</span>
                </button>
              );
            })}
          </div>
        </Section>
        <Card>
          <Toggle
            checked={!!s.designWeekly}
            onChange={(v) => void updateSettings({ designWeekly: v, designAskedWeek: isoWeek(todayISO()) }, v ? 'Byt varje måndag: på' : 'Byt varje måndag: av')}
            label="Byt varje måndag"
            sub="Från nästa måndag: första gången du öppnar Jarvis en ny vecka frågar appen om du vill byta. Du kan titta på det andra utseendet innan du svarar, och inget byts utan ditt ja."
          />
        </Card>
        <p className="m-0 px-1 text-[12px] text-muted">Utseendet sparas för alla som använder Jarvis. Ljust eller mörkt läge väljer du under Inställningar.</p>
      </Page>
    </>
  );
}
