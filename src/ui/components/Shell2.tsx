// jarvis-mod-2: list överst (881, sidans namn, sök) och en flytande docka i botten med flikarna och Snabbt i mitten.
import { BarChart3, Home, MoreHorizontal, Package, Plus, Search, ShoppingBag } from 'lucide-react';
import type { Route } from '../router';
import { openPalette } from './Palette';
import { cx } from './ui';

const NAMES: Record<string, string> = {
  idag: 'Idag',
  lager: 'Lager',
  salj: 'Sälj',
  ekonomi: 'Ekonomi',
  mer: 'Mer',
  planering: 'Planering',
  spelet: 'Spelet',
  byn: 'Agentbyn',
};

export function TopBar2({ route }: { route: Route }) {
  const top = route.path[0] ?? 'idag';
  return (
    <div className="topbar2 no-print sticky top-0 z-30">
      <div className="safe-top mx-auto flex max-w-[1120px] items-center gap-3 px-4 pb-2 lg:px-8">
        <a href="#/idag" className="mark2" aria-label="Jarvis, till Idag">
          881
        </a>
        <span className="topbar2-title min-w-0 flex-1 truncate">{NAMES[top] ?? 'Jarvis'}</span>
        <button type="button" onClick={openPalette} className="search2" aria-label="Sök plagg, sidor eller vad du vill göra">
          <Search size={17} strokeWidth={2.2} aria-hidden />
          <span className="hidden sm:inline">Sök eller hoppa till</span>
          <kbd className="hidden lg:inline">⌘K</kbd>
        </button>
      </div>
    </div>
  );
}

const TABS = [
  { id: 'idag', label: 'Idag', icon: Home },
  { id: 'lager', label: 'Lager', icon: Package },
  { id: 'salj', label: 'Sälj', icon: ShoppingBag },
  { id: 'ekonomi', label: 'Ekonomi', icon: BarChart3 },
  { id: 'mer', label: 'Mer', icon: MoreHorizontal },
] as const;

export function Dock({ tab, hideQuick }: { tab: string; hideQuick?: boolean }) {
  const item = (t: (typeof TABS)[number]) => {
    const on = tab === t.id;
    const I = t.icon;
    return (
      <a key={t.id} href={`#/${t.id}`} aria-current={on ? 'page' : undefined} className={cx('dock-tab', on && 'dock-on')}>
        <I size={21} strokeWidth={on ? 2.3 : 1.9} aria-hidden />
        <span>{t.label}</span>
      </a>
    );
  };
  return (
    <nav className="dock no-print" aria-label="Huvudmeny">
      {TABS.slice(0, 2).map(item)}
      {hideQuick ? (
        <span className="w-[56px]" aria-hidden />
      ) : (
        <button type="button" data-fab-toggle className="dock-quick" aria-label="Snabbt: sålt något, nytt inköp, Doorzo-länk och dina sajter" onClick={() => window.dispatchEvent(new CustomEvent('jarvis-fab-toggle'))}>
          <Plus size={26} strokeWidth={2.4} aria-hidden />
        </button>
      )}
      {TABS.slice(2).map(item)}
    </nav>
  );
}
