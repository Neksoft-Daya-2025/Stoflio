import { router } from '@inertiajs/react';
import { useState } from 'react';

export const defaults = { arrivals: false, best: false, edit: false, ready: false, position: 100 };
type Picks = typeof defaults;
const labels = { arrivals: 'New Arrivals', best: 'Best Sellers', edit: 'Collector’s Edit', ready: 'Ready to Ship' };

export function PicksFields({ value, change, compact = false }: { value: Picks; change: (next: Picks) => void; compact?: boolean }) {
  return <div className={compact ? 'bs-picks bs-picks-row' : 'bs-picks space-y-3 border-t pt-4'}>
    {!compact && <h3 className="text-sm font-semibold">Homepage sections</h3>}
    {(Object.keys(labels) as (keyof typeof labels)[]).map(key =>
      <label key={key} className="flex cursor-pointer items-center gap-2 whitespace-nowrap text-xs">
        <input type="checkbox" className="size-4 rounded accent-emerald-700" checked={!!value[key]} onChange={e => change({...value, [key]: e.target.checked})} />
        {labels[key]}
      </label>)}
    {!compact && <label className="block text-sm">Display order
      <input className="mt-1 block w-full rounded-md border bg-transparent p-2" type="number" min="1" max="9999" required value={value.position || ''} onChange={e => change({...value, position:Number(e.target.value)})}/>
      <span className="text-xs text-muted-foreground">Lower numbers appear first in all selected sections. Only active products are shown. Ready to Ship also requires stock.</span>
    </label>}
  </div>
}

export function QuickPicks({ row }: { row: any }) {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState(false);
  return <fieldset disabled={busy} onClick={e=>e.stopPropagation()} className="py-1 disabled:opacity-60">
    <PicksFields compact value={row.homepage_sections ?? defaults} change={next=>{
      setBusy(true); setError(false);
      router.patch(route('products.homepage',row.id),{homepage_sections:next},{
        preserveScroll:true, preserveState:true, onError:()=>setError(true), onFinish:()=>setBusy(false)
      });
    }}/>
    {error && <span role="alert" className="text-xs text-red-600">Could not save. Try again.</span>}
  </fieldset>
}
