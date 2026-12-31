import { type ReactNode } from 'react';
import { Link } from '@inertiajs/react';
import { Package, Truck, Users, Plus } from 'lucide-react';
import { PageTemplate } from '@/components/page-template';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import BusinessNav from './BusinessNav';

type Kind = 'supplier' | 'purchase' | 'stock-movement';
type Payload = Record<string, any>;
const label = (value: unknown) => String(value ?? '').replaceAll('_', ' ').replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase());
const text = (value: unknown) => value === null || value === undefined || value === '' ? 'Not recorded' : typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);
const money = (value: unknown) => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? 'Not recorded' : new Intl.NumberFormat('en-NL', { style: 'currency', currency: 'EUR' }).format(Number(value));
const date = (value: unknown) => { if (!value) return 'Not recorded'; const raw = String(value); const d = new Date(raw.slice(0, 10) + 'T12:00:00'); return Number.isNaN(d.getTime()) ? raw : new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(d); };
function Field({ name, children }: { name: string; children: ReactNode }) {
    return <div className="min-w-0"><dt className="mb-1.5 text-xs text-muted-foreground">{name}</dt><dd className="whitespace-pre-wrap break-words text-sm font-medium leading-6">{children}</dd></div>;
}
function Panel({ title, children }: { title: string; children: ReactNode }) {
    return <section className="min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm"><h2 className="border-b px-5 py-4 text-sm font-semibold sm:px-6">{title}</h2><div className="p-5 sm:p-6">{children}</div></section>;
}
export default function BusinessRecordDetail({ type, document, related }: { type: Kind; document: { id: number; reference: string; origin?: string; data: Payload }; related: Record<string, { id: number; data: Payload }[]> }) {
    const p = document.data;
    const supplier = type === 'supplier'; const purchase = type === 'purchase';
    const view = supplier ? { title: 'Supplier details', list: 'Suppliers', icon: Users, action: 'supplier', button: 'Add supplier' } : purchase ? { title: 'Purchase details', list: 'Purchases', icon: Truck, action: 'purchase', button: 'Record purchase' } : { title: 'Stock movement details', list: 'Stock history', icon: Package, action: 'stock-adjustment', button: 'Adjust stock' };
    const Icon = view.icon;
    const reference = p.code || p.reference || document.reference;
    const name = supplier ? p.company_name || p.name || 'Supplier' : purchase ? reference : p.product_name || (p.product_id ? `Product #${p.product_id}` : `Movement ${reference}`);
    const product = p.product_name || (p.product_id ? `Product #${p.product_id}` : 'Not recorded');
    const returns = related['purchase-return'] || [];
    const known = new Set(['id', 'code', 'reference', 'company_name', 'name', 'contact_person', 'email', 'phone', 'billing_address', 'vat_number', 'notes', 'note', 'created_at', 'updated_at', 'status', 'quantity', 'unit_cost', 'total', 'amount', 'supplier_name', 'supplier_document_id', 'supplier_id', 'supplier_invoice_number', 'product_name', 'product_id', 'native_product_id', 'variant_name', 'received_at', 'type', 'movement_type', 'balance_after']);
    const extra = Object.entries(p).filter(([key, value]) => !known.has(key) && value !== null && value !== '');
    return <PageTemplate title={view.title} description={supplier ? 'Contact information and business details.' : purchase ? 'Review the purchased product, supplier and recorded costs.' : 'Review this stock change and its recorded balance.'} url={`/business/${type}/${document.id}`} backUrl={`/business/${type}`} noPadding>
        <div className="min-w-0 space-y-5">
            <BusinessNav active={`/business/${type}`} />
            <section className="min-w-0 rounded-xl border bg-card p-5 shadow-sm sm:p-6"><div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-start gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-muted"><Icon className="size-5 text-muted-foreground" aria-hidden="true" /></span><div className="min-w-0"><h2 className="break-words text-lg font-semibold leading-7">{name}</h2><div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{name !== reference && <span className="break-all">Reference: {reference}</span>}{(purchase ? p.status : !supplier ? p.type || p.movement_type : null) && <Badge variant="outline" className="rounded-full">{label(purchase ? p.status : p.type || p.movement_type)}</Badge>}</div></div></div>
                <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap"><Button asChild className="h-11 w-full gap-2 sm:w-auto"><Link href={`/business-actions/${view.action}`}><Plus className="size-4" aria-hidden="true" />{view.button}</Link></Button></div>
            </div></section>
            {!supplier && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">{(purchase ? [['Quantity purchased', text(p.quantity)], ['Unit cost', money(p.unit_cost)], ['Recorded total', money(p.total ?? p.amount)]] : [['Movement quantity', text(p.quantity)], ['Balance after', text(p.balance_after)], ['Movement date', date(p.created_at)]]).map(([key, value], index) => <section key={key} className={`min-w-0 rounded-xl border bg-card p-4 shadow-sm sm:p-5 ${index === 2 ? 'col-span-2 sm:col-span-1' : ''}`}><h2 className="text-xs text-muted-foreground">{key}</h2><p className="mt-3 break-words text-xl font-semibold tabular-nums sm:text-2xl">{value}</p></section>)}</div>}
            <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                <div className="min-w-0 space-y-5">
                    <Panel title={supplier ? 'Contact information' : 'Product details'}><dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">{supplier ? <>
                        <Field name="Company">{text(p.company_name || p.name)}</Field><Field name="Contact person">{text(p.contact_person || p.name)}</Field><Field name="Email">{typeof p.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email) ? <a className="underline underline-offset-4" href={`mailto:${p.email}`}>{p.email}</a> : text(p.email)}</Field><Field name="Phone">{text(p.phone)}</Field>
                    </> : <><Field name="Product">{product}</Field><Field name="Variant">{text(p.variant_name)}</Field><Field name="Product reference">{text(p.product_id)}</Field>{purchase ? <Field name="Received on">{date(p.received_at || p.created_at)}</Field> : <Field name="Movement">{label(p.type || p.movement_type) || 'Not recorded'}</Field>}</>}</dl></Panel>
                    {purchase && <Panel title="Supplier information"><dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2"><Field name="Supplier">{p.supplier_document_id ? <Link className="underline underline-offset-4" href={`/business/supplier/${p.supplier_document_id}`}>{text(p.supplier_name)}</Link> : text(p.supplier_name || (p.supplier_id ? `Supplier #${p.supplier_id}` : null))}</Field><Field name="Supplier invoice">{text(p.supplier_invoice_number)}</Field></dl></Panel>}
                    <Panel title="Notes"><p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground">{p.notes || p.note || 'No notes recorded.'}</p></Panel>
                </div>
                <div className="min-w-0 space-y-5">
                    {supplier && <Panel title="Business information"><dl className="space-y-5"><Field name="VAT number">{text(p.vat_number)}</Field><Field name="Billing address">{text(p.billing_address)}</Field>{p.status && <Field name="Status">{label(p.status)}</Field>}</dl></Panel>}
                    <Panel title="Record information"><dl className="space-y-5"><Field name="Reference">{text(reference)}</Field><Field name="Created">{date(p.created_at)}</Field><Field name="Last updated">{date(p.updated_at)}</Field>{document.origin && <Field name="Source">{label(document.origin)}</Field>}</dl></Panel>
                </div>
            </div>
            {purchase && <Panel title={`Purchase returns (${returns.length})`}>{returns.length ? <div className="divide-y">{returns.map(row => <article key={row.id} className="py-4 first:pt-0 last:pb-0"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-semibold">Return {row.data.code || row.data.reference || row.id}</h3><Button asChild size="sm" variant="outline" className="h-10"><Link href={`/business/purchase-return/${row.id}`}>View return</Link></Button></div><dl className="grid grid-cols-2 gap-4 sm:grid-cols-3"><Field name="Quantity">{text(row.data.quantity)}</Field><Field name="Recorded total">{money(row.data.total ?? row.data.amount)}</Field><Field name="Returned on">{date(row.data.returned_at || row.data.created_at)}</Field><div className="col-span-2 sm:col-span-3"><Field name="Reason">{text(row.data.reason)}</Field></div></dl></article>)}</div> : <p className="text-sm text-muted-foreground">No returns recorded for this purchase.</p>}</Panel>}
            {extra.length > 0 && <details className="rounded-xl border bg-card p-5 sm:p-6"><summary className="cursor-pointer text-sm font-medium">Additional record details</summary><dl className="mt-5 grid gap-5 sm:grid-cols-2">{extra.map(([key, value]) => <Field key={key} name={label(key)}>{text(value)}</Field>)}</dl></details>}
        </div>
    </PageTemplate>;
}
