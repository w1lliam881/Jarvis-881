// Säljåret: varje dag på året som en ruta (mörkare = mer sålt), bästa veckodagar och vilken plattform som säljer snabbast.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useData } from '../../data/store';
import { platformStats, sellingStreaks, weekdayStats, yearHeat, type DayCell } from '../../domain/insights';
import { kr } from '../../domain/money';
import { todayISO } from '../../domain/dates';
import { Bars, Card, Page, Section, Stat, TopBand } from '../components/ui';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

export function Aret() {
  const ds = useData();
  const today = todayISO();
  const [year, setYear] = useState(+today.slice(0, 4));
  const cells = useMemo(() => yearHeat(ds, year), [ds, year]);
  const week = useMemo(() => weekdayStats(ds, year), [ds, year]);
  const plat = useMemo(() => platformStats(ds, year), [ds, year]);
  const count = cells.reduce((s, c) => s + c.count, 0);
  const revenue = cells.reduce((s, c) => s + c.revenue, 0);
  const active = cells.filter((c) => c.count).length;
  const best = cells.reduce<DayCell | null>((b, c) => (c.revenue > (b?.revenue ?? 0) ? c : b), null);
  const streak = sellingStreaks(cells, today);
  const topDay = [...week].sort((a, b) => b.revenue - a.revenue)[0];
  return (
    <>
      <TopBand
        title={`Säljåret ${year}`}
        back="#/salj"
        sub={count ? `${count} plagg, ${kr(revenue)}` : 'Ingen försäljning det här året'}
        right={
          <div className="mt-1 flex gap-1">
            <button type="button" className="grid h-10 w-10 place-items-center rounded-full bg-white/10" onClick={() => setYear(year - 1)} aria-label="Föregående år">
              <ChevronLeft size={18} aria-hidden />
            </button>
            <button type="button" className="grid h-10 w-10 place-items-center rounded-full bg-white/10 disabled:opacity-40" disabled={year >= +today.slice(0, 4)} onClick={() => setYear(year + 1)} aria-label="Nästa år">
              <ChevronRight size={18} aria-hidden />
            </button>
          </div>
        }
      />
      <Page>
        <Section title="Dag för dag" action={<span className="text-muted">mörkare ruta = mer sålt</span>}>
          <Card>
            <Heat cells={cells} today={today} />
          </Card>
        </Section>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Stat label="Dagar med försäljning" value={`${active} st`} />
          <Stat label="Bästa dagen" value={best ? kr(best.revenue) : '–'} sub={best ? `${+best.date.slice(8)} ${MONTHS[+best.date.slice(5, 7) - 1]}, ${best.count} plagg` : undefined} />
          <Stat label="Längsta rad i följd" value={`${streak.best} dagar`} />
          <Stat label="Rad just nu" value={`${streak.current} dagar`} />
        </div>
        <div className="desk-grid2">
          <Section title="Veckodagar" action={topDay?.revenue ? <span className="text-muted">bäst: {topDay.day.toLowerCase()}</span> : undefined}>
            <Card>
              <Bars rows={week.map((w) => ({ label: w.day, value: w.revenue, sub: `${w.count} st, ${kr(w.revenue)}` }))} />
            </Card>
          </Section>
          <Section title="Plattformar">
            <Card pad={false}>
              {plat.length ? (
                plat.map((p) => (
                  <div key={p.platform} className="flex min-h-[60px] items-center gap-3 border-b border-line-2 px-4 py-2.5 last:border-0">
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{p.platform}</span>
                      <span className="block text-[12.5px] text-muted">
                        {p.count} sålda{p.avgDays !== null ? `, säljer på ${p.avgDays} dagar i snitt` : ''}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="num block text-[14px]">{kr(p.revenue)}</span>
                      <span className={p.profit < 0 ? 'num block text-[12px] text-neg' : 'num block text-[12px] text-pos'}>{kr(p.profit)} vinst</span>
                    </span>
                  </div>
                ))
              ) : (
                <p className="m-0 p-4 text-[14px] text-muted">Inget sålt det här året än.</p>
              )}
            </Card>
          </Section>
        </div>
      </Page>
    </>
  );
}

/** Rutnät: en kolumn per vecka, måndag överst. Rullar till dagens vecka. */
function Heat({ cells, today }: { cells: DayCell[]; today: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const max = Math.max(1, ...cells.map((c) => c.count));
  const lead = (new Date(`${cells[0].date}T12:00:00`).getDay() + 6) % 7;
  const slots: (DayCell | null)[] = [...Array(lead).fill(null), ...cells];
  const weeks: (DayCell | null)[][] = [];
  for (let i = 0; i < slots.length; i += 7) weeks.push(slots.slice(i, i + 7));
  useEffect(() => {
    const el = ref.current;
    const t = el?.querySelector('[data-today]') as HTMLElement | null;
    if (el && t) el.scrollLeft = t.offsetLeft - el.clientWidth / 2;
  }, [cells]);
  const level = (c: DayCell) => (c.count ? Math.min(4, Math.ceil((c.count / max) * 4)) : 0);
  return (
    <div ref={ref} className="-mx-1 overflow-x-auto px-1 pb-1">
      <div className="flex gap-[3px]" role="img" aria-label="Försäljning per dag under året">
        {weeks.map((w, i) => {
          const first = w.find((c) => c?.date.endsWith('-01'));
          return (
            <div key={i} className="flex flex-col gap-[3px]">
              <span className="h-4 text-[10.5px] leading-4 text-muted">{first ? MONTHS[+first.date.slice(5, 7) - 1] : ''}</span>
              {Array.from({ length: 7 }, (_, j) => {
                const c = w[j];
                if (!c) return <span key={j} className="h-[14px] w-[14px]" />;
                return (
                  <span
                    key={j}
                    data-today={c.date === today ? '' : undefined}
                    title={`${c.date}: ${c.count} sålda, ${kr(c.revenue)}`}
                    className="heat-cell h-[14px] w-[14px] rounded-[4px]"
                    data-l={level(c)}
                    style={c.date === today ? { outline: '2px solid var(--text)', outlineOffset: 1 } : undefined}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
