import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, ChevronRight } from 'lucide-react';

type VariantData = Record<string, string | number | boolean | null> | null;

interface OrderItem {
    id: number;
    name: string;
    price: number | string;
    quantity: number;
    image?: string;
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

interface OrderData {
    id: string;
    date: string;
    status: string;
    total: number | string;
    subtotal: number | string;
    discount: number | string;
    shipping: number | string;
    tax: number | string;
    items: OrderItem[];
    shipping_address: AddressData;
    payment_method: string;
    shipping_method: string;
}

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    slug?: string;
    theme?: string;
    [key: string]: unknown;
}

interface StoreSettingsData {
    defaultCurrency?: string;
    decimalFormat?: string;
    decimalSeparator?: string;
    thousandsSeparator?: string;
    currencySymbolPosition?: string;
    currencySymbolSpace?: boolean | string;
    floatNumber?: boolean | string;
}

interface CurrencyData {
    code: string;
    symbol: string;
}

interface PageData {
    storeSettings?: StoreSettingsData;
    currencies?: CurrencyData[];
}

interface FashionOrderDetailProps {
    order: OrderData;
    store: StoreData;
    storeContent?: Record<string, unknown>;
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
    switch (status.toLowerCase()) {
        case 'delivered':
        case 'completed':
            return 'border-emerald-100 bg-emerald-50 text-emerald-700';
        case 'shipped':
            return 'border-blue-100 bg-blue-50 text-blue-700';
        case 'processing':
        case 'pending':
            return 'border-[#F1E8EB] bg-[#FCFAF8] text-[#9A3B52]';
        case 'cancelled':
        case 'failed':
            return 'border-red-100 bg-red-50 text-red-700';
        default:
            return 'border-[#F1E8EB] bg-white text-[#4A2A33]';
    }
};

export default function FashionOrderDetail({
    order,
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: FashionOrderDetailProps) {
    const { props } = usePage<PageData>();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    const status = order.status || 'Pending';

    const summaryRows = [
        { label: 'Subtotal', value: Number(order.subtotal || 0), show: true },
        { label: 'Discount', value: -Number(order.discount || 0), show: Number(order.discount || 0) > 0 },
        { label: 'Shipping', value: Number(order.shipping || 0), show: true },
        { label: 'Tax', value: Number(order.tax || 0), show: true },
    ];

    return (
        <>
            <Head title={`Order #${order.id} - ${store.name || 'Store'}`} />

            <StoreLayout
                storeName={store.name}
                logo={store.logo}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                customPages={customPages.length > 0 ? customPages : undefined}
                storeContent={storeContent}
                storeId={store.id}
                store={store}
                theme={store.theme || 'fashion'}
            >
                <main className="min-h-screen bg-[#FCFAF8]">
                    <section className="border-b border-[#F1E8EB] bg-[#FCFAF8] py-4">
                        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                            <nav className="flex min-w-0 items-center text-sm font-light">
                                <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 transition-colors hover:text-[#9A3B52]">
                                    Home
                                </Link>
                                <ChevronRight className="mx-3 h-3.5 w-3.5 flex-shrink-0 text-[#D8C6CD]" />
                                <Link
                                    href={generateStoreUrl('store.my-orders', store)}
                                    className="flex-shrink-0 text-gray-400 transition-colors hover:text-[#9A3B52]"
                                >
                                    My Orders
                                </Link>
                                <ChevronRight className="mx-3 h-3.5 w-3.5 flex-shrink-0 text-[#D8C6CD]" />
                                <span className="min-w-0 truncate text-[#4A2A33]">Order #{order.id}</span>
                            </nav>
                        </div>
                    </section>

                    <section className="pt-6 pb-16 lg:pt-8 lg:pb-24">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <Link
                                href={generateStoreUrl('store.my-orders', store)}
                                className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#9A3B52] transition-colors hover:text-[#7D2E41]"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Back to Orders
                            </Link>

                            <div className="overflow-hidden border border-[#F1E8EB] bg-white shadow-xl shadow-rose-900/5">
                                <div className="border-b border-[#F1E8EB] bg-white p-6 sm:p-8 lg:p-10">
                                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(420px,auto)] lg:items-start">
                                        <div>
                                            {store.logo && (
                                                <div className="mb-4 flex h-14 max-w-[150px] items-center">
                                                    <img
                                                        src={getImageUrl(store.logo)}
                                                        alt={store.name || 'Store'}
                                                        className="max-h-14 w-auto object-contain"
                                                        onError={(event) => {
                                                            (event.target as HTMLImageElement).style.display = 'none';
                                                        }}
                                                    />
                                                </div>
                                            )}
                                            <p className="text-xs font-medium text-[#9A3B52]">Invoice Issued By</p>
                                            <h2 className="mt-2 text-2xl font-light tracking-tight text-[#4A2A33]">{store.name || 'Store'}</h2>
                                        </div>

                                        <div>
                                            <div className="mb-5 text-left lg:text-right">
                                                <p className="text-xs font-medium text-gray-400">Invoice</p>
                                                <h1 className="mt-2 text-2xl font-light tracking-tight text-[#4A2A33] sm:text-3xl">
                                                    Order #{order.id}
                                                </h1>
                                            </div>
                                            <div className="border border-[#F1E8EB] text-sm">
                                                <div className="flex justify-between gap-4 border-b border-[#F1E8EB] px-4 py-3">
                                                    <span className="text-gray-500">Invoice Date</span>
                                                    <span className="text-right font-medium text-[#4A2A33]">{formatDate(order.date)}</span>
                                                </div>
                                                <div className="flex justify-between gap-4 border-b border-[#F1E8EB] px-4 py-3">
                                                    <span className="text-gray-500">Order Status</span>
                                                    <span
                                                        className={`inline-flex w-fit rounded-full border px-3 py-1 text-[11px] font-medium ${getStatusClass(
                                                            status,
                                                        )}`}
                                                    >
                                                        {status}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between gap-4 px-4 py-3">
                                                    <span className="text-gray-500">Amount Due</span>
                                                    <span className="text-right text-lg font-medium text-[#4A2A33]">
                                                        {formatCurrency(order.total || 0, storeSettings, currencies)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 border-b border-[#F1E8EB] lg:grid-cols-2">
                                    <div className="border-b border-[#F1E8EB] p-6 sm:p-8 lg:border-r lg:border-b-0">
                                        <h3 className="mb-4 text-sm font-medium text-[#4A2A33]">Ship To</h3>
                                        <div className="space-y-1 text-sm leading-relaxed text-gray-600">
                                            <p className="font-medium text-[#4A2A33]">{order.shipping_address.name}</p>
                                            <p>{order.shipping_address.street}</p>
                                            <p>
                                                {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}
                                            </p>
                                            <p>{order.shipping_address.country}</p>
                                        </div>
                                    </div>

                                    <div className="p-6 sm:p-8">
                                        <h3 className="mb-4 text-sm font-medium text-[#4A2A33]">Payment & Shipping</h3>
                                        <div className="space-y-3 text-sm">
                                            <div className="flex items-start justify-between gap-4">
                                                <span className="text-gray-500">Payment Method</span>
                                                <span className="text-right font-medium text-[#4A2A33]">{order.payment_method}</span>
                                            </div>
                                            <div className="flex items-start justify-between gap-4">
                                                <span className="text-gray-500">Shipping Method</span>
                                                <span className="text-right font-medium text-[#4A2A33]">
                                                    {order.shipping_method || 'Standard Shipping'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 sm:p-8">
                                    <div className="mb-6 flex items-center justify-between border-b border-[#F1E8EB] pb-5">
                                        <h2 className="text-2xl font-light tracking-tight text-[#4A2A33]">Order Items</h2>
                                        <span className="text-sm font-light text-gray-500">
                                            {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                                        </span>
                                    </div>

                                    {/* Mobile Card Layout */}
                                    <div className="divide-y divide-[#F1E8EB] border border-[#F1E8EB] md:hidden">
                                        {order.items.map((item) => {
                                            const itemTotal = Number(item.price) * item.quantity;
                                            const itemVariants = item.variants ? Object.entries(item.variants) : [];
                                            return (
                                                <div key={item.id} className="flex items-start gap-3 p-4">
                                                    <div className="h-16 w-16 shrink-0 overflow-hidden border border-[#F1E8EB] bg-[#FCFAF8]">
                                                        <img
                                                            src={item.image ? getImageUrl(item.image) : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`}
                                                            alt={item.name}
                                                            className="h-full w-full object-contain p-1.5"
                                                            onError={(event) => { (event.target as HTMLImageElement).src = `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`; }}
                                                        />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="text-sm font-medium text-[#4A2A33] leading-snug">{item.name}</h3>
                                                        {itemVariants.length > 0 && (
                                                            <p className="mt-0.5 text-[11px] text-gray-500">
                                                                {itemVariants.map(([key, value]) => (
                                                                    <span key={key} className="mr-2 inline-block">{key}: <span className="font-medium text-[#4A2A33]">{String(value)}</span></span>
                                                                ))}
                                                            </p>
                                                        )}
                                                        <div className="mt-2 flex items-center justify-between">
                                                            <span className="text-xs text-gray-500">Qty: <span className="font-medium text-[#4A2A33]">{item.quantity}</span></span>
                                                            <span className="text-sm font-medium text-[#4A2A33]">{formatCurrency(itemTotal, storeSettings, currencies)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Desktop Table Layout */}
                                    <div className="hidden md:block overflow-hidden border border-[#F1E8EB]">
                                        <table className="w-full">
                                            <thead className="bg-[#FCFAF8]">
                                                <tr className="border-b border-[#F1E8EB]">
                                                    <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500">Product</th>
                                                    <th className="px-6 py-3 text-right text-[10px] font-bold text-gray-500">Price</th>
                                                    <th className="px-6 py-3 text-right text-[10px] font-bold text-gray-500">Qty</th>
                                                    <th className="px-6 py-3 text-right text-[10px] font-bold text-gray-500">Total</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#F1E8EB] bg-white">
                                                {order.items.map((item) => {
                                                    const itemTotal = Number(item.price) * item.quantity;
                                                    const itemVariants = item.variants ? Object.entries(item.variants) : [];
                                                    return (
                                                        <tr key={item.id} className="align-top">
                                                            <td className="px-6 py-4">
                                                                <div className="flex items-start gap-4">
                                                                    <div className="h-20 w-20 shrink-0 overflow-hidden border border-[#F1E8EB] bg-[#FCFAF8]">
                                                                        <img
                                                                            src={item.image ? getImageUrl(item.image) : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`}
                                                                            alt={item.name}
                                                                            className="h-full w-full object-contain p-2"
                                                                            onError={(event) => { (event.target as HTMLImageElement).src = `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`; }}
                                                                        />
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <h3 className="text-sm font-medium text-[#4A2A33]">{item.name}</h3>
                                                                        {itemVariants.length > 0 && (
                                                                            <p className="mt-1 text-[11px] leading-5 text-gray-500">
                                                                                {itemVariants.map(([key, value]) => (
                                                                                    <span key={key} className="mr-3 inline-block">{key}: <span className="font-medium text-[#4A2A33]">{String(value)}</span></span>
                                                                                ))}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 text-right text-sm text-gray-700">{formatCurrency(item.price, storeSettings, currencies)}</td>
                                                            <td className="px-6 py-4 text-right text-sm text-gray-700">{item.quantity}</td>
                                                            <td className="px-6 py-4 text-right text-sm font-medium text-[#4A2A33]">{formatCurrency(itemTotal, storeSettings, currencies)}</td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="flex justify-end border-t border-[#F1E8EB] p-6 sm:p-8">
                                    <div className="w-full max-w-[380px]">
                                        <h3 className="mb-4 text-[10px] font-bold text-gray-400">Invoice Summary</h3>
                                        <div className="space-y-3 text-sm">
                                            {summaryRows.map(
                                                (row) =>
                                                    row.show && (
                                                        <div key={row.label} className="flex justify-between gap-4">
                                                            <span className="text-gray-500">{row.label}</span>
                                                            <span
                                                                className={
                                                                    row.value < 0 ? 'font-medium text-[#9A3B52]' : 'font-medium text-[#4A2A33]'
                                                                }
                                                            >
                                                                {row.value < 0 ? '-' : ''}
                                                                {formatCurrency(Math.abs(row.value), storeSettings, currencies)}
                                                            </span>
                                                        </div>
                                                    ),
                                            )}
                                            <div className="pt-3">
                                                <div className="flex justify-between border-t border-[#F1E8EB] pt-4 text-base">
                                                    <span className="font-medium text-[#4A2A33]">Total</span>
                                                    <span className="font-medium text-[#4A2A33]">
                                                        {formatCurrency(order.total || 0, storeSettings, currencies)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-[#F1E8EB] bg-[#FCFAF8] px-6 py-4 sm:px-8">
                                    <p className="text-center text-[10px] text-gray-500">Thank you for shopping with {store.name || 'our store'}.</p>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}
