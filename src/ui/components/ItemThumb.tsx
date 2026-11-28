// Liten bild på plagget i listorna (från Doorzo-länken). Utan bild: plaggets första bokstav.
import { useState } from 'react';
import { itemImage } from '../../domain/doorzolink';
import type { Item } from '../../domain/types';
import { cx } from './ui';

export function ItemThumb({ item, size = 44, className }: { item: Pick<Item, 'name' | 'imageUrl' | 'sourceUrl' | 'comment'>; size?: number; className?: string }) {
  const src = itemImage(item);
  const [failed, setFailed] = useState(false);
  return (
    <span className={cx('grid shrink-0 place-items-center overflow-hidden rounded-lg bg-surface-2 ring-1 ring-line', className)} style={{ width: size, height: size }} aria-hidden>
      {src && !failed ? (
        <img src={src} alt="" width={size} height={size} className="h-full w-full object-cover" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <span className="text-[14px] font-semibold text-muted">{(item.name || '?').charAt(0).toUpperCase()}</span>
      )}
    </span>
  );
}
