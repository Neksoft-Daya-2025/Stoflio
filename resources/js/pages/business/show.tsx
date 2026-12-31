import { FaWhatsapp } from 'react-icons/fa';
import { useRef as useInvoiceFrameRef } from 'react';
import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { CircleDollarSign, Download, Pencil, Printer } from 'lucide-react';
import { invoicePresentation } from '@/utils/invoice-presentation';
import BusinessRecordDetail from './BusinessRecordDetail';
import InvoicePreview from './InvoicePreview';
const money = (n: any) => new Intl.NumberFormat('en-NL', { style: 'currency', currency: 'EUR' }).format(Number(n) || 0);
export default function BusinessDocument({ type, document, related, store, registerSummary, invoiceHtml }: any) {
    const invoiceFrame = useInvoiceFrameRef<HTMLIFrameElement>(null);
    if (['supplier', 'purchase', 'stock-movement'].includes(type)) return <BusinessRecordDetail type={type} document={document} related={related} />;
    const p = document.data;
    const invoice = type === 'invoice' ? invoicePresentation(p, related['invoice-item'] || []) : null;
    return (
        <PageTemplate
            title={`${type.replaceAll('-', ' ')} · ${p.code || p.reference || document.reference}`}
            url={`/business/${type}/${document.id}`}
            backUrl={`/business/${type}`}
        >
            {['faq', 'faq-category', 'testimonial', 'gallery', 'gallery-content', 'brand', 'tag', 'vendor', 'vendor-profile', 'contact'].includes(
                type,
            ) && (
                <a className="underline" href={`/business-content/${type}/${document.id}`}>
                    Edit {type} / manage workflow
                </a>
            )}
            {type === 'sale-edit' && p.replacement_document_id && (
                <a className="underline" href={`/business/invoice/${p.replacement_document_id}`}>
                    Open replacement invoice
                </a>
            )}
            {registerSummary && (
                <section className="space-y-2 rounded border p-5">
                    <h2 className="font-semibold">Register cash summary</h2>
                    {Object.entries(registerSummary)
                        .filter(([k]) => k !== 'transactions')
                        .map(([k, v]) => (
                            <p key={k}>
                                {k}: {String(v ?? 'Not counted')}
                            </p>
                        ))}
                    {registerSummary.transactions.map((t: any, n: number) => (
                        <p key={n}>
                            {t.type} · {t.reference} · €{t.amount}
                        </p>
                    ))}
                </section>
            )}
            {type === 'refund' ? (
                <>
                    <button className="rounded border px-4 py-2 print:hidden" onClick={() => window.print()}>
                        Print credit note / Save PDF
                    </button>
                    <article className="space-y-5 rounded border bg-white p-6 text-black">
                        <h2 className="text-2xl">Credit note {p.code}</h2>
                        <p>
                            {store.name} · {p.date}
                        </p>
                        <p>
                            Original invoice reference: {p.invoice_id} · Order {p.native_order_id}
                        </p>
                        <p>{p.reason}</p>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr>
                                        {['Product', 'Quantity', 'Net', 'VAT', 'Restocked'].map((v) => (
                                            <th className="border-b p-2" key={v}>
                                                {v}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {(p.lines || []).map((l: any, n: number) => (
                                        <tr key={n}>
                                            <td className="border-b p-2">
                                                {l.name || `Order item ${l.order_item_id}`} {l.variant}
                                            </td>
                                            <td className="border-b p-2">{l.quantity}</td>
                                            <td className="border-b p-2">{money(l.net)}</td>
                                            <td className="border-b p-2">{money(l.tax)}</td>
                                            <td className="border-b p-2">{l.restock ? 'Yes' : 'No'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p>Total credit: {money(p.amount)}</p>
                        <p>
                            Cash/card/bank refund recorded: {money(p.cash_amount)} · Receivable reduced: {money(p.credit_amount)} · Funds transferred
                            to replacement: {money(p.transferred_amount)}
                        </p>
                        <p className="text-sm">This credit note records the adjustment. No external payment is initiated by printing it.</p>
                    </article>
                </>
            ) : type === 'invoice' ? (
                <>
                    <div role="group" aria-label="Invoice actions" className="mb-5 flex items-center gap-2 overflow-x-auto pb-1 whitespace-nowrap print:hidden">
                        <Button asChild size="lg">
                            <a href={`/business-workflows/${document.id}`} title="Edit sale, manage returns and reverse payments">
                                <Pencil aria-hidden="true" /> Manage sale
                            </a>
                        </Button>
                        <Button asChild variant="outline" size="lg">
                            <a href={`/business-actions/invoice-payment?invoice_id=${document.id}`}>
                                <CircleDollarSign aria-hidden="true" /> Record payment
                            </a>
                        </Button>
                        <Button asChild variant="outline"><a href={`/business/invoice/${document.id}/share`}><FaWhatsapp aria-hidden="true" className="text-emerald-700" /> Share on WhatsApp</a></Button>
<Button asChild variant="outline" size="lg">
                            <a href={`/business/invoice/${document.id}/download`}>
                                <Download aria-hidden="true" /> Download PDF
                            </a>
                        </Button>
                        <Button type="button" variant="outline" size="lg" onClick={() => invoiceHtml ? invoiceFrame.current?.contentWindow?.print() : window.print()}>
                                <Printer aria-hidden="true" /> Print invoice
                            </Button>
                    </div>
                    {invoice?.needsReview && (
                        <p role="status" className="rounded border p-4 print:hidden">
                            Invoice needs review: line subtotal difference {money(invoice.lineDifference)}; invoice total difference{' '}
                            {money(invoice.totalDifference)}. Subtotal + VAT + shipping + payment fee − discount is checked against the saved total.
                            Saved amounts are unchanged.
                        </p>
                    )}
                    {invoiceHtml ? (
                        <InvoicePreview html={invoiceHtml} number={p.code} frame={invoiceFrame} />
                    ) : (
                        <article className="space-y-6 rounded border bg-white p-6 text-black md:p-10 print:border-0 print:p-0">
                            <div className="flex flex-wrap justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-semibold">{store.name}</h2>
                                    <p>{document.origin === 'native' ? 'Invoice' : 'Original invoice'}</p>
                                </div>
                                <div>
                                    <h2 className="text-2xl">{p.code}</h2>
                                    <p>{p.created_at}</p>
                                    <p>Status: {p.status || 'Not recorded'}</p>
                                </div>
                            </div>
                            <div>
                                <h3 className="font-semibold">Bill to</h3>
                                {[
                                    p.customer_name,
                                    p.customer_email,
                                    p.customer_phone,
                                    p.customer_address,
                                    p.customer_zip_code,
                                    p.customer_city,
                                    p.customer_country,
                                    p.customer_tax_id,
                                ]
                                    .filter(Boolean)
                                    .map((x: any, n: number) => (
                                        <p key={n}>{x}</p>
                                    ))}
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr>
                                            {['Description', 'Qty', 'Unit price (excl. VAT)', 'Line total (excl. VAT)'].map((x) => (
                                                <th key={x} className="border-b p-2">
                                                    {x}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(invoice?.lines || []).map((i: any) => (
                                            <tr key={i.id}>
                                                <td className="border-b p-2">
                                                    {i.data.name}
                                                    {i.data.description && <p className="text-xs">{i.data.description}</p>}
                                                </td>
                                                <td className="border-b p-2">{i.data.qty}</td>
                                                <td className="border-b p-2">{money(i.data.price)}</td>
                                                <td className="border-b p-2">{money(i.net)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <dl className="ml-auto max-w-sm space-y-2">
                                {[
                                    ['Subtotal', p.sub_total],
                                    ['VAT', p.tax_amount],
                                    ['Shipping', p.shipping_amount],
                                    ['Payment fee', p.payment_fee],
                                    ['Discount', p.discount_amount],
                                    ['Total', p.amount],
                                ].map(([k, v]) => (
                                    <div key={String(k)} className="flex justify-between gap-8">
                                        <dt>{k}</dt>
                                        <dd>{money(v)}</dd>
                                    </div>
                                ))}
                            </dl>
                            {p.description && <p className="whitespace-pre-wrap">{p.description}</p>}
                            <p className="text-sm">
                                Invoice number: {p.code || 'Not assigned'}. No new payment is requested by viewing or printing this record.
                            </p>
                        </article>
                    )}
                </>
            ) : (
                <dl className="divide-y rounded border">
                    {Object.entries(p).map(([k, v]) => (
                        <div key={k} className="grid gap-2 p-4 md:grid-cols-[220px_minmax(0,1fr)]">
                            <dt className="font-medium">{k.replaceAll('_', ' ')}</dt>
                            <dd className="min-w-0 break-words whitespace-pre-wrap">
                                {typeof v === 'object' ? JSON.stringify(v, null, 2) : String(v ?? 'â€”')}
                            </dd>
                        </div>
                    ))}
                </dl>
            )}
            {type !== 'invoice' &&
                Object.entries(related).map(([kind, rows]: any) => (
                    <section key={kind}>
                        <h2 className="mb-3 text-lg font-semibold">{kind.replaceAll('-', ' ')}</h2>
                        <div className="space-y-3">
                            {rows.map((r: any) => (
                                <pre key={r.id} className="rounded border p-4 text-sm break-words whitespace-pre-wrap">
                                    {JSON.stringify(r.data, null, 2)}
                                </pre>
                            ))}
                        </div>
                    </section>
                ))}
        </PageTemplate>
    );
}
