// jarvis-mod-2: list överst (881, sidans namn, sök) och en flytande docka i botten med flikarna och Snabbt i mitten.
import { BarChart3, Home, MoreHorizontal, Package, Plus, Search, ShoppingBag } from 'lucide-react';
import { openPalette } from './Palette';
import { cx } from './ui';

/** Överst i varje rubrik (jarvis-mod-2): 881 som en läderlapp (som på jeansens linning) och sökknappen. */
export function NorenTop() {
  return (
    <div className="noren-top relative z-10 mb-3 flex items-center justify-between">
      <a href="#/idag" className="patch2" aria-label="Jarvis, till Idag">
        <span className="patch2-num">881</span>
        <span className="patch2-sub">denim från japan</span>
      </a>
      <button type="button" onClick={openPalette} className="search2" aria-label="Sök plagg, sidor eller vad du vill göra">
        <Search size={17} strokeWidth={2.2} aria-hidden />
        <span>Sök</span>
        <kbd className="hidden lg:inline">⌘K</kbd>
      </button>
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
