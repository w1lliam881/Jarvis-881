// Kvittot efter en försäljning (rullar ut som en kassaremsa med en röd stämpel) och stämpeln när en uppgift bockas av.
import { useEffect, useState } from 'react';
import { kr } from '../../domain/money';
import { roiPct } from '../../domain/insights';

export interface ReceiptInfo {
  name: string;
  productId?: string;
  price: number;
  landed: number;
  platform?: string | null;
  date: string;
}

export function showReceipt(r: ReceiptInfo) {
  window.dispatchEvent(new CustomEvent('jarvis-receipt', { detail: r }));
}

export function showStamp(text = '済') {
  window.dispatchEvent(new CustomEvent('jarvis-stamp', { detail: text }));
}

export function ReceiptLayer() {
  const [r, setR] = useState<ReceiptInfo | null>(null);
  const [stamp, setStamp] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    const onR = (e: Event) => setR((e as CustomEvent<ReceiptInfo>).detail);
    const onS = (e: Event) => setStamp({ id: Date.now(), text: (e as CustomEvent<string>).detail });
    window.addEventListener('jarvis-receipt', onR);
    window.addEventListener('jarvis-stamp', onS);
    return () => {
      window.removeEventListener('jarvis-receipt', onR);
      window.removeEventListener('jarvis-stamp', onS);
    };
  }, []);
  useEffect(() => {
    if (!r) return;
    const t = setTimeout(() => setR(null), 7000);
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setR(null);
    window.addEventListener('keydown', k);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', k);
    };
  }, [r]);
  useEffect(() => {
    if (!stamp) return;
    const t = setTimeout(() => setStamp(null), 1100);
    return () => clearTimeout(t);
  }, [stamp]);

  const profit = r ? r.price - r.landed : 0;
  const roi = r ? roiPct(r.price, r.landed) : null;
  return (
    <>
      <div className="sr-only" role="status" aria-live="polite">
        {r ? `Sålt: ${r.name} för ${kr(r.price)}, vinst före avgifter ${kr(profit)}` : ''}
      </div>
      {r && (
        <div className="receipt-wrap no-print fixed inset-x-0 top-0 z-[95] flex justify-center px-4" onClick={() => setR(null)}>
          <div className="receipt" onClick={(e) => e.stopPropagation()}>
            <div className="receipt-head">
              <span className="receipt-logo">881</span>
              <span>Kvitto</span>
              <span>{r.date}</span>
            </div>
            <div className="receipt-name">{r.name}</div>
            {r.productId && <div className="receipt-small">{r.productId}</div>}
            <div className="receipt-rule" />
            <Line label={`Såld${r.platform ? ` på ${r.platform}` : ''}`} value={kr(r.price)} />
            <Line label="Hemkostnad" value={`−${kr(r.landed)}`} />
            <div className="receipt-rule" />
            <Line label="Vinst före avgifter" value={kr(profit)} big />
            {roi !== null && <Line label="Avkastning" value={`${roi > 0 ? '+' : ''}${roi} %`} />}
            <div className="receipt-small mt-3 text-center">Tack för affären.</div>
            <button type="button" className="receipt-close" onClick={() => setR(null)} aria-label="Stäng kvittot">
              Stäng
            </button>
            <span className="receipt-hanko" aria-hidden>
              売
            </span>
          </div>
        </div>
      )}
      {stamp && (
        <div key={stamp.id} className="stamp-layer no-print pointer-events-none fixed inset-0 z-[96] grid place-items-center" aria-hidden>
          <span className="stamp">{stamp.text}</span>
        </div>
      )}
    </>
  );
}

function Line({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div className={big ? 'receipt-line receipt-big' : 'receipt-line'}>
      <span>{label}</span>
      <span className="receipt-dots" />
      <span>{value}</span>
    </div>
  );
}
