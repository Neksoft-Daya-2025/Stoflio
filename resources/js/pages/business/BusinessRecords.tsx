import RecordAction from './RecordAction';
import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { Plus, Package, Search, Truck, Users } from 'lucide-react';
import { PageTemplate } from '@/components/page-template';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import BusinessNav from './BusinessNav';

const label = (value: unknown) => String(value ?? '').replaceAll('_', ' ').replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase());
const money = (value: unknown) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)) ? new Intl.NumberFormat('en-NL', { style: 'currency', currency: 'EUR' }).format(Number(value)) : '—';
const date = (value: unknown) => {
    if (!value) return '—';
    const raw = String(value); const parsed = new Date(raw.slice(0, 10) + 'T12:00:00');
    return Number.isNaN(parsed.getTime()) ? raw : new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(parsed);
};
const config = {
    supplier: { title: 'Suppliers', description: 'Supplier contacts and business details in one place.', action: 'supplier', button: 'Add supplier', icon: Users, headers: ['Supplier', 'Contact', 'Phone', 'VAT number', 'Actions'], columns: 'xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1.3fr)_minmax(0,1fr)_7rem_5rem]' },
    purchase: { title: 'Purchases', description: 'Review supplier purchases, received stock and purchase references.', action: 'purchase', button: 'Record purchase', icon: Truck, headers: ['Purchase / Product', 'Supplier', 'Received', 'Status', 'Total', 'Actions'], columns: 'xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_7.5rem_7rem_7rem_5rem]' },
    'stock-movement': { title: 'Stock history', description: 'Trace stock received, sold and adjusted for your products.', action: 'stock-adjustment', button: 'Adjust stock', icon: Package, headers: ['Product / Reference', 'Movement', 'Quantity', 'Balance after', 'Date', 'Actions'], columns: 'xl:grid-cols-[minmax(0,1.7fr)_7rem_6rem_7rem_7.5rem_5rem]' },
};
type RecordType = keyof typeof config;
type Row = { id: number; reference: string; data: Record<string, any> };
type Documents = { data: Row[]; total: number; from: number | null; to: number | null; links: { url: string | null; label: string; active: boolean }[] };
function Cell({ title, children, wide = false }: { title: string; children: React.ReactNode; wide?: boolean }) {
    const numeric = ['Total', 'Quantity', 'Balance after'].includes(title);
    return <div className={wide ? "col-span-2 min-w-0 xl:col-span-1" : numeric ? "min-w-0 xl:text-right" : "min-w-0"}><dt className="mb-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground xl:sr-only">{title}</dt><dd className="break-words text-sm">{children}</dd></div>;
}
function Status({ value }: { value: unknown }) {
    const text = value === true || value === 1 ? 'Active' : value === false || value === 0 ? 'Inactive' : value ? label(value) : 'Not recorded';
    return <Badge variant="outline" className="max-w-full gap-1.5 whitespace-normal rounded-full bg-muted/40 px-2.5 py-1 text-xs font-medium"><span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />{text}</Badge>;
}
export default function BusinessRecords({ type, documents, types }: { type: RecordType; documents: Documents; types: string[] }) {
    const [search, setSearch] = useState('');
    const view = config[type]; const Icon = view.icon;
    const records = documents.data.filter(row => Object.values(row.data).filter(value => typeof value === 'string' || typeof value === 'number').join(' ').concat(' ', row.reference).toLowerCase().includes(search.trim().toLowerCase()));
    return <PageTemplate title={view.title} description={view.description} url={`/business/${type}`} noPadding>
        <div className="min-w-0 space-y-5">
            <BusinessNav active={`/business/${type}`} />
            <section className="min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm" aria-label={view.title}>
                <header className="flex flex-col gap-5 border-b px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-500/10"><Icon className="size-5 text-emerald-600" aria-hidden="true" /></span><div><div className="flex items-center gap-2"><h2 className="text-base font-semibold">{type === 'stock-movement' ? 'Stock movements' : 'All ' + view.title.toLowerCase()}</h2><Badge variant="secondary" className="rounded-full tabular-nums">{documents.total}</Badge></div><p className="mt-1 text-xs leading-5 text-muted-foreground">Open a record to view its full details and original reference.</p></div></div>
                    <div className={`grid gap-2 sm:flex sm:flex-wrap ${type === 'purchase' ? 'grid-cols-2' : 'grid-cols-1'}`}>{type === 'purchase' && <Button asChild variant="outline" className="h-11 w-full sm:w-auto"><Link href="/business-actions/purchase-return">Record return</Link></Button>}<Button asChild className="h-11 w-full gap-2 sm:w-auto"><Link href={`/business-actions/${view.action}`}><Plus className="size-4" aria-hidden="true" />{view.button}</Link></Button></div>
                </header>
                <div className="flex flex-col gap-2 border-b bg-muted/20 px-5 py-4 sm:px-6 sm:flex-row sm:items-center sm:justify-between"><div className="relative w-full sm:max-w-sm"><Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" aria-hidden="true" /><Input aria-label="Search records on this page" placeholder="Search this page…" value={search} onChange={event => setSearch(event.target.value)} className="h-10 pl-9" /></div><p className="text-xs text-muted-foreground">{search ? `${records.length} matches on this page` : `${documents.data.length} records on this page`}</p></div>
                <div className={`hidden gap-4 border-b bg-muted/60 px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground xl:grid ${view.columns}`}>{view.headers.map(text => <span key={text} className={text === 'Actions' ? 'text-center' : ['Total', 'Quantity', 'Balance after'].includes(text) ? 'text-right' : ''}>{text}</span>)}</div>
                <div className="divide-y">{records.map(row => {
                    const p = row.data; const reference = p.code || p.receipt_number || p.reference || row.reference;
                    const product = p.product_name || p.name || (p.product_id ? `Product #${p.product_id}` : 'Product not recorded');
                    return <article key={row.id} className="px-4 py-3 transition-colors hover:bg-emerald-500/5 sm:px-6">
                        <dl className={`grid min-w-0 grid-cols-2 items-center gap-x-4 gap-y-3 ${view.columns}`}>
                            {type === 'supplier' ? <>
                                <Cell title="Supplier" wide><Link href={`/business/${type}/${row.id}`} className="font-semibold text-emerald-800 dark:text-emerald-300 hover:underline">{p.company_name || p.name || reference}</Link><p className="mt-1 text-xs text-muted-foreground">{reference}</p></Cell>
                                <Cell title="Contact"><p>{p.contact_person || p.name || '—'}</p><p className="mt-1 text-xs text-muted-foreground">{p.email || 'Email not recorded'}</p></Cell>
                                <Cell title="Phone">{p.phone || '—'}</Cell><Cell title="VAT number">{p.vat_number || '—'}</Cell>
                            </> : type === 'purchase' ? <>
                                <Cell title="Purchase / Product" wide><Link href={`/business/${type}/${row.id}`} className="font-semibold text-emerald-800 dark:text-emerald-300 hover:underline">{reference}</Link><p className="mt-1 text-xs text-muted-foreground">{product}{p.variant_name ? ` · ${p.variant_name}` : ''}</p></Cell>
                                <Cell title="Supplier">{p.supplier_name || (p.supplier_id ? `Supplier #${p.supplier_id}` : '—')}{p.supplier_invoice_number && <p className="mt-1 text-xs text-muted-foreground">Invoice: {p.supplier_invoice_number}</p>}</Cell>
                                <Cell title="Received">{date(p.received_at || p.created_at)}</Cell><Cell title="Status"><Status value={p.status} /></Cell><Cell title="Total"><span className="font-semibold tabular-nums">{money(p.total ?? p.amount)}</span></Cell>
                            </> : <>
                                <Cell title="Product / Reference" wide><Link href={`/business/${type}/${row.id}`} className="font-semibold text-emerald-800 dark:text-emerald-300 hover:underline">{product}</Link><p className="mt-1 text-xs text-muted-foreground">{p.variant_name || reference}</p>{(p.note || p.notes) && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{p.note || p.notes}</p>}</Cell>
                                <Cell title="Movement"><Status value={p.type || p.movement_type} /></Cell><Cell title="Quantity"><span className="font-semibold tabular-nums">{p.quantity ?? '—'}</span></Cell><Cell title="Balance after"><span className="tabular-nums">{p.balance_after ?? '—'}</span></Cell><Cell title="Date">{date(p.created_at || p.entry_date)}</Cell>
                            </>}
                            <div className="col-span-2 flex justify-end border-t border-dashed pt-2 xl:col-span-1 xl:justify-center xl:border-0 xl:pt-0">
                                <dt className="sr-only">Actions</dt>
                                <dd><RecordAction href={`/business/${type}/${row.id}`} label={`View ${label(type)} ${reference}`} /></dd>
                            </div>
                        </dl>
                    </article>;
                })}</div>
                {!records.length && <div className="px-6 py-16 text-center"><Icon className="mx-auto mb-4 size-8 text-muted-foreground" aria-hidden="true" /><h3 className="font-medium">{search ? 'No matching records on this page' : 'No records yet'}</h3><p className="mt-2 text-sm text-muted-foreground">{search ? 'Try another search or clear the search field.' : 'Records will appear here when they are added.'}</p>{search && <Button variant="outline" className="mt-4" onClick={() => setSearch('')}>Clear search</Button>}</div>}
                <footer className="flex flex-col gap-4 border-t px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between"><p className="text-xs text-muted-foreground">{documents.total ? `Showing ${documents.from}–${documents.to} of ${documents.total} records` : '0 records'}</p><nav aria-label="Record pages" className="flex flex-wrap gap-1.5">{documents.links.map((item, index) => { const text = item.label.replace(/&laquo;|&raquo;/g, '').trim(); return item.url ? <Button key={index} asChild size="sm" variant={item.active ? 'default' : 'outline'} className="h-10 min-w-10"><Link href={item.url} aria-current={item.active ? 'page' : undefined}>{text}</Link></Button> : <Button key={index} size="sm" variant="outline" disabled className="h-10">{text}</Button>; })}</nav></footer>
            </section>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end"><label htmlFor="business-record-type" className="text-xs text-muted-foreground">Other business records</label><select id="business-record-type" value={type} onChange={event => router.get(`/business/${event.target.value}`)} className="h-11 min-w-0 rounded-md border border-input bg-background px-3 text-sm sm:w-52">{types.map(item => <option key={item} value={item}>{label(item)}</option>)}</select></div>
        </div>
    </PageTemplate>;
}
