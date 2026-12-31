import { Link, router } from '@inertiajs/react';
import { PageTemplate } from '@/components/page-template';
export default function BusinessRecords({ tables,selectedTable,records,batch }:any){
 return <PageTemplate title="Imported business records" description="Original history preserved for this store, with links to native Stoflio records where migrated." url="/business-records">
  {!batch?<p>No original-system archive has been imported for this store.</p>:<>
   <div className="rounded border bg-card p-4 space-y-2"><p>{batch.table_count} source tables · {batch.row_count} preserved rows · captured {new Date(batch.captured_at).toLocaleString()}</p><p>Stage: <strong>{batch.status.replaceAll('_',' ')}</strong>. Historical archive access does not mean every original workflow is available yet.</p><p className="text-sm">Invoice, order, POS and accounting records overlap. Do not add their totals together. Original-source records below are preserved history.</p></div>
   <label className="grid gap-2 max-w-xl">Record type<select className="rounded border p-3 bg-background" value={selectedTable} onChange={e=>router.get('/business-records',{table:e.target.value})}>{tables.map((t:any)=><option key={t.name} value={t.name}>{t.label} ({t.count})</option>)}</select></label>
   <div className="overflow-x-auto rounded border"><table className="w-full text-left text-sm"><thead><tr>{['Original ID','Record','Status','Date','Native record'].map(h=><th key={h} className="p-3 border-b">{h}</th>)}</tr></thead><tbody>{records?.data.map((r:any)=><tr key={r.id}><td className="p-3 border-b">{r.source_id}</td><td className="p-3 border-b"><Link className="underline" href={`/business-records/${r.id}`}>{String(r.label)}</Link></td><td className="p-3 border-b">{r.status||'—'}</td><td className="p-3 border-b whitespace-nowrap">{r.date||'—'}</td><td className="p-3 border-b">{r.native_id?`Mapped #${r.native_id}`:'Preserved source record'}</td></tr>)}</tbody></table>{!records?.data.length&&<p className="p-4">No source records in this category.</p>}</div>
   <nav aria-label="Imported record pages" className="flex flex-wrap gap-3">{records?.links.filter((l:any)=>l.url).map((l:any)=><Link key={l.label} href={l.url} className={l.active?'font-bold underline':''}>{l.label.replace(/&laquo;|&raquo;/g,'')}</Link>)}</nav>
  </>}
 </PageTemplate>;
}
