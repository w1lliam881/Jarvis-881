import { useState } from 'react';
import { Package, Plus } from 'lucide-react';
import { addParcel, deleteParcel, setParcelItems, updateParcel } from '../../data/actions';
import { parcelsOf, type LandedItem } from '../../domain/metrics';
import { kr } from '../../domain/money';
import type { Drop, Parcel } from '../../domain/types';
import { Card, ConfirmButton, Field, MoneyInput, Section, TextInput } from '../components/ui';
import { ItemThumb } from '../components/ItemThumb';

/**
 * Paket i en drop: varje paket har egen frakt och tull som bara fördelas på plaggen
 * som är ikryssade för paketet.
 */
export function ParcelsSection({ drop, landed }: { drop: Drop; landed: LandedItem[] }) {
  const parcels = parcelsOf(drop);
  const [picking, setPicking] = useState<string | null>(null);
  const loose = landed.filter((l) => !parcels.some((p) => p.id === l.item.packageId));
  return (
    <Section title={`Paket · ${parcels.length}`}>
      {parcels.length === 0 && (
        <p className="m-0 px-1 text-[13px] text-muted">
          Skickas dropen hem i flera paket? Lägg till ett paket per försändelse och kryssa i vilka plagg som ligger i det. Paketets frakt och tull fördelas då bara på de plaggen.
        </p>
      )}
      {parcels.map((p) => (
        <ParcelCard key={p.id} drop={drop} parcel={p} landed={landed} picking={picking === p.id} onPick={(v) => setPicking(v ? p.id : null)} />
      ))}
      {parcels.length > 0 && (
        <p className="m-0 px-1 text-[12px] text-muted">
          {loose.length ? `${loose.length} plagg ligger inte i något paket. De får dropens frakt och tull ovan.` : 'Alla plagg ligger i ett paket.'}
        </p>
      )}
      <button
        type="button"
        className="btn btn-soft min-h-[48px] w-full gap-2"
        onClick={async () => {
          const id = await addParcel(drop.id);
          if (id) setPicking(id);
        }}
      >
        <Plus size={18} aria-hidden /> Nytt paket
      </button>
    </Section>
  );
}

function ParcelCard({ drop, parcel: p, landed, picking, onPick }: { drop: Drop; parcel: Parcel; landed: LandedItem[]; picking: boolean; onPick: (v: boolean) => void }) {
  const mine = landed.filter((l) => l.item.packageId === p.id);
  const weight = mine.reduce((s, l) => s + l.item.weightKg, 0);
  const up = (patch: Partial<Omit<Parcel, 'id'>>) => void updateParcel(drop.id, p.id, patch);
  return (
    <Card className="flex flex-col gap-3" >
      <div className="flex items-center gap-2">
        <Package size={20} aria-hidden className="shrink-0 text-accent" />
        <div className="min-w-0 flex-1">
          <TextInput value={p.name} onCommit={(v) => up({ name: v.trim() || p.name })} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Frakt" hint="fördelas på vikt">
          <MoneyInput value={p.shipping} onCommit={(v) => up({ shipping: v })} />
        </Field>
        <Field label="Tull och importmoms" hint="fördelas på inköpsvärde">
          <MoneyInput value={p.customs} onCommit={(v) => up({ customs: v })} />
        </Field>
        {p.shipping > 0 && (
          <Field label="Frakt betald">
            <input type="date" className="field" value={p.shippingDate ?? ''} onChange={(e) => e.target.value && up({ shippingDate: e.target.value })} />
          </Field>
        )}
        {p.customs > 0 && (
          <Field label="Tull betald">
            <input type="date" className="field" value={p.customsDate ?? ''} onChange={(e) => e.target.value && up({ customsDate: e.target.value })} />
          </Field>
        )}
      </div>
      <div className="text-[13px] text-muted">
        {mine.length} plagg · {weight.toLocaleString('sv-SE', { maximumFractionDigits: 2 })} kg
        {mine.length > 0 && (p.shipping > 0 || p.customs > 0) && ` · ${kr(Math.round((p.shipping + p.customs) / mine.length))} per plagg i snitt`}
        {mine.length === 0 && (p.shipping > 0 || p.customs > 0) && ' · inga plagg ikryssade, kostnaden fördelas på hela dropen tills du kryssar i'}
      </div>
      {picking ? (
        <Picker drop={drop} parcel={p} landed={landed} onDone={() => onPick(false)} />
      ) : (
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary flex-1" onClick={() => onPick(true)}>
            Välj plagg ({mine.length})
          </button>
          <ConfirmButton label="Ta bort" confirmLabel="Ta bort paketet?" className="flex-1" onConfirm={() => void deleteParcel(drop.id, p.id)} />
        </div>
      )}
    </Card>
  );
}

function Picker({ drop, parcel: p, landed, onDone }: { drop: Drop; parcel: Parcel; landed: LandedItem[]; onDone: () => void }) {
  const [sel, setSel] = useState<Set<string>>(() => new Set(landed.filter((l) => l.item.packageId === p.id).map((l) => l.item.id)));
  const parcels = parcelsOf(drop);
  const other = (id?: string | null) => parcels.find((x) => x.id === id && x.id !== p.id);
  const free = landed.filter((l) => !other(l.item.packageId));
  const toggle = (id: string) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-[13px]">
        <span className="font-medium">Kryssa i plaggen i {p.name}</span>
        <span className="flex gap-3">
          <button type="button" className="text-accent underline-offset-2 hover:underline" onClick={() => setSel(new Set([...sel, ...free.map((l) => l.item.id)]))}>
            Alla lediga
          </button>
          <button type="button" className="text-accent underline-offset-2 hover:underline" onClick={() => setSel(new Set())}>
            Inga
          </button>
        </span>
      </div>
      <ul className="m-0 flex max-h-[420px] list-none flex-col overflow-y-auto rounded-xl border border-line-2 p-0">
        {landed.map((l) => {
          const o = other(l.item.packageId);
          const on = sel.has(l.item.id);
          return (
            <li key={l.item.id} className="border-t border-line-2 first:border-t-0">
              <label className="flex min-h-[56px] cursor-pointer items-center gap-3 px-3 py-2">
                <input type="checkbox" className="h-5 w-5 shrink-0" checked={on} onChange={() => toggle(l.item.id)} />
                <ItemThumb item={l.item} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium">{l.item.name}</span>
                  <span className="block truncate text-[12px] text-muted">
                    {[l.item.productId, l.item.weightKg ? `${l.item.weightKg.toLocaleString('sv-SE')} kg` : 'vikt saknas', o && (on ? `flyttas från ${o.name}` : `i ${o.name}`)].filter(Boolean).join(' · ')}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn btn-primary flex-1"
          onClick={async () => {
            if (await setParcelItems(drop.id, p.id, [...sel])) onDone();
          }}
        >
          Spara {sel.size} plagg
        </button>
        <button type="button" className="btn btn-soft flex-1" onClick={onDone}>
          Avbryt
        </button>
      </div>
    </div>
  );
}
