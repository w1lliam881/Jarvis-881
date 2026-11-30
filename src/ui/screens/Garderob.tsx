// Garderoben: allt osålt lager som bilder, med hur länge varje plagg legat. Tryck på ett plagg för att öppna det.
import { useMemo, useState } from 'react';
import { useData } from '../../data/store';
import { wardrobe } from '../../domain/insights';
import { itemImage } from '../../domain/doorzolink';
import { kr } from '../../domain/money';
import { todayISO } from '../../domain/dates';
import { Chips, Empty, Page, Segmented, TopBand, cx } from '../components/ui';

type Sort = 'old' | 'new' | 'cost';

export function Garderob() {
  const ds = useData();
  const all = useMemo(() => wardrobe(ds, todayISO()), [ds]);
  const [cat, setCat] = useState('alla');
  const [sort, setSort] = useState<Sort>('old');
  const cats = [...new Set(all.map((l) => l.item.category))];
  const list = all
    .filter((l) => cat === 'alla' || l.item.category === cat)
    .sort((a, b) => (sort === 'old' ? b.age - a.age : sort === 'new' ? a.age - b.age : b.landed - a.landed));
  const value = all.reduce((s, l) => s + l.landed, 0);
  const old = all.filter((l) => l.age > 60).length;
  return (
    <>
      <TopBand title="Garderoben" back="#/lager" sub={`${all.length} plagg hemma, ${kr(value)} i lager`}>
        <Segmented
          dark
          value={sort}
          onChange={setSort}
          options={[
            { value: 'old', label: 'Äldst först' },
            { value: 'new', label: 'Nyast' },
            { value: 'cost', label: 'Dyrast' },
          ]}
        />
      </TopBand>
      <Page>
        {all.length > 0 && (
          <Chips
            value={cat}
            onChange={setCat}
            options={[{ value: 'alla', label: 'Alla', count: all.length }, ...cats.map((c) => ({ value: c, label: c, count: all.filter((l) => l.item.category === c).length }))]}
          />
        )}
        {old > 0 && sort === 'old' && cat === 'alla' && <p className="m-0 px-1 text-[13px] text-muted">{old} plagg har legat mer än 60 dagar. De ligger först så att du ser dem.</p>}
        {!list.length ? (
          <Empty title="Inga osålda plagg här" text="När en drop kommit hem syns plaggen här som bilder." />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
            {list.map((l) => (
              <a key={l.item.id} href={`#/lager/plagg/${l.item.id}`} className="ward-tile card flex flex-col overflow-hidden" aria-label={`${l.item.name}, ${l.age} dagar i lager`}>
                <Photo item={l.item} />
                <span className="flex flex-1 flex-col gap-0.5 p-2.5">
                  <span className="line-clamp-2 text-[14px] font-medium leading-snug">{l.item.name}</span>
                  <span className="truncate text-[12px] text-muted">{[l.item.size, l.item.productId].filter(Boolean).join(', ') || l.item.category}</span>
                  <span className="mt-auto flex items-center justify-between gap-2 pt-1.5">
                    <span className="num text-[13px]">{kr(l.landed)}</span>
                    <span className={cx('rounded-full px-2 py-0.5 text-[11.5px] font-semibold', l.age > 60 ? 'bg-hi-bg text-hi' : l.age > 30 ? 'bg-me-bg text-me' : 'bg-lo-bg text-lo')}>{l.age} d</span>
                  </span>
                </span>
              </a>
            ))}
          </div>
        )}
      </Page>
    </>
  );
}

function Photo({ item }: { item: Parameters<typeof itemImage>[0] & { name: string; brand: string } }) {
  const src = itemImage(item);
  const [failed, setFailed] = useState(false);
  return (
    <span className="ward-photo relative block aspect-[4/5] w-full overflow-hidden bg-surface-2">
      {src && !failed ? (
        <img src={src} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <span className="ward-ph grid h-full w-full place-items-center p-3 text-center">
          <span>
            <span className="ward-ph-letter block font-serif text-[34px] leading-none text-accent">{(item.brand || item.name || '?').charAt(0).toUpperCase()}</span>
            <span className="ward-ph-sub mt-1 block text-[11.5px] text-muted">Ingen bild än</span>
          </span>
        </span>
      )}
    </span>
  );
}
