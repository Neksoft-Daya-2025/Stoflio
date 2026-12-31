import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { Calendar, Eye, Package, ShoppingBag } from 'lucide-react';

interface OrderItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
    image?: string;
}

interface OrderData {
    id: string;
    date: string;
    status: string;
    total: number;
    items: OrderItem[];
}

interface ElectronicsOrdersProps {
    orders: OrderData[];
    store: any;
    storeContent?: any;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
}

const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

const getStatusClass = (status: string) => {
    switch ((status || '').toLowerCase()) {
        case 'delivered':
        case 'completed':
            return 'border-blue-200 bg-blue-50 text-blue-700';
        case 'shipped':
            return 'border-sky-200 bg-sky-50 text-sky-700';
        case 'processing':
        case 'pending':
            return 'border-slate-200 bg-slate-50 text-slate-700';
        case 'cancelled':
        case 'failed':
            return 'border-red-200 bg-red-50 text-red-700';
        default:
            return 'border-slate-200 bg-white text-slate-700';
    }
};

export default function ElectronicsOrders({
    orders = [],
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: ElectronicsOrdersProps) {
    const { props } = usePage() as any;
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    const totalItems = orders.reduce((count, order) => count + (order.items?.length || 0), 0);
    const primaryColor = (storeContent?.theme_colors as any)?.primary || '#3A86FF';

    return (
        <div style={{ 
            '--primary': primaryColor,
            '--primary-light': `${primaryColor}1a`
        } as React.CSSProperties}>
            <Head title={`My Orders - ${store.name || 'Store'}`} />

            <StoreLayout
                storeName={store.name}
                logo={store.logo}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                customPages={customPages}
                storeContent={storeContent}
                storeId={store.id}
                theme={store.theme || 'electronics'}
            >
                <main className="min-h-screen bg-white">
                    <div className="border-b border-slate-200 bg-slate-50 py-4">
                        <div className="container mx-auto px-4">
                            <div className="flex flex-wrap items-center gap-2 text-sm">
                                <Link
                                    href={generateStoreUrl('store.home', store)}
                                    className="font-medium text-slate-500 transition-colors hover:text-[var(--primary)]"
                                >
                                    Home
                                </Link>
                                <span className="text-slate-300">/</span>
                                <span className="font-semibold text-slate-900">My Orders</span>
                            </div>
                        </div>
                    </div>

                    <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                        <div className="container mx-auto px-4">
                            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                                <div className="max-w-2xl">
                                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">My Orders</h1>
                                    <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">
                                        Track electronics purchases, review order totals, and open full order details.
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-4 border-l border-slate-200 pl-4">
                                    <div>
                                        <span className="block text-xs font-medium text-slate-500">Orders</span>
                                        <span className="mt-1 block text-xl font-bold text-slate-900">{orders.length}</span>
                                    </div>
                                    <div>
                                        <span className="block text-xs font-medium text-slate-500">Items</span>
                                        <span className="mt-1 block text-xl font-bold text-slate-900">{totalItems}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            {orders.length > 0 ? (
                                <div className="space-y-5">
                                    {orders.map((order) => {
                                        const itemPreview = (order.items || []).slice(0, 3);
                                        const hiddenItems = Math.max((order.items?.length || 0) - itemPreview.length, 0);
                                        const orderItemsTotal = (order.items || []).reduce(
                                            (sum, item) => sum + Number(item.price || 0) * item.quantity,
                                            0,
                                        );

                                        return (
                                            <article
                                                key={order.id}
                                                className="overflow-hidden rounded-lg border border-slate-200 bg-white transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70"
                                            >
                                                <div className="grid gap-0 lg:grid-cols-[260px_minmax(0,1fr)_260px]">
                                                    <div className="flex flex-col border-b border-slate-200 bg-slate-50 p-5 lg:border-r lg:border-b-0">
                                                        <div className="mb-5 flex items-center justify-between gap-3">
                                                            <span className="rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700">
                                                                #{order.id}
                                                            </span>
                                                            <span
                                                                className={`rounded border px-3 py-1.5 text-xs font-bold ${getStatusClass(order.status)}`}
                                                            >
                                                                {order.status || 'Pending'}
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-1 flex-col justify-between gap-6 text-sm">
                                                            <div>
                                                                <span className="block text-xs font-semibold text-slate-500">Placed On</span>
                                                                <span className="mt-1 flex items-center gap-2 font-bold text-slate-900">
                                                                    <Calendar className="h-4 w-4 text-[var(--primary)]" />
                                                                    {formatDate(order.date)}
                                                                </span>
                                                            </div>
                                                            <div className="mt-auto grid grid-cols-2 gap-4 border-t border-slate-200 pt-4">
                                                                <div>
                                                                    <span className="block text-xs font-semibold text-slate-500">Items</span>
                                                                    <span className="mt-1 block font-bold text-slate-900">
                                                                        {order.items?.length || 0}
                                                                    </span>
                                                                </div>
                                                                <div>
                                                                    <span className="block text-xs font-semibold text-slate-500">Total</span>
                                                                    <span className="mt-1 block font-bold text-[var(--primary)]">
                                                                        {formatCurrency(order.total, storeSettings as any, currencies as any)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="p-5">
                                                        <div className="mb-4 flex items-center justify-between gap-3">
                                                            <h2 className="text-lg font-bold text-slate-900">Order Items</h2>
                                                            {hiddenItems > 0 && (
                                                                <span className="text-xs font-semibold text-slate-500">
                                                                    +{hiddenItems} more
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="grid gap-3 md:grid-cols-3">
                                                            {itemPreview.length > 0 ? (
                                                                itemPreview.map((item) => {
                                                                    const itemTotal = Number(item.price || 0) * item.quantity;

                                                                    return (
                                                                        <div
                                                                            key={item.id}
                                                                            className="rounded border border-slate-200 bg-slate-50 p-3"
                                                                        >
                                                                            <div className="mb-3 flex h-24 items-center justify-center rounded bg-white p-2">
                                                                                <img
                                                                                    src={
                                                                                        item.image
                                                                                            ? getImageUrl(item.image)
                                                                                            : `https://placehold.co/220x220/f8fafc/2563eb?text=${encodeURIComponent(item.name)}`
                                                                                    }
                                                                                    alt={item.name}
                                                                                    className="h-full w-full object-contain"
                                                                                    onError={(event) => {
                                                                                        (event.target as HTMLImageElement).src =
                                                                                            `https://placehold.co/220x220/f8fafc/2563eb?text=${encodeURIComponent(item.name)}`;
                                                                                    }}
                                                                                />
                                                                            </div>
                                                                            <p className="line-clamp-2 text-sm font-bold text-slate-900">
                                                                                {item.name}
                                                                            </p>
                                                                            <div className="mt-3 flex items-end justify-between gap-3 border-t border-slate-200 pt-3 text-xs">
                                                                                <span className="text-slate-500">
                                                                                    Qty: <span className="font-bold text-slate-900">{item.quantity}</span>
                                                                                </span>
                                                                                <span className="font-bold text-[var(--primary)]">
                                                                                    {formatCurrency(itemTotal, storeSettings as any, currencies as any)}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })
                                                            ) : (
                                                                <div className="rounded border border-dashed border-slate-200 bg-slate-50 p-6 text-center md:col-span-3">
                                                                    <p className="text-sm text-slate-500">No item details available.</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col border-t border-slate-200 bg-white p-5 lg:border-t-0 lg:border-l">
                                                        <div>
                                                            <h3 className="mb-5 text-lg font-bold tracking-tight text-slate-900">
                                                                Order Total
                                                            </h3>
                                                            <div className="space-y-4 text-sm">
                                                                <div className="flex justify-between text-slate-500">
                                                                    <span>Items total</span>
                                                                    <span className="font-semibold text-slate-900">
                                                                        {formatCurrency(orderItemsTotal, storeSettings as any, currencies as any)}
                                                                    </span>
                                                                </div>
                                                                <div className="border-t border-slate-100 pt-4">
                                                                    <div className="flex justify-between text-lg">
                                                                        <span className="font-bold text-slate-900">Paid total</span>
                                                                        <span className="font-extrabold text-[var(--primary)]">
                                                                            {formatCurrency(order.total, storeSettings as any, currencies as any)}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <Link
                                                            href={generateStoreUrl('store.order-detail', store, { orderNumber: order.id })}
                                                            className="mt-auto inline-flex w-full items-center justify-center rounded bg-[var(--primary)] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 hover:shadow-xl"
                                                        >
                                                            <Eye className="mr-2 h-4 w-4" />
                                                            View Details
                                                        </Link>
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
                                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                        <Package className="h-8 w-8" />
                                    </div>
                                    <h2 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">No orders yet</h2>
                                    <p className="mx-auto mb-8 max-w-md text-sm leading-6 text-slate-500">
                                        Start shopping for electronics, accessories, and gadgets to see orders here.
                                    </p>
                                    <Link
                                        href={generateStoreUrl('store.products', store)}
                                        className="inline-flex items-center justify-center rounded bg-[var(--primary)] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 hover:shadow-xl"
                                    >
                                        <ShoppingBag className="mr-2 h-4 w-4" />
                                        Start Shopping
                                    </Link>
                                </div>
                            )}
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </div>
    );
}
