import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Flame, Plus, Sparkles, Trash2 } from 'lucide-react';
import { DoorzoBar } from '../components/DoorzoBar';
import { SiteLinks } from '../components/SiteLinks';
import { OwnerChip } from '../components/OwnerChip';
import { useData, useStore } from '../../data/store';
import { addTask, addTasks, deleteTask, toggleTask } from '../../data/actions';
import { addDays, daysInMonth, longDate, monthName, nextMonth, prevMonth, todayISO, weekStart, weekdayShort } from '../../domain/dates';
import { healthScore, runChecks } from '../../domain/checks';
import { allLanded, dailySales, isSold, live, overview, periodPL, stockAge } from '../../domain/metrics';
import { kr } from '../../domain/money';
import { saleAmount } from '../../domain/ledger';
import { generateQuests, questBoard, xpInfo } from '../../game/engine';
import type { Dataset, Task } from '../../domain/types';
import { go } from '../router';
import type { Route } from '../router';
import { Bars, Card, Money, Page, Pill, RoiPill, Section, Segmented, Spark, Stat, TopBand, cx } from '../components/ui';
import { openQuick } from '../App';
import { Presence } from '../components/Presence';
import { toast } from '../Boot';
import { meKey, meName } from '../me';
import { useAgentRuns } from './Byn';
import { AgentSprite } from '../../game/village';
import { agentById, agentsIdleHours, agoText } from '../../domain/agents';
import { clipsMissingStats } from '../../domain/clips';
import { useMod } from '../mod';
import { showStamp } from '../components/Receipt';
import { factOfDay } from '../../domain/denimfacts';
import { fadeLevel } from '../../domain/insights';
import { NorenTop } from '../components/Shell2';
import { cumulative } from '../../domain/pace';
import { weekPulse } from '../../domain/insights';

export function Idag({ route }: { route: Route }) {
  const ds = useData();
  const { status } = useStore();
  const today = todayISO();
  const view = route.query.get('v') === 'kalender' ? 'kalender' : 'oversikt';
  const o = useMemo(() => overview(ds, today), [ds, today]);
  const goal = live(ds.goals).find((g) => g.kind === 'monthRevenue');
  const daily = useMemo(() => dailySales(ds, o.month).slice(0, +today.slice(8, 10)), [ds, o.month, today]);
  const mod = useMod();

  if (mod === 2)
    return (
      <>
        <Hero2 ds={ds} o={o} daily={daily} goalName={goal?.name} goalKr={goal?.target} view={view} />
        <Page>{view === 'kalender' ? <Calendar ds={ds} /> : <Overview ds={ds} o={o} />}</Page>
      </>
    );

  return (
    <>
      <TopBand
        title={meName() ? `Hej ${meName()}!` : 'Hej!'}
        sub={longDate(today)}
        right={
          <div className="mt-1 flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            {ds.settings.gameEnabled && <StreakChip ds={ds} />}
            <Presence />
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[11px] text-mint lg:hidden">
            <i className={cx('h-1.5 w-1.5 rounded-full', status.state === 'saving' ? 'bg-sun' : 'bg-mint')} />
            {status.state === 'saving' ? 'Sparar' : status.at ? `Sparat ${new Date(status.at).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}` : 'Synkad'}
          </span>
          </div>
        }
      >
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-[12px] text-on-forest-muted">Sålt i {monthName(o.month, false)}</div>
            <div className="tabnum mt-1 whitespace-nowrap font-serif text-[40px] font-medium leading-none">{kr(o.soldRevenue)}</div>
            <div className="mt-1.5 text-[13px] text-on-forest-muted">
              {o.soldCount} plagg · <b className="font-medium text-mint">{kr(o.soldProfit)}</b> i vinst
            </div>
          </div>
          <Spark values={daily} />
        </div>
        {goal ? (
          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-[12px] text-on-forest-muted">
              <span>{goal.name}</span>
              <b className="num font-medium text-on-forest">
                {Math.round(o.soldRevenue / 100).toLocaleString('sv-SE')} / {goal.target.toLocaleString('sv-SE')}
              </b>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <i className="block h-full rounded-full" style={{ width: `${Math.min(100, (o.soldRevenue / 100 / Math.max(1, goal.target)) * 100)}%`, background: 'linear-gradient(90deg,var(--mint),var(--sun))' }} />
            </div>
          </div>
        ) : (
          <a href="#/planering/framtid" className="mt-4 inline-block text-[13px] text-on-forest-muted underline">
            Sätt ett månadsmål
          </a>
        )}
        <div className="mt-4">
          <Segmented
            dark
            value={view}
            onChange={(v) => (go(v === 'kalender' ? '#/idag?v=kalender' : '#/idag'))}
            options={[
              { value: 'oversikt', label: 'Översikt' },
              { value: 'kalender', label: 'Kalender' },
            ]}
          />
        </div>
      </TopBand>
      <Page>{view === 'kalender' ? <Calendar ds={ds} /> : <Overview ds={ds} o={o} />}</Page>
    </>
  );
}

function Overview({ ds, o }: { ds: Dataset; o: ReturnType<typeof overview> }) {
  const today = todayISO();
  const checks = useMemo(() => runChecks(ds, today), [ds, today]);
  const score = healthScore(checks);
  const pl = periodPL(ds.vouchers, o.month);
  const cats = Object.entries(o.byCategoryUnsold).sort((a, b) => b[1] - a[1]);
  const colors = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];
  const age = useMemo(() => stockAge(ds, today), [ds, today]);
  const recent = useMemo(
    () =>
      allLanded(ds)
        .filter((l) => isSold(l.item))
        .sort((a, b) => ((b.item.saleDate ?? '') > (a.item.saleDate ?? '') ? 1 : -1))
        .slice(0, 5),
    [ds],
  );
  return (
    <>
      <div className="flex items-center justify-between gap-3 px-1">
        <span className="text-[13px] text-muted">Dina sajter</span>
        <SiteLinks size={34} />
      </div>
      <DoorzoBar />
      <PlaceTiles ds={ds} />
      <WeekPulse ds={ds} />
      {useMod() === 2 && <DenimSchool />}
      <div className="kpi-grid grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
        <a href="#/lager" className="card p-3 lg:p-4">
          <span className="block text-[12px] text-muted">Lagervärde</span>
          <span className="num mt-0.5 block text-[18px] font-medium">{kr(o.stockValue)}</span>
          <div className="mt-2 flex h-1.5 gap-0.5 overflow-hidden rounded-full">
            {cats.map(([c, n], i) => (
              <i key={c} style={{ flex: n, background: colors[i % colors.length] }} />
            ))}
          </div>
          <span className="mt-1.5 block truncate text-[11px] text-muted">{cats.map(([c, n]) => `${c} ${n}`).join(' · ') || 'Tomt lager'}</span>
        </a>
        <a href="#/lager?f=old" className="card p-3 lg:p-4">
          <span className="block text-[12px] text-muted">Osålda plagg</span>
          <span className="num mt-0.5 block text-[18px] font-medium">{o.unsoldCount} st</span>
          <span className={cx('mt-1.5 block text-[12px]', o.old60Count ? 'text-me' : 'text-muted')}>{o.old60Count ? `${o.old60Count} ligger över 60 dagar` : 'Inget gammalt lager'}</span>
        </a>
        <a href="#/ekonomi/kontroll" className="card p-3 lg:p-4">
          <span className="block text-[12px] text-muted">Kontroll</span>
          <span className={cx('num mt-0.5 block text-[18px] font-medium', score >= 85 ? 'text-pos' : score >= 60 ? 'text-me' : 'text-neg')}>{score}/100</span>
          <span className="mt-1.5 block text-[12px] text-muted">{checks.reduce((s, g) => s + g.refs.length, 0)} saker att titta på</span>
        </a>
        <a href="#/ekonomi/rapporter" className="card p-3 lg:p-4">
          <span className="block text-[12px] text-muted">Resultat {monthName(o.month, false)}</span>
          <span className={cx('num mt-0.5 block text-[18px] font-medium', pl.result < 0 && 'text-neg')}>{kr(pl.result)}</span>
          <span className="mt-1.5 block text-[12px] text-muted">enligt bokföringen</span>
        </a>
      </div>

      <AgentNote />
      <ClipStatsNote ds={ds} />

      <div className="desk-cols">
      <div className="desk-col">
      {ds.settings.gameEnabled && <QuestStrip ds={ds} />}

      <Tasks ds={ds} />
      </div>
      <div className="desk-col">

      <Section title="Senast sålt" action={<a href="#/salj">Visa alla</a>}>
        <Card pad={false}>
          {recent.length ? (
            recent.map((l) => (
              <a key={l.item.id} href={`#/lager/plagg/${l.item.id}`} className="flex min-h-[52px] items-center gap-3 border-b border-line-2 px-4 py-2 last:border-0 active:bg-surface-2">
                <span className="num w-11 shrink-0 text-[12px] text-muted">{l.item.saleDate ? `${+l.item.saleDate.slice(8)}/${+l.item.saleDate.slice(5, 7)}` : '–'}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px]">{l.item.name}</span>
                  <span className="block truncate text-[12px] text-muted">{[l.item.productId, l.item.brand, l.item.platform].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-0.5">
                  <Money v={l.item.salePrice} className="text-[14px]" />
                  <RoiPill roi={l.landed ? ((l.profit ?? 0) / l.landed) * 100 : null} />
                </span>
              </a>
            ))
          ) : (
            <p className="m-0 p-4 text-[14px] text-muted">Ingen försäljning än. Tryck på Ny när något säljs.</p>
          )}
        </Card>
      </Section>

      <Section title="Lagerålder" action={<span className="text-muted">från dropens datum</span>}>
        <Card>
          <Bars rows={age.map((b, i) => ({ label: b.label, value: b.value, sub: `${b.count} st · ${kr(b.value)}`, color: i >= 2 ? 'var(--sun)' : undefined }))} />
        </Card>
      </Section>

      <Summary ds={ds} />
      </div>
      </div>
    </>
  );
}

function QuestStrip({ ds }: { ds: Dataset }) {
  const today = todayISO();
  const xp = xpInfo(ds, today, meKey());
  const board = questBoard(generateQuests(ds, today));
  if (!ds.settings.gameStartedAt) return null;
  return (
    <Section
      title={
        <span className="flex items-center gap-2">
          Dagens uppdrag <Pill tone="sun">Lv {xp.level}</Pill>
        </span>
      }
      action={<a href="#/spelet">Spelet</a>}
    >
      <Card pad={false}>
        {board.today.length ? (
          board.today.map((q) => (
            <a key={q.id} href={q.route} className="flex min-h-[52px] items-center gap-3 border-b border-line-2 px-4 py-3 last:border-0 active:bg-surface-2">
              <Sparkles size={16} className="shrink-0 text-me" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px]">{q.title}</span>
                <span className="block text-[12px] text-muted">
                  {q.category} · ca {q.minutes} min · {q.benefit}
                </span>
              </span>
              <span className="num shrink-0 text-[12px] text-me">+{q.xp}</span>
            </a>
          ))
        ) : (
          <p className="m-0 p-4 text-[14px] text-muted">Inga uppdrag just nu.</p>
        )}
      </Card>
    </Section>
  );
}

function Tasks({ ds }: { ds: Dataset }) {
  const today = todayISO();
  const [text, setText] = useState('');
  const [bulk, setBulk] = useState('');
  const open = live(ds.tasks)
    .filter((t) => !t.done && t.date <= addDays(today, 7))
    .sort((a, b) => prioN(b) - prioN(a) || (a.date < b.date ? -1 : 1));
  const doneToday = live(ds.tasks).filter((t) => t.done && t.doneAt === today);
  const add = async () => {
    if (!text.trim()) return;
    if (await addTask(text.trim())) setText('');
  };
  return (
    <Section id="att-gora" title="Att göra" action={<span className="flex items-center gap-2"><span className="text-muted">{open.length} kvar</span><OwnerChip agent="planner" className="hidden sm:inline-flex" /></span>}>
      <Card pad={false}>
        <div className="flex gap-2 border-b border-line-2 p-3">
          <input className="field" placeholder="Ny uppgift…" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} aria-label="Ny uppgift" />
          <button type="button" className="btn btn-primary w-12 shrink-0 px-0" onClick={add} aria-label="Lägg till uppgift">
            <Plus size={20} aria-hidden />
          </button>
        </div>
        {open.map((t) => (
          <TaskRow key={t.id} t={t} />
        ))}
        {!open.length && <p className="m-0 px-4 py-3 text-[14px] text-muted">Allt klart för idag.</p>}
        {doneToday.length > 0 && (
          <>
            <div className="border-t border-line-2 px-4 pb-1 pt-3 text-[12px] text-muted">Klart idag · {doneToday.length}</div>
            {doneToday.map((t) => (
              <TaskRow key={t.id} t={t} />
            ))}
          </>
        )}
      </Card>
      <details className="card p-4">
        <summary className="cursor-pointer font-semibold">Lägg till flera uppgifter på en gång</summary>
        <p className="mb-2 mt-1 text-[13px] text-muted">Skriv fritt, en sak per rad. Varje rad blir en uppgift för idag.</p>
        <textarea className="field" value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={'Svara på Vinted-meddelanden\nFota 5 plagg\nHämta paket'} />
        <button
          type="button"
          className="btn btn-soft mt-2"
          disabled={!bulk.trim()}
          onClick={async () => {
            const lines = bulk.split('\n').map((x) => x.trim()).filter(Boolean);
            if (await addTasks(lines)) setBulk('');
          }}
        >
          Gör om till uppgifter
        </button>
      </details>
    </Section>
  );
}

const prioN = (t: Task) => (t.priority === 'hög' ? 3 : t.priority === 'medel' ? 2 : 1);

function TaskRow({ t }: { t: Task }) {
  const mod = useMod();
  const today = todayISO();
  const late = !t.done && t.date < today;
  return (
    <div className="flex min-h-[52px] items-center gap-3 border-b border-line-2 px-4 py-2 last:border-0">
      <button
        type="button"
        role="checkbox"
        aria-checked={t.done}
        aria-label={t.done ? `Markera "${t.title}" som ej klar` : `Markera "${t.title}" som klar`}
        onClick={() => void toggleTask(t.id).then((ok) => ok && !t.done && (mod === 2 && showStamp(), toast('Bockad')))}
        className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-md border-[1.8px]', t.done ? 'border-accent bg-accent text-surface' : 'border-line bg-bg')}
      >
        {t.done && <span className="text-[13px] font-bold">✓</span>}
      </button>
      <span className={cx('min-w-0 flex-1 text-[15px]', t.done && 'text-muted line-through')}>
        {t.title}
        {late && <span className="ml-2 text-[12px] text-neg">{t.date.slice(5)}</span>}
        {t.date > today && <span className="ml-2 text-[12px] text-muted">{t.date.slice(5)}</span>}
      </span>
      {!t.done && t.priority !== 'medel' && <Pill tone={t.priority === 'hög' ? 'hi' : 'lo'}>{t.priority === 'hög' ? 'Hög' : 'Låg'}</Pill>}
      <button type="button" aria-label={`Ta bort "${t.title}"`} onClick={() => void deleteTask(t.id)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted">
        <Trash2 size={16} aria-hidden />
      </button>
    </div>
  );
}

function Summary({ ds }: { ds: Dataset }) {
  const today = todayISO();
  const text = useMemo(() => {
    const o = overview(ds, today);
    const qs = questBoard(generateQuests(ds, today)).today;
    return [
      `LÄGET ${today}`,
      `Sålt i ${monthName(o.month, false)}: ${o.soldCount} plagg för ${kr(o.soldRevenue)} (vinst ${kr(o.soldProfit)})`,
      `Bokföring ${monthName(o.month, false)}: intäkter ${kr(o.pl.revenue)}, kostnader ${kr(o.pl.costs)}, resultat ${kr(o.pl.result)}`,
      `Lager: ${o.unsoldCount} osålda, värde ${kr(o.stockValue)}, ${o.old60Count} över 60 dagar`,
      `Öppna uppgifter: ${live(ds.tasks).filter((t) => !t.done).map((t) => t.title).join(' | ') || 'inga'}`,
      `Dagens uppdrag: ${qs.map((q) => q.title).join(' | ') || 'inga'}`,
    ].join('\n');
  }, [ds, today]);
  return (
    <details className="card p-4">
      <summary className="cursor-pointer font-semibold">Sammanfattning att kopiera</summary>
      <p className="mb-2 mt-1 text-[13px] text-muted">Klistra in i en chatt eller ett meddelande när du vill stämma av läget.</p>
      <textarea readOnly className="field num min-h-[150px] text-[13px]" value={text} onFocus={(e) => e.currentTarget.select()} />
      <button
        type="button"
        className="btn btn-soft mt-2"
        onClick={() => {
          navigator.clipboard?.writeText(text).then(
            () => toast('Kopierat'),
            () => toast('Markera texten och kopiera', 'error'),
          );
        }}
      >
        <Copy size={16} aria-hidden /> Kopiera
      </button>
    </details>
  );
}

// ---------- Kalender ----------

function Calendar({ ds }: { ds: Dataset }) {
  const today = todayISO();
  const [mode, setMode] = useState<'m' | 'w' | 'd'>('m');
  const [cursor, setCursor] = useState(today);
  const [sel, setSel] = useState(today);
  const m = cursor.slice(0, 7);
  const items = live(ds.items);
  const dayData = (d: string) => ({
    tasks: live(ds.tasks).filter((t) => t.date === d),
    sales: items.filter((i) => isSold(i) && i.saleDate === d && i.saleBooking === 'individual'),
    vouchers: live(ds.vouchers).filter((v) => v.date === d && !(v.key?.startsWith('item:') ?? false)),
  });
  const monthAgg = items.filter((i) => isSold(i) && i.saleBooking === 'aggregate' && (i.saleDate ?? '').startsWith(m));
  const nav = (dir: 1 | -1) => {
    if (mode === 'm') setCursor(`${dir > 0 ? nextMonth(m) : prevMonth(m)}-01`);
    else setCursor(addDays(cursor, dir * (mode === 'w' ? 7 : 1)));
    if (mode === 'd') setSel(addDays(cursor, dir));
  };
  // Månadens bästa dagar (bara exakt registrerad försäljning)
  let best: { d: string; n: number; r: number } | null = null;
  let bestRev: { d: string; n: number; r: number } | null = null;
  for (let i = 1; i <= daysInMonth(m); i++) {
    const d = `${m}-${String(i).padStart(2, '0')}`;
    const s = dayData(d).sales;
    const r = s.reduce((a, x) => a + x.salePrice, 0);
    if (s.length && (!best || s.length > best.n || (s.length === best.n && r > best.r))) best = { d, n: s.length, r };
    if (r && (!bestRev || r > bestRev.r)) bestRev = { d, n: s.length, r };
  }
  const title = mode === 'm' ? monthName(m) : mode === 'w' ? `Vecka från ${+weekStart(cursor).slice(8)}/${+weekStart(cursor).slice(5, 7)}` : longDate(cursor);
  const dd = dayData(sel);
  const offset = (new Date(`${m}-01T12:00:00`).getDay() + 6) % 7;
  return (
    <>
      <Segmented
        value={mode}
        onChange={(v) => {
          setMode(v);
          if (v === 'd') setCursor(sel);
        }}
        options={[
          { value: 'd', label: 'Dag' },
          { value: 'w', label: 'Vecka' },
          { value: 'm', label: 'Månad' },
        ]}
      />
      <div className="flex items-center gap-2">
        <button type="button" className="btn btn-ghost w-11 px-0" onClick={() => nav(-1)} aria-label="Föregående">
          <ChevronLeft size={18} aria-hidden />
        </button>
        <div className="flex-1 text-center font-semibold first-letter:uppercase">{title}</div>
        <button type="button" className="btn btn-ghost w-11 px-0" onClick={() => nav(1)} aria-label="Nästa">
          <ChevronRight size={18} aria-hidden />
        </button>
        <button type="button" className="btn btn-soft px-3" onClick={() => (setCursor(today), setSel(today))}>
          Idag
        </button>
      </div>
      {mode === 'm' && (
        <Card className="p-3">
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-muted">
            {['M', 'T', 'O', 'T', 'F', 'L', 'S'].map((x, i) => (
              <div key={i}>{x}</div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {Array.from({ length: offset }, (_, i) => (
              <div key={`e${i}`} />
            ))}
            {Array.from({ length: daysInMonth(m) }, (_, i) => {
              const d = `${m}-${String(i + 1).padStart(2, '0')}`;
              const x = dayData(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSel(d)}
                  aria-label={`${longDate(d)}: ${x.sales.length} sålda, ${x.tasks.length} uppgifter`}
                  className={cx('flex aspect-square flex-col items-center justify-between rounded-lg border p-1 text-[12px]', d === sel ? 'border-accent bg-accent-soft' : d === today ? 'border-accent' : 'border-line-2 bg-surface')}
                >
                  <b className="font-semibold">{i + 1}</b>
                  <span className="flex gap-0.5">
                    {x.sales.length > 0 && <i className="h-1.5 w-1.5 rounded-full bg-[var(--c1)]" />}
                    {x.tasks.length > 0 && <i className="h-1.5 w-1.5 rounded-full bg-[var(--c3)]" />}
                    {x.vouchers.length > 0 && <i className="h-1.5 w-1.5 rounded-full bg-[var(--c2)]" />}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex gap-3 text-[11px] text-muted">
            <span className="flex items-center gap-1">
              <i className="h-1.5 w-1.5 rounded-full bg-[var(--c1)]" /> sålt
            </span>
            <span className="flex items-center gap-1">
              <i className="h-1.5 w-1.5 rounded-full bg-[var(--c3)]" /> uppgift
            </span>
            <span className="flex items-center gap-1">
              <i className="h-1.5 w-1.5 rounded-full bg-[var(--c2)]" /> bokfört
            </span>
          </div>
        </Card>
      )}
      {mode === 'w' && (
        <Card pad={false}>
          {Array.from({ length: 7 }, (_, i) => {
            const d = addDays(weekStart(cursor), i);
            const x = dayData(d);
            const r = x.sales.reduce((a, s) => a + s.salePrice, 0);
            return (
              <button key={d} type="button" onClick={() => setSel(d)} className={cx('flex min-h-[52px] w-full items-center justify-between border-b border-line-2 px-4 py-2.5 text-left last:border-0', d === sel && 'bg-accent-soft')}>
                <span>
                  <b className="capitalize">
                    {weekdayShort(d)} {+d.slice(8)}
                  </b>
                  {d === today && <span className="ml-2 text-[12px] text-accent">idag</span>}
                  <span className="block text-[12px] text-muted">
                    {x.tasks.length} uppgifter · {x.sales.length} sålt · {x.vouchers.length} bokfört
                  </span>
                </span>
                {r > 0 && <Money v={r} className="text-[14px]" />}
              </button>
            );
          })}
        </Card>
      )}
      {mode !== 'd' && (
        <div className="grid grid-cols-2 gap-2.5">
          <Stat label={`Flest sålda${best ? ` · ${+best.d.slice(8)}/${+best.d.slice(5, 7)}` : ''}`} value={best ? `${best.n} st` : '–'} />
          <Stat label={`Högst omsättning${bestRev ? ` · ${+bestRev.d.slice(8)}/${+bestRev.d.slice(5, 7)}` : ''}`} value={bestRev ? kr(bestRev.r) : '–'} />
        </div>
      )}
      <Section
        title={<span className="first-letter:uppercase">{longDate(sel)}</span>}
        action={
          <button type="button" className="flex items-center gap-1" onClick={() => openQuick('menu')}>
            <Plus size={14} aria-hidden /> Registrera
          </button>
        }
      >
        <Card pad={false}>
          <div className="px-4 pb-1 pt-3 text-[12px] font-semibold text-muted">Uppgifter</div>
          {dd.tasks.length ? dd.tasks.map((t) => <TaskRow key={t.id} t={t} />) : <p className="m-0 px-4 pb-2 text-[14px] text-muted">Inga.</p>}
          <div className="border-t border-line-2 px-4 pb-1 pt-3 text-[12px] font-semibold text-muted">
            Försäljning · {dd.sales.length} st · {kr(dd.sales.reduce((a, s) => a + s.salePrice, 0))}
          </div>
          {dd.sales.map((i) => (
            <a key={i.id} href={`#/lager/plagg/${i.id}`} className="flex justify-between px-4 py-2 text-[14px]">
              <span>{i.name}</span>
              <Money v={i.salePrice} />
            </a>
          ))}
          {!dd.sales.length && <p className="m-0 px-4 pb-2 text-[14px] text-muted">Ingen registrerad försäljning.</p>}
          <div className="border-t border-line-2 px-4 pb-1 pt-3 text-[12px] font-semibold text-muted">Bokfört</div>
          {dd.vouchers.map((v) => (
            <a key={v.id} href={`#/ekonomi/verifikat/${v.id}`} className="flex justify-between gap-3 px-4 py-2 text-[14px]">
              <span className="truncate">
                V{v.nr} {v.text}
              </span>
              <Money v={saleAmount(v) || v.lines.reduce((s, l) => s + l.debit, 0)} />
            </a>
          ))}
          {!dd.vouchers.length && <p className="m-0 px-4 pb-3 text-[14px] text-muted">Inget bokfört.</p>}
        </Card>
      </Section>
      {monthAgg.length > 0 && (
        <Section title={`Hela ${monthName(m, false)}`} action={<span className="text-muted">äldre plagg utan exakt dag</span>}>
          <Card className="flex justify-between">
            <span>{monthAgg.length} sålda plagg bokförda samlat</span>
            <Money v={monthAgg.reduce((a, i) => a + i.salePrice, 0)} />
          </Card>
        </Section>
      )}
    </>
  );
}

/** Det senaste från agenterna, helst dagens påminnelser. Visas bara när det finns något. */
function AgentNote() {
  const { runs } = useAgentRuns();
  if (!runs?.length) return null;
  const idle = agentsIdleHours(runs);
  if (idle)
    return (
      <a href="#/byn" className="card flex gap-3 border-l-4 border-l-neg p-3.5">
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold text-neg">Agenterna har inte jobbat på {idle} timmar</span>
          <span className="mt-0.5 block text-[14px] leading-snug">Inga körningar har sparats sedan {agoText(runs[0].at)}. Be Claude felsöka (oftast har nyckeln till databasen gått ut).</span>
        </span>
      </a>
    );
  const fresh = (iso: string) => Date.now() - new Date(iso).getTime() < 36 * 3600000;
  const r = runs.find((x) => x.agent === 'reminder' && fresh(x.at)) ?? runs.find((x) => fresh(x.at));
  if (!r) return null;
  const def = agentById(r.agent)!;
  return (
    <a href={`#/byn/${r.agent}`} className="card flex gap-3 p-3.5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl" style={{ background: def.wall }}>
        <AgentSprite def={def} size={38} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-[13px] font-semibold">{def.name} {agoText(r.at)}</span>
          <span className="shrink-0 text-[12px] font-medium text-accent">Agentbyn</span>
        </span>
        <span className="mt-0.5 block text-[14px] leading-snug">{r.summary}</span>
      </span>
    </a>
  );
}

/** Marketers påminnelse: klipp som lagts upp för minst 48 timmar sedan men saknar siffror. */
function ClipStatsNote({ ds }: { ds: Dataset }) {
  const missing = clipsMissingStats(ds);
  if (!missing.length) return null;
  const def = agentById('marketer')!;
  return (
    <a href="#/byn/marketer" className="card flex items-center gap-3 p-3.5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl" style={{ background: def.wall }}>
        <AgentSprite def={def} size={38} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold">Marketer väntar på siffror</span>
        <span className="mt-0.5 block text-[14px] leading-snug">
          {missing.length === 1 ? `"${missing[0].title || 'Klippet'}" lades upp för över två dygn sedan.` : `${missing.length} klipp lades upp för över två dygn sedan.`} Fyll i visningar, likes och sparade från TikTok-analysen.
        </span>
      </span>
    </a>
  );
}

/** Liten flamma med day streaken. Leder till spelet. */
function StreakChip({ ds }: { ds: Dataset }) {
  const streak = xpInfo(ds, todayISO(), meKey()).streak;
  return (
    <a
      href="#/spelet"
      className="flex h-8 items-center gap-1 rounded-full bg-white/10 pl-2 pr-2.5 text-[13px] font-semibold text-on-forest transition-colors hover:bg-white/15"
      aria-label={`Day streak: ${streak} ${streak === 1 ? 'dag' : 'dagar'} i rad. Öppna spelet.`}
      title="Dagar i rad du varit inne. Tryck för spelet."
    >
      <Flame size={15} className={streak ? 'text-[#FF9A3C]' : 'text-on-forest-muted'} aria-hidden />
      <span className="tabnum">{streak}</span>
    </a>
  );
}

/** Två rutor: Agentbyn och Spelet (finns också under Mer). */
function PlaceTiles({ ds }: { ds: Dataset }) {
  const { runs } = useAgentRuns();
  const today = todayISO();
  const xp = ds.settings.gameEnabled ? xpInfo(ds, today, meKey()) : null;
  const last = runs?.[0];
  const lastDef = last ? agentById(last.agent) : null;
  const pct = xp ? Math.round(((xp.xp - xp.levelFloor) / Math.max(1, xp.levelCeil - xp.levelFloor)) * 100) : 0;
  return (
    <div className="grid grid-cols-2 gap-2.5 lg:gap-4">
      <a href="#/byn" className="card relative flex min-h-[104px] flex-col justify-between overflow-hidden border-forest bg-forest p-3 text-on-forest" aria-label="Öppna Agentbyn">
        <span className="flex items-center justify-between">
          <span className="text-[15px] font-semibold">Agentbyn</span>
          {lastDef && (
            <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: lastDef.wall }}>
              <AgentSprite def={lastDef} size={28} />
            </span>
          )}
        </span>
        <span className="text-[12px] leading-snug text-on-forest-muted">{last ? `${lastDef?.name ?? 'Agent'} ${agoText(last.at)}` : 'Dina agenter och deras chatt'}</span>
      </a>
      <a href="#/spelet" className="card relative flex min-h-[104px] flex-col justify-between overflow-hidden p-3" aria-label="Öppna Spelet">
        <span className="flex items-center justify-between">
          <span className="text-[15px] font-semibold">Spelet</span>
          {xp && <span className="rounded-full bg-me-bg px-2 py-0.5 text-[12px] font-semibold text-me">Lv {xp.level}</span>}
        </span>
        {xp ? (
          <span>
            <span className="block h-1.5 overflow-hidden rounded-full bg-surface-2">
              <i className="block h-full rounded-full bg-sun" style={{ width: `${pct}%` }} />
            </span>
            <span className="mt-1 block text-[12px] text-muted">
              {xp.streak} {xp.streak === 1 ? 'dag' : 'dagar'} i rad · {xp.levelCeil - xp.xp} XP till nästa
            </span>
          </span>
        ) : (
          <span className="text-[12px] text-muted">Starta spelet under Mer</span>
        )}
      </a>
    </div>
  );
}

/** jarvis-mod-2: rubriken som en färgad noren. Stor siffra, kurva för månaden mot målet, och vilka som är inne. */
function Hero2({ ds, o, daily, goalName, goalKr, view }: { ds: Dataset; o: ReturnType<typeof overview>; daily: number[]; goalName?: string; goalKr?: number; view: string }) {
  const today = todayISO();
  const days = daysInMonth(o.month);
  const goalOre = goalKr ? goalKr * 100 : 0;
  const pct = goalOre ? Math.round((o.soldRevenue / goalOre) * 100) : null;
  const m = monthName(o.month, false).toLowerCase().slice(0, 3);
  const lastMonth = useMemo(() => dailySales(ds, prevMonth(o.month)).reduce((a, b) => a + b, 0), [ds, o.month]);
  const target = goalOre || lastMonth;
  const fade = target > 0 ? fadeLevel(o.soldRevenue, target) : 0;
  return (
    <header className="top-band hero2 safe-top px-5 pb-5 lg:px-8 lg:pb-7" style={{ ['--fade' as string]: fade }}>
      <Whiskers />
      <NorenTop />
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[13px] text-on-forest-muted">{longDate(today)}</div>
            <h1 className="hero2-hello m-0 truncate">{meName() ? `Hej ${meName()}` : 'Hej'}</h1>
            <TokyoChip yenPerSek={ds.settings.yenPerSek} />
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {ds.settings.gameEnabled && <StreakChip ds={ds} />}
            <Presence />
          </div>
        </div>
        <div className="lg:grid lg:grid-cols-[minmax(0,auto)_minmax(0,1fr)] lg:items-end lg:gap-12">
          <div>
            <div className="mt-5 text-[14px] text-on-forest-muted">Sålt i {monthName(o.month, false)}</div>
            <CountUp ore={o.soldRevenue} className="hero2-num" />
            <p className="m-0 mt-1.5 text-[14px] text-on-forest-muted">
              {o.soldCount} plagg sålda, <b className="font-semibold text-on-forest">{kr(o.soldProfit)}</b> i vinst
              {pct !== null && (
                <>
                  {' '}och <b className="font-semibold text-on-forest">{pct} %</b> av {goalName?.toLowerCase() || 'målet'}
                </>
              )}
            </p>
            {target > 0 && <div className="fade-meter mt-3" title="Jeansen bleks när du säljer. 100 % = månadsmålet, eller förra månadens försäljning om du inte har något mål.">
              <span className="fade-label">
                Fade {Math.round(fade * 100)} %<span className="text-on-forest-muted"> {goalOre ? 'av målet' : 'av förra månaden'}</span>
              </span>
              <span className="fade-track">
                <i style={{ width: `${Math.round(fade * 100)}%` }} />
              </span>
            </div>}
          </div>
          <div>
            <PaceChart daily={daily} days={days} goalOre={goalOre} />
            <div className="mt-1.5 flex justify-between text-[11.5px] text-on-forest-muted">
              <span>1 {m}</span>
              {goalOre > 0 && <span>Gul streckad linje: takt mot målet</span>}
              <span>
                {days} {m}
              </span>
            </div>
          </div>
        </div>
        {!goalOre && (
          <a href="#/planering/framtid" className="mt-2 inline-block text-[13px] text-on-forest-muted underline">
            Sätt ett månadsmål
          </a>
        )}
        <div className="mt-4 lg:max-w-[360px]">
          <Segmented
            dark
            value={view}
            onChange={(v) => go(v === 'kalender' ? '#/idag?v=kalender' : '#/idag')}
            options={[
              { value: 'oversikt', label: 'Översikt' },
              { value: 'kalender', label: 'Kalender' },
            ]}
          />
        </div>
      </div>
    </header>
  );
}

/** Räknar upp från 0 när sidan öppnas (en gång). Hoppar över animationen om telefonen vill ha mindre rörelse. */
function CountUp({ ore, className }: { ore: number; className?: string }) {
  const [v, setV] = useState(ore);
  const done = useRef(false);
  useEffect(() => {
    if (done.current || typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setV(ore);
      return;
    }
    done.current = true;
    const t0 = performance.now();
    const dur = 1100;
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      setV(Math.round((ore * e) / 100) * 100);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [ore]);
  return (
    <div className={className} aria-label={kr(ore)}>
      <span aria-hidden>{kr(v)}</span>
    </div>
  );
}

/** Kurva: hur mycket som sålts hittills i månaden, mot en rak linje till målet. */
function PaceChart({ daily, days, goalOre }: { daily: number[]; days: number; goalOre: number }) {
  const W = 340;
  const H = 96;
  const cum = cumulative(daily);
  const top = Math.max(1, goalOre, cum[cum.length - 1] ?? 0) * 1.08;
  const x = (d: number) => (d / days) * W;
  const y = (v: number) => H - (v / top) * H;
  const pts = [[0, H], ...cum.map((v, i) => [x(i + 1), y(v)])];
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  return (
    <svg className="pace2 mt-4 lg:mt-0 block h-[96px] w-full overflow-visible" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={goalOre ? 'Försäljningen hittills i månaden jämfört med takten mot målet' : 'Försäljningen hittills i månaden'}>
      <defs>
        <linearGradient id="pace2-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={W * f} x2={W * f} y1={0} y2={H} stroke="rgba(255,255,255,.16)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
      <line x1={0} x2={W} y1={H} y2={H} stroke="rgba(255,255,255,.3)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      {goalOre > 0 && <line x1={0} y1={H} x2={W} y2={y(goalOre)} stroke="var(--sun)" strokeWidth="2" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />}
      <path d={`${line} L${last[0].toFixed(1)},${H} Z`} fill="url(#pace2-fill)" />
      <path d={line} fill="none" stroke="var(--on-forest)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Veckan hittills: måndag till idag mot samma dagar förra veckan. */
function WeekPulse({ ds }: { ds: Dataset }) {
  const today = todayISO();
  const p = useMemo(() => weekPulse(ds, today), [ds, today]);
  const diff = p.now.revenue - p.before.revenue;
  const cell = (label: string, now: string, before: string) => (
    <div className="min-w-0">
      <div className="text-[12px] text-muted">{label}</div>
      <div className="num mt-0.5 truncate text-[17px] font-medium">{now}</div>
      <div className="truncate text-[11.5px] text-muted">förra veckan {before}</div>
    </div>
  );
  return (
    <a href="#/aret" className="pulse card block p-3.5 lg:p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[14px] font-semibold">Veckan hittills</span>
        <span className={cx('text-[12.5px] font-semibold', diff > 0 ? 'text-pos' : diff < 0 ? 'text-neg' : 'text-muted')}>
          {diff === 0 ? 'samma som förra veckan' : `${diff > 0 ? '+' : '−'}${kr(Math.abs(diff))} mot förra veckan`}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-3">
        {cell('Sålda', `${p.now.count} st`, `${p.before.count} st`)}
        {cell('Intäkt', kr(p.now.revenue), kr(p.before.revenue))}
        {cell('Vinst', kr(p.now.profit), kr(p.before.profit))}
      </div>
      <div className="mt-2 text-[11.5px] text-muted">Måndag till idag ({p.days} {p.days === 1 ? 'dag' : 'dagar'}) jämfört med samma dagar förra veckan.</div>
    </a>
  );
}

/** Klockan i Tokyo (auktioner slutar i japansk tid) och vad 1 000 yen är i kronor. */
function TokyoChip({ yenPerSek }: { yenPerSek: number }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  const time = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' }).format(now);
  return (
    <div className="mt-2 flex flex-wrap gap-1.5 text-[12.5px]">
      <span className="tokyo-chip" title="Klockan i Japan. Auktioner på Yahoo slutar i japansk tid.">
        <span aria-hidden lang="ja">東京</span> Tokyo {time}
      </span>
      {yenPerSek > 0 && (
        <span className="tokyo-chip" title="Ungefärlig kurs från Inställningar">
          1 000 ¥ ≈ {kr(Math.round((1000 / yenPerSek) * 100))}
        </span>
      )}
    </div>
  );
}

/** Urblekta streck (whiskers) i jeanstyget. Syns mer ju mer du sålt (--fade). */
function Whiskers() {
  return (
    <svg className="whiskers" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <filter id="wh-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <g filter="url(#wh-blur)" stroke="#fff" fill="none" strokeLinecap="round">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={`l${i}`} d={`M${-10 + i * 6},${120 + i * 26} Q${90 + i * 10},${150 + i * 20} ${170 - i * 8},${120 + i * 30}`} strokeWidth={10 - i} opacity={0.9 - i * 0.12} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path key={`r${i}`} d={`M${410 - i * 6},${80 + i * 28} Q${330 - i * 10},${110 + i * 20} ${270 + i * 8},${84 + i * 30}`} strokeWidth={9 - i} opacity={0.8 - i * 0.14} />
        ))}
        <ellipse cx="300" cy="250" rx="110" ry="40" fill="#fff" stroke="none" opacity="0.35" />
      </g>
    </svg>
  );
}

/** Denimskolan: en fakta eller ett japanskt köpord om dagen. */
function DenimSchool() {
  const f = factOfDay(todayISO());
  return (
    <div className="denim-school card p-4">
      <div className="flex items-start gap-3">
        {f.ja && (
          <span className="denim-ja" lang="ja">
            {f.ja}
          </span>
        )}
        <div className="min-w-0">
          <div className="text-[12px] text-muted">Denimskolan, dagens ord</div>
          <div className="text-[16px] font-semibold">{f.title}</div>
        </div>
      </div>
      <p className="m-0 mt-2 text-[14px] leading-relaxed">{f.text}</p>
    </div>
  );
}
