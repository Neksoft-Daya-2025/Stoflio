import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { Calendar, CheckCircle, ChevronRight, CreditCard, MapPin, MessageCircle, Package, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';

interface OrderItem {
    id: number;
    name: string;
    price: number | string;
    quantity: number;
    image?: string;
    cover_image?: string;
    variants?: Record<string, string | number | boolean | null>;
}

interface Address {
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
    items: OrderItem[];
    shipping_address: Address;
    billing_address: Address;
    payment_method: string;
    shipping_method: string;
    subtotal?: number;
    discount?: number;
    shipping?: number;
    tax?: number;
    coupon_code?: string;
}

interface FashionOrderConfirmationProps {
    order?: Order;
    store: StoreData;
    storeContent?: Record<string, unknown>;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    userName?: string;
    whatsappRedirectUrl?: string;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
}

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    slug?: string;
    [key: string]: unknown;
}

interface CurrencySettings {
    defaultCurrency?: string;
    decimalFormat?: string;
    decimalSeparator?: string;
    thousandsSeparator?: string;
    currencySymbolPosition?: string;
    currencySymbolSpace?: boolean | string;
    floatNumber?: boolean | string;
}

interface Currency {
    code: string;
    symbol: string;
}

interface FashionOrderPageProps {
    storeSettings?: CurrencySettings;
    currencies?: Currency[];
    [key: string]: unknown;
}

const defaultOrder: Order = {
    id: 'ORD-12345',
    date: new Date().toISOString(),
    status: 'Processing',
    total: 0,
    subtotal: 0,
    discount: 0,
    shipping: 0,
    tax: 0,
    items: [],
    shipping_address: {
        name: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: '',
    },
    billing_address: {
        name: '',
        street: '',
        city: '',
        state: '',
        zip: '',
        country: '',
    },
    payment_method: 'Credit Card',
    shipping_method: 'Standard Shipping',
    coupon_code: '',
};

const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

export default function FashionOrderConfirmation({
    order,
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = true,
    userName = '',
    whatsappRedirectUrl,
    customPages = [],
}: FashionOrderConfirmationProps) {
    const { props } = usePage<FashionOrderPageProps>();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    const [showWhatsAppPrompt, setShowWhatsAppPrompt] = useState(false);
    const orderData = order || defaultOrder;

    useEffect(() => {
        if (whatsappRedirectUrl && (orderData.payment_method === 'WhatsApp' || orderData.payment_method === 'whatsapp')) {
            window.open(whatsappRedirectUrl, '_blank');
            setShowWhatsAppPrompt(true);
        }
    }, [whatsappRedirectUrl, orderData.payment_method]);

    const handleWhatsAppClick = () => {
        if (whatsappRedirectUrl) {
            window.open(whatsappRedirectUrl, '_blank');
        }
    };

    const summaryRows = [
        { label: 'Subtotal', value: orderData.subtotal || 0, show: (orderData.subtotal || 0) > 0 },
        {
            label: `Discount${orderData.coupon_code ? ` (${orderData.coupon_code})` : ''}`,
            value: -(orderData.discount || 0),
            show: (orderData.discount || 0) > 0,
        },
        { label: 'Shipping', value: orderData.shipping || 0, show: (orderData.shipping || 0) > 0 },
        { label: 'Tax', value: orderData.tax || 0, show: (orderData.tax || 0) > 0 },
    ];

    return (
        <>
            <Head title={`Order Confirmation - ${store.name || 'Store'}`} />

            <StoreLayout
                storeName={store.name}
                logo={store.logo}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                userName={userName}
                customPages={customPages}
                storeId={store.id}
                storeContent={storeContent}
                store={store}
                theme="fashion"
            >
                <main className="min-h-screen bg-[#FCFAF8]">
                    <section className="border-b border-[#F1E8EB] bg-[#FCFAF8] py-4">
                        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                            <nav className="flex items-center text-sm font-light">
                                <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 transition-colors hover:text-[#9A3B52]">
                                    Home
                                </Link>
                                <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                                <span className="text-[#4A2A33]">Order Confirmation</span>
                            </nav>
                        </div>
                    </section>

                    <section className="py-12 lg:py-14">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="text-center">
                                <div className="mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#FCFAF8] text-[#9A3B52]">
                                    <CheckCircle className="h-7 w-7" />
                                </div>
                                <h1 className="mb-4 text-4xl font-light tracking-tight text-[#4A2A33] md:text-5xl">Order Confirmed</h1>
                                <p className="mx-auto mb-6 max-w-2xl font-light text-gray-500">
                                    Thank you for shopping with us. Your order is confirmed and our team is preparing it for dispatch.
                                </p>
                                <span className="inline-flex rounded-full bg-[#9A3B52] px-6 py-3 text-sm font-medium text-white">
                                    Order #{orderData.id}
                                </span>
                            </div>
                        </div>
                    </section>

                    {showWhatsAppPrompt && whatsappRedirectUrl && (
                        <section className="pb-10">
                            <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                                <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 text-center shadow-sm">
                                    <MessageCircle className="mx-auto mb-4 h-10 w-10 text-[#9A3B52]" />
                                    <h2 className="mb-2 text-2xl font-light text-[#4A2A33]">Opening WhatsApp</h2>
                                    <p className="mb-5 font-light text-gray-500">Your order confirmation will open in WhatsApp automatically.</p>
                                    <div className="flex flex-col justify-center gap-3 sm:flex-row">
                                        <button
                                            onClick={handleWhatsAppClick}
                                            className="rounded-full bg-[#9A3B52] px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-[#7D2E41]"
                                        >
                                            Open Now
                                        </button>
                                        <button
                                            onClick={() => setShowWhatsAppPrompt(false)}
                                            className="rounded-full border border-[#E8DDE1] bg-white px-7 py-3 text-sm font-medium text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52]"
                                        >
                                            Skip
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    <section className="pb-16 lg:pb-24">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
                                <div className="space-y-8">
                                    <section className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm sm:p-8">
                                        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                                            {[
                                                { icon: Calendar, label: 'Order Date', value: formatDate(orderData.date) },
                                                { icon: Package, label: 'Status', value: orderData.status },
                                                { icon: Truck, label: 'Shipping', value: orderData.shipping_method },
                                                { icon: CreditCard, label: 'Payment', value: orderData.payment_method },
                                            ].map(({ icon: Icon, label, value }) => (
                                                <div key={label} className="rounded-[1.35rem] border border-[#F1E8EB] bg-[#FCFAF8] p-5">
                                                    <Icon className="mb-4 h-6 w-6 text-[#9A3B52]" />
                                                    <p className="mb-2 text-xs font-medium text-gray-400">{label}</p>
                                                    <p className="font-light text-[#4A2A33]">{value}</p>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="border-t border-[#F1E8EB] pt-8">
                                            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                                <h2 className="text-2xl font-light tracking-tight text-[#4A2A33]">Order Items</h2>
                                                <span className="text-sm font-light text-gray-500">
                                                    {orderData.items.length} {orderData.items.length === 1 ? 'item' : 'items'}
                                                </span>
                                            </div>

                                            <div className="space-y-4">
                                                {orderData.items?.map((item) => {
                                                    const itemTotal = Number(item.price) * item.quantity;
                                                    const itemImage = item.image || item.cover_image;
                                                    const itemVariants = item.variants ? Object.entries(item.variants) : [];

                                                    return (
                                                        <article
                                                            key={item.id}
                                                            className="grid grid-cols-[96px_1fr] gap-5 rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-4 sm:grid-cols-[112px_1fr]"
                                                        >
                                                            <div className="flex h-[112px] w-24 self-start overflow-hidden rounded-[1.25rem] bg-white p-2 sm:h-[128px] sm:w-28">
                                                                <img
                                                                    className="h-full w-full object-contain"
                                                                    src={
                                                                        itemImage
                                                                            ? getImageUrl(itemImage)
                                                                            : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`
                                                                    }
                                                                    alt={item.name}
                                                                    onError={(event) => {
                                                                        (event.target as HTMLImageElement).src =
                                                                            `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`;
                                                                    }}
                                                                />
                                                            </div>
                                                            <div className="min-w-0">
                                                                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                                                                    <div className="min-w-0">
                                                                        <h3 className="line-clamp-2 text-sm font-medium text-[#4A2A33]">
                                                                            {item.name}
                                                                        </h3>
                                                                        <div className="mt-2 text-sm font-light text-gray-500">
                                                                            Price:{' '}
                                                                            <span className="font-medium text-[#4A2A33]">
                                                                                {formatCurrency(item.price, storeSettings, currencies)}
                                                                            </span>
                                                                        </div>
                                                                    </div>

                                                                    {itemVariants.length > 0 && (
                                                                        <div className="flex max-w-[220px] flex-wrap items-start gap-1.5 sm:justify-end">
                                                                            {itemVariants.map(([key, value]) => (
                                                                                <span
                                                                                    key={key}
                                                                                    className="inline-flex shrink-0 rounded-full bg-white px-2.5 py-1 text-[12px] text-[#4A2A33]"
                                                                                >
                                                                                    <span className="mr-1 text-[12px] font-medium text-[#9A3B52]">
                                                                                        {key}
                                                                                    </span>
                                                                                    {String(value)}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="mt-4 flex items-end justify-between gap-4 border-t border-[#F1E8EB] pt-3">
                                                                    <span className="text-sm font-light text-gray-500">Qty: {item.quantity}</span>
                                                                    <div className="text-right">
                                                                        <p className="text-[11px] font-medium text-gray-400">Total</p>
                                                                        <p className="text-sm font-medium text-[#4A2A33]">
                                                                            {formatCurrency(itemTotal, storeSettings, currencies)}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </article>
                                                    );
                                                })}
                                                {orderData.items.length === 0 && (
                                                    <div className="rounded-[1.5rem] border border-dashed border-[#E8DDE1] bg-[#FCFAF8] p-8 text-center">
                                                        <Package className="mx-auto mb-3 h-8 w-8 text-[#9A3B52]" />
                                                        <p className="font-light text-gray-500">No items found for this order.</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-8 border-t border-[#F1E8EB] pt-8">
                                            <h2 className="mb-6 text-2xl font-light tracking-tight text-[#4A2A33]">Shipping</h2>
                                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                <div className="rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-5">
                                                    <MapPin className="mb-3 h-5 w-5 text-[#9A3B52]" />
                                                    <p className="mb-2 text-xs font-medium text-[#9A3B52]">Shipping Address</p>
                                                    <p className="text-sm leading-relaxed font-light text-[#4A2A33]">
                                                        {orderData.shipping_address.name}
                                                        <br />
                                                        {orderData.shipping_address.street}
                                                        <br />
                                                        {orderData.shipping_address.city}, {orderData.shipping_address.state}{' '}
                                                        {orderData.shipping_address.zip}
                                                        <br />
                                                        {orderData.shipping_address.country}
                                                    </p>
                                                </div>
                                                <div className="rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-5">
                                                    <MapPin className="mb-3 h-5 w-5 text-[#9A3B52]" />
                                                    <p className="mb-2 text-xs font-medium text-[#9A3B52]">Billing Address</p>
                                                    <p className="text-sm leading-relaxed font-light text-[#4A2A33]">
                                                        {orderData.billing_address.name || orderData.shipping_address.name}
                                                        <br />
                                                        {orderData.billing_address.street || orderData.shipping_address.street}
                                                        <br />
                                                        {orderData.billing_address.city || orderData.shipping_address.city},{' '}
                                                        {orderData.billing_address.state || orderData.shipping_address.state}{' '}
                                                        {orderData.billing_address.zip || orderData.shipping_address.zip}
                                                        <br />
                                                        {orderData.billing_address.country || orderData.shipping_address.country}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    <section className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm sm:p-8">
                                        <h2 className="mb-6 text-2xl font-light tracking-tight text-[#4A2A33]">What Happens Next?</h2>
                                        <div className="space-y-5">
                                            <div className="flex gap-4">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FCFAF8] text-[#9A3B52]">
                                                    <Package className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <h3 className="font-medium text-[#4A2A33]">Order Processing</h3>
                                                    <p className="mt-1 font-light text-gray-500">
                                                        We are preparing your order and will notify you when it ships.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-4">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FCFAF8] text-[#9A3B52]">
                                                    <Truck className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <h3 className="font-medium text-[#4A2A33]">Shipping Updates</h3>
                                                    <p className="mt-1 font-light text-gray-500">
                                                        Your order will be shipped via {orderData.shipping_method}. Tracking will be available from
                                                        your account.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </section>
                                </div>

                                <aside className="lg:sticky lg:top-28 lg:self-start">
                                    <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-xl shadow-rose-900/5 sm:p-8">
                                        <h2 className="mb-6 text-2xl font-light tracking-tight text-[#4A2A33]">Order Summary</h2>
                                        <div className="space-y-4 text-sm">
                                            {summaryRows.map(
                                                (row) =>
                                                    row.show && (
                                                        <div key={row.label} className="flex justify-between text-gray-500">
                                                            <span>{row.label}</span>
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
                                            <div className="border-t border-[#F1E8EB] pt-5">
                                                <div className="flex justify-between text-lg text-[#4A2A33]">
                                                    <span className="font-medium">Total</span>
                                                    <span className="font-medium">
                                                        {formatCurrency(orderData.total || 0, storeSettings, currencies)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-8 space-y-3">
                                            <Link
                                                href={generateStoreUrl('store.my-orders', store)}
                                                className="flex w-full items-center justify-center rounded-full bg-[#9A3B52] px-6 py-4 text-sm font-medium text-white transition-colors hover:bg-[#7D2E41]"
                                            >
                                                Track Your Order
                                            </Link>
                                            <Link
                                                href={generateStoreUrl('store.products', store)}
                                                className="flex w-full items-center justify-center rounded-full border border-[#E8DDE1] bg-white px-6 py-4 text-sm font-medium text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52]"
                                            >
                                                Continue Shopping
                                            </Link>
                                        </div>
                                    </div>
                                </aside>
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}
