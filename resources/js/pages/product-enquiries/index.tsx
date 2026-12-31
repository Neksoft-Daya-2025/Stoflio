import { Link, router } from '@inertiajs/react';
import { PageTemplate } from '@/components/page-template';
export default function ProductEnquiries({ enquiries }: any) {
 return <PageTemplate title="Product enquiries" description="Customer enquiries for your current store. Email status shows whether the mail server accepted the notification." url="/product-enquiries">
  <div className="space-y-4">
   <Link href="/settings/email" className="inline-block underline">Configure SMTP email</Link>
   {enquiries.data.length === 0 && <p className="rounded border p-6">No product enquiries yet.</p>}
   {enquiries.data.map((e: any) => <article key={e.id} className="space-y-3 rounded-lg border bg-card p-5 break-words">
    <div className="flex flex-wrap justify-between gap-2"><h2 className="font-semibold">#{e.id} · {e.product_name}</h2><span className="text-sm">{new Date(e.created_at).toLocaleString()}</span></div>
    <a className="underline" href={e.product_url} target="_blank" rel="noreferrer">Open product</a><p className="text-sm break-all">{e.product_url}</p>
    <dl>{Object.entries(e.selected_options).map(([name,value])=><div key={name}><dt className="inline font-medium">{name}: </dt><dd className="inline">{String(value)}</dd></div>)}</dl>
    <p>{e.name} · <a className="underline" href={`mailto:${e.email}`}>{e.email}</a>{e.phone && ` · ${e.phone}`}{e.company && ` · ${e.company}`}</p>
    <p className="whitespace-pre-wrap">{e.message}</p>
    <p className="text-sm">Notification to {e.recipient}: <strong>{e.email_status === 'sent' ? 'Accepted by mail server' : e.email_status === 'failed' ? 'Failed — enquiry remains saved here' : 'Pending'}</strong></p>
    {e.email_status === 'failed' && <button className="rounded border px-4 py-2" onClick={()=>router.post(`/product-enquiries/${e.id}/retry`)}>Retry email</button>}
   </article>)}
   <nav aria-label="Enquiry pages" className="flex flex-wrap gap-3">{enquiries.links.filter((l:any)=>l.url).map((l:any)=><Link key={l.label} href={l.url} className={l.active?'font-bold underline':''}>{l.label.replace(/&laquo;/g,'').replace(/&raquo;/g,'')}</Link>)}</nav>
  </div>
 </PageTemplate>;
}
