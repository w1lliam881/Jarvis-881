// Sökrutan "Hoppa till": sök plagg, sidor och snabbval. Öppnas med ⌘K / Ctrl+K, "/" eller sökknappen i jarvis-mod-2.
import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Shirt, Castle, CornerDownLeft, Gamepad2, Link2, ListTodo, Package, Receipt, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../data/store';
import { live } from '../../domain/metrics';
import { matchScore, searchItems } from '../../domain/jump';
import { kr } from '../../domain/money';
import { go } from '../router';
import { DATA, MAIN, PLAN } from './Sidebar';
import { ItemThumb } from './ItemThumb';
import { cx } from './ui';
import type { QuickKind } from '../Quick';

type Icon = typeof Search;
interface Hit {
  key: string;
  group: 'Gör' | 'Plagg' | 'Sidor';
  label: string;
  sub?: string;
  icon?: Icon;
  thumb?: Parameters<typeof ItemThumb>[0]['item'];
  run: () => void;
}

export function openPalette() {
  window.dispatchEvent(new CustomEvent('jarvis-palette'));
}

export function Palette({ onQuick }: { onQuick: (k: QuickKind) => void }) {
  const { ds } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = /INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === '/' && !typing && !document.querySelector('[role=dialog]')) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('jarvis-palette', onOpen);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('jarvis-palette', onOpen);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setSel(0);
    const prev = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => input.current?.focus(), 20);
    return () => {
      clearTimeout(t);
      prev?.focus?.();
    };
  }, [open]);

  const close = () => setOpen(false);
  const hits = useMemo<Hit[]>(() => {
    if (!ds) return [];
    const nav = (href: string) => () => {
      close();
      go(href);
    };
    const quick = (k: QuickKind) => () => {
      close();
      onQuick(k);
    };
    const actions: Hit[] = [
      { key: 'a-sale', group: 'Gör', label: 'Sålt något', sub: 'Registrera en försäljning', icon: ShoppingBag, run: quick('sale') },
      { key: 'a-doorzo', group: 'Gör', label: 'Doorzo-länk', sub: 'Klistra in, resten fylls i', icon: Link2, run: quick('doorzo') },
      { key: 'a-drop', group: 'Gör', label: 'Nytt inköp', sub: 'Ny drop med plagg', icon: Package, run: quick('drop') },
      { key: 'a-cost', group: 'Gör', label: 'Ny kostnad', sub: 'Frakt, material, avgift', icon: Receipt, run: quick('cost') },
      { key: 'a-task', group: 'Gör', label: 'Ny uppgift', sub: 'Lägg till i Att göra', icon: ListTodo, run: quick('task') },
    ];
    const pages: Hit[] = [];
    for (const l of MAIN) {
      pages.push({ key: l.href, group: 'Sidor', label: l.label, icon: l.icon, run: nav(l.href) });
      for (const s of l.sub ?? []) if (s.href !== l.href) pages.push({ key: s.href, group: 'Sidor', label: `${l.label}: ${s.label}`, icon: l.icon, run: nav(s.href) });
    }
    pages.push({ key: 'utseende', group: 'Sidor', label: 'Utseende', sub: 'Byt tema: jarvis-mod-1 eller jarvis-mod-2', icon: Shirt, run: nav('#/mer/utseende') });
    pages.push({ key: 'garderob', group: 'Sidor', label: 'Garderoben', sub: 'Osålt lager som bilder', icon: Shirt, run: nav('#/garderob') });
    pages.push({ key: 'aret', group: 'Sidor', label: 'Säljåret', sub: 'Dag för dag, veckodagar, plattformar', icon: CalendarDays, run: nav('#/aret') });
    pages.push({ key: 'byn', group: 'Sidor', label: 'Agentbyn', sub: 'Agenterna och byrådet', icon: Castle, run: nav('#/byn') });
    if (ds.settings.gameEnabled) pages.push({ key: 'spelet', group: 'Sidor', label: 'Spelet', sub: 'XP, uppdrag och bossar', icon: Gamepad2, run: nav('#/spelet') });
    for (const l of [...PLAN, ...DATA]) pages.push({ key: l.href, group: 'Sidor', label: l.label, icon: l.icon, run: nav(l.href) });

    if (!q.trim()) return [...actions.slice(0, 3), ...pages.slice(0, 6)];
    const items = searchItems(live(ds.items), q, 6).map<Hit>((it) => ({
      key: it.id,
      group: 'Plagg',
      label: it.name || it.productId,
      sub: [it.productId, it.size, it.saleDate ? `Såld för ${kr(it.salePrice)}` : 'I lager'].filter(Boolean).join(', '),
      thumb: it,
      run: nav(`#/lager/plagg/${it.id}`),
    }));
    const rank = (h: Hit) => matchScore(`${h.label} ${h.sub ?? ''}`, q);
    const pick = (xs: Hit[]) => xs.filter((h) => rank(h) > 0).sort((a, b) => rank(b) - rank(a));
    return [...pick(actions), ...items, ...pick(pages).slice(0, 6)];
  }, [ds, q, onQuick]);

  useEffect(() => setSel(0), [q]);
  if (!open || !ds) return null;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown') setSel((s) => Math.min(hits.length - 1, s + 1));
    else if (e.key === 'ArrowUp') setSel((s) => Math.max(0, s - 1));
    else if (e.key === 'Enter') hits[sel]?.run();
    else return;
    e.preventDefault();
  };

  let lastGroup = '';
  return (
    <div className="palette fixed inset-0 z-[90] flex items-start justify-center bg-[rgb(10_12_30/0.45)] backdrop-blur-sm sm:pt-[12vh]" onClick={close}>
      <div role="dialog" aria-modal="true" aria-label="Hoppa till" className="palette-box flex h-dvh w-full flex-col overflow-hidden bg-surface sm:h-auto sm:max-h-[70vh] sm:max-w-[560px] sm:rounded-[24px] sm:shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="safe-top flex items-center gap-2 border-b border-line px-4 pb-3 sm:pt-3">
          <Search size={20} className="shrink-0 text-muted" aria-hidden />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="Sök plagg, sidor eller vad du vill göra"
            aria-label="Sök"
            className="min-h-[48px] w-full bg-transparent text-[17px] outline-none placeholder:text-muted"
            autoComplete="off"
            enterKeyHint="go"
          />
          <button type="button" onClick={close} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-2 text-muted" aria-label="Stäng">
            <X size={18} aria-hidden />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2" role="listbox" aria-label="Träffar">
          {!hits.length && <p className="m-0 px-3 py-6 text-center text-[14px] text-muted">Inget hittades för "{q}". Pröva produkt-ID, märke eller storlek.</p>}
          {hits.map((h, i) => {
            const head = h.group !== lastGroup;
            lastGroup = h.group;
            const I = h.icon;
            return (
              <div key={h.key}>
                {head && <div className="px-3 pb-1 pt-3 text-[12px] font-semibold text-muted">{h.group}</div>}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === sel}
                  onMouseMove={() => setSel(i)}
                  onClick={h.run}
                  className={cx('flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-3 py-2 text-left', i === sel && 'bg-accent-soft')}
                >
                  {h.thumb ? (
                    <ItemThumb item={h.thumb} size={36} className="rounded-xl" />
                  ) : (
                    <span className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-xl', i === sel ? 'bg-accent text-surface' : 'bg-surface-2 text-accent')}>{I && <I size={18} aria-hidden />}</span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">{h.label}</span>
                    {h.sub && <span className="block truncate text-[12.5px] text-muted">{h.sub}</span>}
                  </span>
                  {i === sel && <CornerDownLeft size={16} className="hidden shrink-0 text-muted sm:block" aria-hidden />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="hidden border-t border-line px-4 py-2 text-[12px] text-muted sm:block">Pilarna väljer, Enter öppnar, Esc stänger. Öppna var som helst med ⌘K eller /.</div>
      </div>
    </div>
  );
}
