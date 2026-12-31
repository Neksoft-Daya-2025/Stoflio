import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, CreditCard, MapPin, PackageCheck, Truck } from 'lucide-react';

type VariantData = Record<string, string | number | boolean | null> | string | null;

interface OrderItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
    image: string;
    variants?: VariantData;
}

interface AddressData {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
}

interface Order {
    id: string;
    date: string;
    status: string;
    total: number;
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    items: OrderItem[];
    shipping_address: AddressData;
    payment_method: string;
    shipping_method: string;
}

interface ElectronicsOrderDetailProps {
    order: Order;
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
        case 'cancelled':
        case 'failed':
            return 'border-red-200 bg-red-50 text-red-700';
        default:
            return 'border-slate-200 bg-slate-50 text-slate-700';
    }
};

const parseVariants = (variants?: VariantData) => {
    if (!variants) return {};
    if (typeof variants === 'string') {
        try {
            const parsed = JSON.parse(variants);
            return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
        } catch {
            return {};
        }
    }
    return variants;
};

export default function ElectronicsOrderDetail({
    order,
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: ElectronicsOrderDetailProps) {
    const { props } = usePage() as any;
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    const status = order.status || 'Pending';
    const primaryColor = (storeContent?.theme_colors as any)?.primary || '#3A86FF';

    const summaryRows = [
        { label: 'Subtotal', value: Number(order.subtotal || 0), show: true },
        { label: 'Discount', value: -Number(order.discount || 0), show: Number(order.discount || 0) > 0 },
        { label: 'Shipping', value: Number(order.shipping || 0), show: true },
        { label: 'Tax', value: Number(order.tax || 0), show: true },
    ];

    return (
        <div style={{ 
            '--primary': primaryColor,
            '--primary-light': `${primaryColor}1a`
        } as React.CSSProperties}>
            <Head title={`Order #${order.id} - ${store.name || 'Store'}`} />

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
                            <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                                <Link
                                    href={generateStoreUrl('store.home', store)}
                                    className="font-medium text-slate-500 transition-colors hover:text-[var(--primary)]"
                                >
                                    Home
                                </Link>
                                <span className="text-slate-300">/</span>
                                <Link
                                    href={generateStoreUrl('store.my-orders', store)}
                                    className="font-medium text-slate-500 transition-colors hover:text-[var(--primary)]"
                                >
                                    My Orders
                                </Link>
                                <span className="text-slate-300">/</span>
                                <span className="min-w-0 truncate font-semibold text-slate-900">Order #{order.id}</span>
                            </div>
                        </div>
                    </div>

                    <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                        <div className="container mx-auto px-4">
                            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                                <div className="max-w-2xl">
                                    <Link
                                        href={generateStoreUrl('store.my-orders', store)}
                                        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:opacity-80"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Back to Orders
                                    </Link>
                                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Invoice Detail</h1>
                                    <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">
                                        A clean order invoice structured for global print and PDF formatting.
                                    </p>
                                </div>
                                <div className="border-l border-slate-200 pl-4">
                                    <span className="block text-xs font-medium text-slate-500">Invoice Reference</span>
                                    <span className="mt-1 block max-w-[300px] text-lg font-bold break-all text-slate-900">Order #{order.id}</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            <div className="mx-auto max-w-6xl">
                                <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
                                    <div className="border-b border-slate-200 p-6 lg:p-8">
                                        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,auto)] lg:items-start">
                                            <div>
                                                <div className="mb-6 flex items-center gap-4">
                                                    {store.logo && (
                                                        <div className="flex h-14 w-28 shrink-0 items-center justify-center rounded border border-slate-200 bg-slate-50 p-2">
                                                            <img
                                                                src={getImageUrl(store.logo)}
                                                                alt={store.name || 'Store'}
                                                                className="max-h-full w-auto object-contain"
                                                                onError={(event) => {
                                                                    (event.target as HTMLImageElement).style.display = 'none';
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <span className="block text-xs font-semibold text-slate-500">Issued By</span>
                                                        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{store.name || 'Store'}</h2>
                                                    </div>
                                                </div>
                                                <div className="grid gap-5 md:grid-cols-2">
                                                    <div>
                                                        <h3 className="mb-3 flex items-center text-sm font-bold text-slate-900">
                                                            <MapPin className="mr-2 h-4 w-4 text-[var(--primary)]" />
                                                            Bill / Ship To
                                                        </h3>
                                                        <div className="text-sm leading-6 text-slate-500">
                                                            <p className="font-bold text-slate-900">{order.shipping_address?.name || 'Guest'}</p>
                                                            <p>{order.shipping_address?.street}</p>
                                                            <p>
                                                                {order.shipping_address?.city}, {order.shipping_address?.state} {order.shipping_address?.zip}
                                                            </p>
                                                            <p>{order.shipping_address?.country}</p>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <h3 className="mb-3 text-sm font-bold text-slate-900">Payment & Delivery</h3>
                                                        <div className="space-y-3 text-sm">
                                                            <div className="flex items-start gap-3">
                                                                <CreditCard className="mt-0.5 h-4 w-4 text-[var(--primary)]" />
                                                                <div>
                                                                    <span className="block text-xs font-semibold text-slate-500">Payment Method</span>
                                                                    <span className="mt-1 block font-bold text-slate-900">{order.payment_method}</span>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-start gap-3">
                                                                <Truck className="mt-0.5 h-4 w-4 text-[var(--primary)]" />
                                                                <div>
                                                                    <span className="block text-xs font-semibold text-slate-500">Shipping Method</span>
                                                                    <span className="mt-1 block font-bold text-slate-900">{order.shipping_method}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="rounded border border-slate-200 bg-slate-50 p-5">
                                                <span className="block text-xs font-semibold text-slate-500">Invoice</span>
                                                <h2 className="mt-1 text-2xl font-bold tracking-tight break-all text-slate-900">Order #{order.id}</h2>
                                                <div className="mt-5 space-y-4 border-t border-slate-200 pt-4 text-sm">
                                                    <div className="flex justify-between gap-4">
                                                        <span className="text-slate-500">Invoice Date</span>
                                                        <span className="text-right font-bold text-slate-900">{formatDate(order.date)}</span>
                                                    </div>
                                                    <div className="flex justify-between gap-4">
                                                        <span className="text-slate-500">Status</span>
                                                        <span className={`rounded border px-3 py-1 text-xs font-bold ${getStatusClass(status)}`}>{status}</span>
                                                    </div>
                                                    <div className="flex justify-between gap-4">
                                                        <span className="text-slate-500">Items</span>
                                                        <span className="font-bold text-slate-900">{order.items?.length || 0}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-6 lg:p-8">
                                        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                                            <div>
                                                <h3 className="text-2xl font-bold tracking-tight text-slate-900">Invoice Items</h3>
                                                <p className="mt-1 text-sm text-slate-500">Products, quantity, unit price, and line totals.</p>
                                            </div>
                                            <span className="rounded border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600">
                                                {order.items?.length || 0} {(order.items?.length || 0) === 1 ? 'item' : 'items'}
                                            </span>
                                        </div>

                                        {/* Mobile Card Layout */}
                                        <div className="divide-y divide-slate-100 rounded border border-slate-200 md:hidden">
                                            {order.items.map((item) => {
                                                const variants = parseVariants(item.variants);
                                                const itemTotal = Number(item.price || 0) * item.quantity;
                                                return (
                                                    <div key={item.id} className="flex items-start gap-3 p-4">
                                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded bg-slate-50 p-2">
                                                            <img
                                                                src={item.image ? getImageUrl(item.image) : `https://placehold.co/160x160/f8fafc/2563eb?text=${encodeURIComponent(item.name)}`}
                                                                alt={item.name}
                                                                className="h-full w-full object-contain"
                                                                onError={(event) => { (event.target as HTMLImageElement).src = `https://placehold.co/160x160/f8fafc/2563eb?text=${encodeURIComponent(item.name)}`; }}
                                                            />
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-sm font-bold text-slate-900 leading-snug">{item.name}</p>
                                                            {Object.keys(variants).length > 0 && (
                                                                <div className="mt-1 flex flex-wrap gap-1">
                                                                    {Object.entries(variants).map(([key, value]) => (
                                                                        <span key={key} className="inline-flex rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                                                            <span className="text-[var(--primary)]">{key}:</span>
                                                                            <span className="ml-1">{String(value)}</span>
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                            <div className="mt-2 flex items-center justify-between">
                                                                <span className="text-xs text-slate-500">Qty: <span className="font-semibold text-slate-900">{item.quantity}</span></span>
                                                                <span className="text-sm font-extrabold text-[var(--primary)]">{formatCurrency(itemTotal, storeSettings as any, currencies as any)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Desktop Table Layout */}
                                        <div className="hidden md:block overflow-hidden rounded border border-slate-200">
                                            <table className="w-full">
                                                <thead className="border-b border-slate-200 bg-slate-50">
                                                    <tr>
                                                        <th className="px-6 py-3 text-left text-xs font-bold text-slate-500">Item</th>
                                                        <th className="px-6 py-3 text-right text-xs font-bold text-slate-500">Unit</th>
                                                        <th className="px-6 py-3 text-right text-xs font-bold text-slate-500">Qty</th>
                                                        <th className="px-6 py-3 text-right text-xs font-bold text-slate-500">Total</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {order.items.map((item) => {
                                                        const variants = parseVariants(item.variants);
                                                        const itemTotal = Number(item.price || 0) * item.quantity;
                                                        return (
                                                            <tr key={item.id} className="transition-colors hover:bg-slate-50">
                                                                <td className="px-6 py-4">
                                                                    <div className="flex items-center gap-4">
                                                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded bg-slate-50 p-2">
                                                                            <img
                                                                                src={item.image ? getImageUrl(item.image) : `https://placehold.co/160x160/f8fafc/2563eb?text=${encodeURIComponent(item.name)}`}
                                                                                alt={item.name}
                                                                                className="h-full w-full object-contain"
                                                                                onError={(event) => { (event.target as HTMLImageElement).src = `https://placehold.co/160x160/f8fafc/2563eb?text=${encodeURIComponent(item.name)}`; }}
                                                                            />
                                                                        </div>
                                                                        <div className="min-w-0">
                                                                            <p className="text-sm font-bold text-slate-900">{item.name}</p>
                                                                            {Object.keys(variants).length > 0 && (
                                                                                <div className="mt-1 flex flex-wrap gap-1.5">
                                                                                    {Object.entries(variants).map(([key, value]) => (
                                                                                        <span key={key} className="inline-flex rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                                                                            <span className="text-[var(--primary)]">{key}:</span>
                                                                                            <span className="ml-1">{String(value)}</span>
                                                                                        </span>
                                                                                    ))}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 text-right text-sm font-semibold text-slate-900">{formatCurrency(item.price, storeSettings as any, currencies as any)}</td>
                                                                <td className="px-6 py-4 text-right text-sm font-semibold text-slate-900">{item.quantity}</td>
                                                                <td className="px-6 py-4 text-right text-sm font-extrabold text-[var(--primary)]">{formatCurrency(itemTotal, storeSettings as any, currencies as any)}</td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>

                                        <div className="mt-8 flex justify-end">
                                            <div className="w-full max-w-[420px] rounded border border-slate-200 bg-slate-50 p-5">
                                                <h3 className="mb-5 text-lg font-bold tracking-tight text-slate-900">Invoice Summary</h3>
                                                <div className="space-y-4 text-sm">
                                                    {summaryRows.map(
                                                        (row) =>
                                                            row.show && (
                                                                <div
                                                                    key={row.label}
                                                                    className={`flex justify-between ${row.value < 0 ? 'text-[var(--primary)]' : 'text-slate-500'}`}
                                                                >
                                                                    <span>{row.label}</span>
                                                                    <span className={row.value < 0 ? 'font-semibold' : 'font-semibold text-slate-900'}>
                                                                        {row.value < 0 ? '-' : ''}
                                                                        {formatCurrency(Math.abs(row.value), storeSettings as any, currencies as any)}
                                                                    </span>
                                                                </div>
                                                            ),
                                                    )}
                                                    <div className="border-t border-slate-200 pt-5">
                                                        <div className="flex justify-between text-lg">
                                                            <span className="font-bold text-slate-900">Total</span>
                                                            <span className="font-extrabold text-[var(--primary)]">
                                                                {formatCurrency(order.total || 0, storeSettings as any, currencies as any)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </div>
    );
}
