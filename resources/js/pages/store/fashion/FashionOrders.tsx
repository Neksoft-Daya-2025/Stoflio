import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { Calendar, ChevronRight, Package, ShoppingBag } from 'lucide-react';

interface OrderItem {
    id: number;
    name: string;
    price: number | string;
    quantity: number;
    image?: string;
}

interface OrderData {
    id: string;
    date: string;
    status: string;
    total: number | string;
    items: OrderItem[];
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

interface FashionOrdersProps {
    orders: OrderData[];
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

export default function FashionOrders({
    orders = [],
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: FashionOrdersProps) {
    const { props } = usePage<PageData>();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];

    const totalItems = orders.reduce((count, order) => count + order.items.length, 0);

    return (
        <>
            <Head title={`My Orders - ${store.name || 'Store'}`} />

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
                            <nav className="flex items-center text-sm font-light">
                                <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 transition-colors hover:text-[#9A3B52]">
                                    Home
                                </Link>
                                <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                                <span className="text-[#4A2A33]">My Orders</span>
                            </nav>
                        </div>
                    </section>

                    <section className="py-12 lg:py-20">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="mb-8 flex flex-col justify-between gap-3 border-b border-[#F1E8EB] pb-5 sm:flex-row sm:items-end">
                                <div>
                                    <p className="mb-2 text-xs font-medium text-[#9A3B52]">Order History</p>
                                    <h1 className="text-3xl font-light tracking-tight text-[#4A2A33]">My Orders</h1>
                                </div>
                                <p className="text-sm font-light text-gray-500">
                                    {orders.length} {orders.length === 1 ? 'order' : 'orders'} · {totalItems} {totalItems === 1 ? 'item' : 'items'}
                                </p>
                            </div>

                            {orders.length > 0 ? (
                                <div className="space-y-6">
                                    {orders.map((order) => {
                                        const orderStatus = order.status || 'Pending';
                                        const itemPreview = order.items.slice(0, 2);
                                        const orderItemsTotal = order.items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

                                        return (
                                            <article
                                                key={order.id}
                                                className="overflow-hidden rounded-[2rem] border border-[#F1E8EB] bg-white shadow-sm transition-shadow hover:shadow-xl hover:shadow-rose-900/5"
                                            >
                                                <div className="flex flex-col gap-4 border-b border-[#F1E8EB] bg-white px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
                                                    <div className="flex flex-wrap items-center gap-3">
                                                        <span className="rounded-full bg-[#FCFAF8] px-4 py-2 text-xs font-medium text-[#9A3B52]">
                                                            Order #{order.id}
                                                        </span>
                                                        <span
                                                            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${getStatusClass(
                                                                orderStatus,
                                                            )}`}
                                                        >
                                                            {orderStatus}
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-4 text-sm font-light text-gray-500">
                                                        <span className="flex items-center gap-2">
                                                            <Calendar className="h-4 w-4 text-[#9A3B52]" />
                                                            {formatDate(order.date)}
                                                        </span>
                                                        <span className="flex items-center gap-2">
                                                            <Package className="h-4 w-4 text-[#9A3B52]" />
                                                            {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 gap-0 lg:grid-cols-[minmax(0,1fr)_280px]">
                                                    <div className="space-y-3 p-5 sm:p-6">
                                                        {itemPreview.length > 0 ? (
                                                            itemPreview.map((item) => {
                                                                const itemTotal = Number(item.price) * item.quantity;

                                                                return (
                                                                    <div
                                                                        key={item.id}
                                                                        className="grid grid-cols-[82px_1fr] gap-4 rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-3 sm:grid-cols-[96px_1fr_auto]"
                                                                    >
                                                                        <div className="flex h-24 w-[82px] overflow-hidden rounded-[1.15rem] bg-white p-2 sm:w-24">
                                                                            <img
                                                                                src={
                                                                                    item.image
                                                                                        ? getImageUrl(item.image)
                                                                                        : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`
                                                                                }
                                                                                alt={item.name}
                                                                                className="h-full w-full object-contain"
                                                                                onError={(event) => {
                                                                                    (event.target as HTMLImageElement).src =
                                                                                        `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`;
                                                                                }}
                                                                            />
                                                                        </div>
                                                                        <div className="min-w-0 self-center">
                                                                            <p className="line-clamp-2 text-sm font-medium text-[#4A2A33]">
                                                                                {item.name}
                                                                            </p>
                                                                            <p className="mt-2 text-sm font-light text-gray-500">
                                                                                {formatCurrency(item.price, storeSettings, currencies)} ×{' '}
                                                                                {item.quantity}
                                                                            </p>
                                                                        </div>
                                                                        <div className="col-span-2 flex items-end justify-between border-t border-[#F1E8EB] pt-3 sm:col-span-1 sm:block sm:self-center sm:border-0 sm:pt-0 sm:text-right">
                                                                            <span className="text-xs font-medium text-gray-400">Item Total</span>
                                                                            <p className="text-sm font-medium text-[#4A2A33]">
                                                                                {formatCurrency(itemTotal, storeSettings, currencies)}
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })
                                                        ) : (
                                                            <div className="rounded-[1.5rem] border border-dashed border-[#E8DDE1] bg-[#FCFAF8] p-6 text-center">
                                                                <p className="text-sm font-light text-gray-500">No item details available.</p>
                                                            </div>
                                                        )}

                                                        {order.items.length > itemPreview.length && (
                                                            <div className="rounded-[1.25rem] border border-dashed border-[#E8DDE1] bg-white px-4 py-3 text-sm font-light text-gray-500">
                                                                +{order.items.length - itemPreview.length} more{' '}
                                                                {order.items.length - itemPreview.length === 1 ? 'item' : 'items'} in this order
                                                            </div>
                                                        )}
                                                    </div>

                                                    <aside className="border-t border-[#F1E8EB] bg-[#FCFAF8] p-5 sm:p-6 lg:border-t-0 lg:border-l">
                                                        <h3 className="mb-5 text-lg font-light tracking-tight text-[#4A2A33]">Order Summary</h3>
                                                        <div className="space-y-4 text-sm">
                                                            <div className="flex items-center justify-between text-gray-500">
                                                                <span>Items total</span>
                                                                <span className="font-medium text-[#4A2A33]">
                                                                    {formatCurrency(orderItemsTotal, storeSettings, currencies)}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center justify-between border-t border-[#E8DDE1] pt-4 text-[#4A2A33]">
                                                                <span className="font-medium">Order total</span>
                                                                <span className="text-lg font-medium">
                                                                    {formatCurrency(order.total, storeSettings, currencies)}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="mt-6 space-y-3">
                                                            <Link
                                                                href={generateStoreUrl('store.order-detail', store, { orderNumber: order.id })}
                                                                className="inline-flex w-full items-center justify-center rounded-full !bg-[#9A3B52] px-6 py-3 text-sm font-medium text-white transition-colors hover:!bg-[#7D2E41]"
                                                            >
                                                                View Details
                                                            </Link>
                                                            {(orderStatus.toLowerCase() === 'delivered' ||
                                                                orderStatus.toLowerCase() === 'completed') && (
                                                                <Link
                                                                    href={generateStoreUrl('store.products', store)}
                                                                    className="inline-flex w-full items-center justify-center rounded-full border border-[#E8DDE1] bg-white px-6 py-3 text-sm font-medium text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52]"
                                                                >
                                                                    Shop Again
                                                                </Link>
                                                            )}
                                                        </div>
                                                    </aside>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-10 text-center shadow-sm">
                                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#FCFAF8] text-[#9A3B52]">
                                        <ShoppingBag className="h-7 w-7" />
                                    </div>
                                    <h2 className="text-2xl font-light tracking-tight text-[#4A2A33]">No orders yet</h2>
                                    <p className="mx-auto mt-3 mb-7 max-w-md font-light text-gray-500">
                                        Start shopping to build your order history and track every purchase from here.
                                    </p>
                                    <Link
                                        href={generateStoreUrl('store.products', store)}
                                        className="inline-flex items-center justify-center rounded-full !bg-[#9A3B52] px-7 py-3 text-sm font-medium text-white transition-colors hover:!bg-[#7D2E41]"
                                    >
                                        Start Shopping
                                    </Link>
                                </div>
                            )}
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}
