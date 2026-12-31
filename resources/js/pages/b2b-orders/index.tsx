import { PageTemplate } from '@/components/page-template';
import { Link, router } from '@inertiajs/react';
export default function B2BOrders({ orders }: any) {
    return (
        <PageTemplate
            title="B2B orders"
            description="Business customer orders awaiting your confirmation. Accepting an order here does not collect payment or create an invoice."
            url="/b2b-orders"
        >
            <div className="space-y-5">
                {!orders.data.length && <p className="rounded-lg border p-6">No B2B orders yet.</p>}
                {orders.data.map((order: any) => (
                    <article className="bg-card space-y-4 rounded-lg border p-5 break-words" key={order.id}>
                        <div className="flex flex-wrap justify-between gap-3">
                            <div>
                                <h2 className="font-semibold">{order.business.company}</h2>
                                <p className="text-muted-foreground text-xs">
                                    {order.reference} · {new Date(order.created_at).toLocaleString()}
                                </p>
                            </div>
                            <label className="text-sm">
                                Order status
                                <select
                                    className="bg-background ml-3 rounded border p-2"
                                    value={order.status}
                                    onChange={(e) =>
                                        router.post(`/b2b-orders/${order.id}/status`, { status: e.target.value }, { preserveScroll: true })
                                    }
                                >
                                    <option value="pending">Pending confirmation</option>
                                    <option value="accepted">Accepted</option>
                                    <option value="declined">Declined</option>
                                </select>
                            </label>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <h3 className="font-medium">Business customer</h3>
                                <p>
                                    {order.business.first_name} {order.business.last_name}
                                </p>
                                <p>
                                    {order.business.email} {order.business.phone && `· ${order.business.phone}`}
                                </p>
                                <p>
                                    KVK: {order.business.kvk} · VAT: {order.business.vat}
                                </p>
                            </div>
                            <div>
                                <h3 className="font-medium">Delivery</h3>
                                <p>{order.delivery.address}</p>
                                <p>
                                    {order.delivery.postal_code} {order.delivery.city}, {order.delivery.country}
                                </p>
                            </div>
                        </div>
                        <div className="divide-y">
                            {order.items.map((item: any, i: number) => (
                                <div className="py-3" key={i}>
                                    <a className="font-medium underline" href={item.product_url} target="_blank" rel="noreferrer">
                                        {item.product_name}
                                    </a>
                                    <p>Quantity: {item.quantity}</p>
                                    <p>
                                        {Object.entries(item.selected_options)
                                            .map(([k, v]) => `${k}: ${v}`)
                                            .join(' · ')}
                                    </p>
                                </div>
                            ))}
                        </div>
                        {order.notes && <p className="whitespace-pre-wrap">{order.notes}</p>}
                    </article>
                ))}
                <nav aria-label="B2B order pages" className="flex flex-wrap gap-3">
                    {orders.links
                        .filter((l: any) => l.url)
                        .map((l: any, i: number) => (
                            <Link key={i} className={l.active ? 'font-semibold underline' : ''} href={l.url}>
                                {l.label.replace(/&laquo;|&raquo;/g, '').trim()}
                            </Link>
                        ))}
                </nav>
            </div>
        </PageTemplate>
    );
}
