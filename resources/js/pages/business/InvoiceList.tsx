import { Link, router } from '@inertiajs/react';
import { CircleDollarSign, Download, Eye, FileText, Pencil } from 'lucide-react';
import { PageTemplate } from '@/components/page-template';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface InvoiceRow {
    id: number;
    data: {
        code?: string;
        customer_name?: string;
        customer_email?: string;
        created_at?: string;
        status?: string;
        amount?: string | number;
    };
}

interface InvoicePage {
    data: InvoiceRow[];
    total: number;
    from: number | null;
    to: number | null;
    links: { url: string | null; label: string; active: boolean }[];
}

const columns = 'xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.65fr)_7rem_7rem_7rem_11.25rem]';
const money = new Intl.NumberFormat('en-NL', { style: 'currency', currency: 'EUR' });
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const titleCase = (text: string) => text.replaceAll('-', ' ').replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase());

function invoiceDate(value?: string) {
    if (!value) return 'Not recorded';
    const date = new Date(`${value.slice(0, 10)}T12:00:00`);
    return Number.isNaN(date.getTime()) ? value : dateFormat.format(date);
}

function InvoiceStatus({ status }: { status?: string }) {
    const style = status === 'completed' || status === 'paid'
        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
        : status === 'pending'
            ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200'
            : 'border-border bg-muted text-muted-foreground';
    return <Badge variant="outline" className={`max-w-full gap-1.5 whitespace-normal rounded-full px-2.5 py-1 text-left leading-4 ${style}`}>
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
        {status ? titleCase(status) : 'Not recorded'}
    </Badge>;
}

export default function InvoiceList({ documents, types }: { documents: InvoicePage; types: string[] }) {
    return <PageTemplate title="Invoices" description="View, download and manage your invoices." url="/business/invoice" noPadding>
        <div className="min-w-0 space-y-5">
            <nav aria-label="Business navigation" className="flex flex-wrap gap-1 border-b pb-3">
                {[
                    ['Invoices', '/business/invoice'], ['Suppliers', '/business/supplier'],
                    ['Purchases', '/business/purchase'], ['Stock history', '/business/stock-movement'],
                    ['Accounting', '/business-accounting'],
                ].map(([name, href]) => <Button key={href} asChild size="sm" variant={name === 'Invoices' ? 'secondary' : 'ghost'} className="h-10">
                    <Link href={href} aria-current={name === 'Invoices' ? 'page' : undefined}>{name}</Link>
                </Button>)}
            </nav>

            <section aria-labelledby="invoice-list-title" className="min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
                <div className="flex flex-col gap-4 border-b px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground"><FileText aria-hidden="true" className="size-5" /></span>
                        <div>
                            <div className="flex items-center gap-2"><h2 id="invoice-list-title" className="text-base font-semibold">All invoices</h2><Badge variant="secondary" className="rounded-full tabular-nums">{documents.total}</Badge></div>
                            <p className="mt-1 text-xs text-muted-foreground">Track payments and manage invoice details.</p>
                        </div>
                    </div>
                    <Button asChild className="h-11 w-full gap-2 lg:w-auto"><Link href="/business-actions/invoice-payment"><CircleDollarSign aria-hidden="true" className="size-4" />Record payment</Link></Button>
                </div>

                <div aria-hidden="true" className={`hidden gap-4 border-b bg-muted/60 px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground xl:grid ${columns}`}>
                    <span>Invoice number</span><span>Customer</span><span>Date</span><span>Status</span><span className="text-right">Amount</span><span className="text-center">Actions</span>
                </div>

                {documents.data.length ? <ul className="divide-y">
                    {documents.data.map(({ id, data: invoice }) => {
                        const code = invoice.code || 'Not assigned';
                        const customer = invoice.customer_name || invoice.customer_email || 'Customer not recorded';
                        return <li key={id} className="transition-colors hover:bg-emerald-500/5">
                            <dl aria-label={`Invoice ${code}`} className={`grid min-w-0 grid-cols-2 items-start gap-x-4 gap-y-3 px-4 py-4 sm:px-6 xl:items-center xl:py-3 ${columns}`}>
                                <div className="order-1 min-w-0 xl:order-none">
                                    <dt className="sr-only">Invoice number</dt><dd><Link href={`/business/invoice/${id}`} className="block truncate text-sm font-semibold text-emerald-800 dark:text-emerald-300 underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" title={code}>{code}</Link></dd>
                                </div>
                                <div className="order-3 col-span-2 min-w-0 xl:order-none xl:col-span-1">
                                    <dt className="sr-only">Customer</dt><dd><p className="truncate text-sm font-medium" title={customer}>{customer}</p>{invoice.customer_email && invoice.customer_email !== customer && <p className="mt-1 truncate text-xs text-muted-foreground" title={invoice.customer_email}>{invoice.customer_email}</p>}</dd>
                                </div>
                                <div className="order-4 min-w-0 xl:order-none">
                                    <dt className="mb-1 text-xs text-muted-foreground xl:sr-only">Date</dt><dd className="text-sm text-muted-foreground">{invoiceDate(invoice.created_at)}</dd>
                                </div>
                                <div className="order-2 text-right xl:order-none xl:text-left">
                                    <dt className="sr-only">Status</dt><dd><InvoiceStatus status={invoice.status} /></dd>
                                </div>
                                <div className="order-5 min-w-0 text-right xl:order-none">
                                    <dt className="mb-1 text-xs text-muted-foreground xl:sr-only">Amount</dt><dd className="break-words text-sm font-semibold tabular-nums">{invoice.amount == null ? '—' : money.format(Number(invoice.amount))}</dd>
                                </div>
                                <div className="order-6 col-span-2 xl:order-none xl:col-span-1">
                                    <dt className="sr-only">Invoice actions</dt><dd className="flex items-center justify-between gap-1.5 border-t border-dashed pt-3 sm:justify-end xl:justify-center xl:border-0 xl:pt-0">
                                        <Button asChild variant="outline" size="icon" className="size-11 shrink-0 rounded-lg shadow-none xl:size-9 text-sky-700 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950"><Link href={`/business/invoice/${id}`} title="View invoice" aria-label={`View invoice ${code}`}><Eye aria-hidden="true" className="size-4" /></Link></Button>
                                        <Button asChild variant="outline" size="icon" className="size-11 shrink-0 rounded-lg shadow-none xl:size-9 text-slate-700 hover:bg-muted dark:text-slate-200"><Link href={`/business-workflows/${id}`} title="Edit invoice" aria-label={`Edit invoice ${code}`}><Pencil aria-hidden="true" className="size-4" /></Link></Button>
                                        <Button asChild variant="outline" size="icon" className="size-11 shrink-0 rounded-lg shadow-none xl:size-9 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950"><Link href={`/business-actions/invoice-payment?invoice_id=${id}`} title="Record payment" aria-label={`Record payment for invoice ${code}`}><CircleDollarSign aria-hidden="true" className="size-4" /></Link></Button>
                                        <a className="rounded border px-2 py-1 text-sm" href={`/business/invoice/${id}/share`}>WhatsApp</a>
<Button asChild size="icon" className="size-11 shrink-0 rounded-lg shadow-none xl:size-9 bg-emerald-700 text-white hover:bg-emerald-800"><a href={`/business/invoice/${id}/download`} title="Download PDF" aria-label={`Download invoice ${code} as PDF`}><Download aria-hidden="true" className="size-4" /></a></Button>
                                    </dd>
                                </div>
                            </dl>
                        </li>;
                    })}
                </ul> : <div className="px-6 py-16 text-center"><FileText aria-hidden="true" className="mx-auto mb-4 size-9 text-muted-foreground" /><h3 className="font-semibold">No invoices yet</h3><p className="mt-2 text-sm text-muted-foreground">Your invoices will appear here.</p></div>}

                <div className="flex flex-col gap-4 border-t bg-muted/10 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                    <p className="text-xs text-muted-foreground">{documents.total ? <>Showing <span className="font-medium text-foreground">{documents.from}–{documents.to}</span> of <span className="font-medium text-foreground">{documents.total}</span> invoices</> : '0 invoices'}</p>
                    <nav aria-label="Invoice pages" className="flex flex-wrap gap-1.5">{documents.links.map((link, index) => {
                        const text = link.label.replace(/&laquo;|&raquo;/g, '').trim();
                        return link.url ? <Button key={index} asChild size="sm" variant={link.active ? 'default' : 'outline'} className="h-10 min-w-10 px-3"><Link href={link.url} aria-current={link.active ? 'page' : undefined} aria-label={/^\d+$/.test(text) ? `Page ${text}` : text}>{text}</Link></Button> : <Button key={index} disabled size="sm" variant="outline" className="h-10 min-w-10 px-3">{text}</Button>;
                    })}</nav>
                </div>
            </section>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                <label htmlFor="invoice-business-records" className="text-xs text-muted-foreground">Other business records</label>
                <select id="invoice-business-records" value="invoice" onChange={e => router.get(`/business/${e.target.value}`)} className="h-11 min-w-0 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-52">{types.map(type => <option key={type} value={type}>{titleCase(type)}</option>)}</select>
            </div>
        </div>
    </PageTemplate>;
}
