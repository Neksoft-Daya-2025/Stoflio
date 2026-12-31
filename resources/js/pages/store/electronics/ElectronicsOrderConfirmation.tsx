import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { Check, MapPin, MessageCircle, PackageCheck, ShoppingBag, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';

interface OrderItem {
    id: number;
    name: string;
    price: number;
    quantity: number;
    image: string;
    variants?: Record<string, string> | string | null;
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

interface ElectronicsOrderConfirmationProps {
    order?: Order;
    store: any;
    storeContent?: any;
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

function parseVariants(variants?: Record<string, string> | string | null) {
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
}

export default function ElectronicsOrderConfirmation({
    order,
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = true,
    userName = '',
    whatsappRedirectUrl,
    customPages = [],
}: ElectronicsOrderConfirmationProps) {
    const { props } = usePage() as any;
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    const primaryColor = (storeContent?.theme_colors as any)?.primary || '#3A86FF';
    const [showWhatsAppPrompt, setShowWhatsAppPrompt] = useState(false);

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

    const orderData = order || defaultOrder;
    const subtotal = orderData.subtotal ?? orderData.items?.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0) ?? 0;
    const discount = orderData.discount || 0;
    const shipping = orderData.shipping || 0;
    const tax = orderData.tax || 0;
    const total = orderData.total || subtotal + shipping + tax - discount;

    const formatDate = (dateString: string) =>
        new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });

    useEffect(() => {
        if (whatsappRedirectUrl && ['WhatsApp', 'whatsapp'].includes(orderData.payment_method)) {
            window.open(whatsappRedirectUrl, '_blank');
            setShowWhatsAppPrompt(true);
        }
    }, [whatsappRedirectUrl, orderData.payment_method]);

    const handleWhatsAppClick = () => {
        if (whatsappRedirectUrl) window.open(whatsappRedirectUrl, '_blank');
    };

    return (
        <div style={{
            '--primary': primaryColor,
            '--primary-light': `${primaryColor}1a`
        } as React.CSSProperties}>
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
                theme="electronics"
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
                                <span className="font-semibold text-slate-900">Order Confirmation</span>
                            </div>
                        </div>
                    </div>

                    <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                        <div className="container mx-auto px-4">
                            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                                <div className="max-w-3xl">
                                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                                        Thank you for your electronics order
                                    </h1>
                                    <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">
                                        Your order has been placed successfully and the store team is preparing the next steps.
                                    </p>
                                </div>
                                <div className="border-l border-slate-200 pl-4">
                                    <span className="block text-xs font-medium text-slate-500">Order ID</span>
                                    <span className="mt-1 block max-w-[280px] text-lg font-bold break-all text-slate-900">{orderData.id}</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="bg-white py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            {showWhatsAppPrompt && whatsappRedirectUrl && (
                                <div className="mb-8 rounded border border-[var(--primary)] bg-[var(--primary-light)] p-5">
                                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex gap-4">
                                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-white text-[var(--primary)]">
                                                <MessageCircle className="h-5 w-5" />
                                            </span>
                                            <div>
                                                <h2 className="text-base font-bold text-slate-900">Opening WhatsApp</h2>
                                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                                    Your order confirmation will open in WhatsApp automatically.
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-3">
                                            <button
                                                type="button"
                                                onClick={handleWhatsAppClick}
                                                className="rounded bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white transition-all hover:opacity-90"
                                            >
                                                Open Now
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowWhatsAppPrompt(false)}
                                                className="rounded border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]"
                                            >
                                                Skip
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
                                <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
                                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
                                        <div className="mb-6 flex items-center gap-3 border-b border-slate-200 pb-5">
                                            <span className="flex h-12 w-12 items-center justify-center rounded bg-[var(--primary)] text-white">
                                                <PackageCheck className="h-5 w-5" />
                                            </span>
                                            <div>
                                                <span className="block text-xs font-semibold text-slate-500">Order Status</span>
                                                <span className="block text-lg font-extrabold text-[var(--primary)]">{orderData.status}</span>
                                            </div>
                                        </div>

                                        <div className="space-y-4 text-sm">
                                            <div>
                                                <span className="block text-xs font-semibold text-slate-500">Order ID</span>
                                                <span className="mt-1 block break-all font-bold text-slate-900">{orderData.id}</span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4 border-t border-slate-200 pt-4">
                                                <div>
                                                    <span className="block text-xs font-semibold text-slate-500">Date</span>
                                                    <span className="mt-1 block font-bold text-slate-900">{formatDate(orderData.date)}</span>
                                                </div>
                                                <div>
                                                    <span className="block text-xs font-semibold text-slate-500">Items</span>
                                                    <span className="mt-1 block font-bold text-slate-900">{orderData.items?.length || 0}</span>
                                                </div>
                                            </div>
                                            <div className="border-t border-slate-200 pt-4">
                                                <span className="block text-xs font-semibold text-slate-500">Payment</span>
                                                <span className="mt-1 block font-bold text-slate-900">{orderData.payment_method}</span>
                                            </div>
                                            <div>
                                                <span className="block text-xs font-semibold text-slate-500">Shipping Method</span>
                                                <span className="mt-1 block font-bold text-slate-900">{orderData.shipping_method}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="rounded-lg border border-slate-200 bg-white p-6">
                                        <h2 className="mb-5 text-lg font-bold tracking-tight text-slate-900">Fulfillment Path</h2>
                                        <div className="space-y-5">
                                            <NextStep icon={PackageCheck} title="Processing" description="The store team verifies and prepares your order." />
                                            <NextStep icon={Truck} title="Shipping" description="Tracking details are shared when dispatch is ready." />
                                            <NextStep icon={ShoppingBag} title="Delivery" description="Receive your electronics and review the order." />
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <Link
                                            href={generateStoreUrl('store.my-orders', store)}
                                            className="flex w-full items-center justify-center rounded bg-[var(--primary)] px-6 py-4 text-base font-semibold text-white shadow-lg transition-all hover:opacity-90 hover:shadow-xl"
                                        >
                                            Track Your Order
                                        </Link>
                                        <Link
                                            href={generateStoreUrl('store.products', store)}
                                            className="flex w-full items-center justify-center rounded border border-slate-200 bg-white px-6 py-4 text-base font-semibold text-slate-700 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]"
                                        >
                                            Continue Shopping
                                        </Link>
                                    </div>
                                </aside>

                                <div className="space-y-6">
                                    <div className="rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
                                        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 bg-slate-50 px-6 py-5 sm:flex-row sm:items-center">
                                            <div>
                                                <h2 className="text-2xl font-bold tracking-tight text-slate-900">Order Manifest</h2>
                                                <p className="mt-1 text-sm text-slate-500">Product details captured for confirmation and support.</p>
                                            </div>
                                            <span className="rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600">
                                                {orderData.items?.length || 0} {(orderData.items?.length || 0) === 1 ? 'item' : 'items'}
                                            </span>
                                        </div>

                                        <div className="divide-y divide-slate-100">
                                            {orderData.items?.map((item) => {
                                                const variants = parseVariants(item.variants);
                                                const itemTotal = Number(item.price || 0) * item.quantity;

                                                return (
                                                    <article key={item.id} className="grid gap-0 sm:grid-cols-[140px_1fr]">
                                                        <div className="flex min-h-36 items-center justify-center bg-slate-50 p-3">
                                                            <img
                                                                src={
                                                                    item.image
                                                                        ? getImageUrl(item.image)
                                                                        : `https://placehold.co/280x280/f8fafc/2563eb?text=${encodeURIComponent(item.name)}`
                                                                }
                                                                alt={item.name}
                                                                className="h-full max-h-32 w-full object-contain"
                                                                onError={(event) => {
                                                                    (event.target as HTMLImageElement).src =
                                                                        `https://placehold.co/280x280/f8fafc/2563eb?text=${encodeURIComponent(item.name)}`;
                                                                }}
                                                            />
                                                        </div>
                                                        <div className="flex min-h-36 flex-col justify-between gap-5 p-5">
                                                            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                                                                <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>
                                                                {Object.keys(variants).length > 0 && (
                                                                    <div className="flex flex-wrap gap-2 md:max-w-64 md:justify-end">
                                                                        {Object.entries(variants).map(([key, value]) => (
                                                                            <span
                                                                                key={key}
                                                                                className="inline-flex rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600"
                                                                            >
                                                                                <span className="text-[var(--primary)]">{key}:</span>
                                                                                <span className="ml-1">{String(value)}</span>
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
                                                                <div className="text-sm text-slate-500">
                                                                    Qty: <span className="font-bold text-slate-900">{item.quantity}</span>
                                                                    <span className="mx-1.5 text-slate-300">•</span>
                                                                    Unit:{' '}
                                                                    <span className="font-bold text-slate-900">
                                                                        {formatCurrency(item.price, storeSettings as any, currencies as any)}
                                                                    </span>
                                                                </div>
                                                                <div className="text-right">
                                                                    <span className="block text-xs font-semibold text-slate-400">TOTAL</span>
                                                                    <span className="text-lg font-extrabold text-[var(--primary)]">
                                                                        {formatCurrency(itemTotal, storeSettings as any, currencies as any)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </article>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_360px]">
                                        <div className="rounded-lg border border-slate-200 bg-white p-6">
                                            <h2 className="mb-4 flex items-center text-xl font-bold tracking-tight text-slate-900">
                                                <MapPin className="mr-2 h-5 w-5 text-[var(--primary)]" />
                                                Delivery Address
                                            </h2>
                                            <div className="text-sm leading-6 text-slate-500">
                                                <p className="font-bold text-slate-900">{orderData.shipping_address?.name}</p>
                                                <p>{orderData.shipping_address?.street}</p>
                                                <p>
                                                    {orderData.shipping_address?.city}, {orderData.shipping_address?.state} {orderData.shipping_address?.zip}
                                                </p>
                                                <p>{orderData.shipping_address?.country}</p>
                                            </div>
                                        </div>

                                        <div className="rounded-lg border border-slate-200 bg-white p-6">
                                            <h2 className="mb-6 text-xl font-bold tracking-tight text-slate-900">Payment Breakdown</h2>
                                            <div className="space-y-4 text-sm">
                                                <SummaryRow label="Subtotal" value={formatCurrency(subtotal, storeSettings as any, currencies as any)} />
                                                {discount > 0 && (
                                                    <SummaryRow
                                                        label={`Discount${orderData.coupon_code ? ` (${orderData.coupon_code})` : ''}`}
                                                        value={`-${formatCurrency(discount, storeSettings as any, currencies as any)}`}
                                                        accent
                                                    />
                                                )}
                                                <SummaryRow
                                                    label="Shipping"
                                                    value={shipping === 0 ? 'Free' : formatCurrency(shipping, storeSettings as any, currencies as any)}
                                                />
                                                <SummaryRow label="Tax" value={formatCurrency(tax, storeSettings as any, currencies as any)} />
                                                <div className="border-t border-slate-100 pt-5">
                                                    <div className="flex justify-between text-lg">
                                                        <span className="font-bold text-slate-900">Total</span>
                                                        <span className="font-extrabold text-[var(--primary)]">
                                                            {formatCurrency(total, storeSettings as any, currencies as any)}
                                                        </span>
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

function SummaryRow({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
    return (
        <div className={`flex justify-between ${accent ? 'text-[var(--primary)]' : 'text-slate-500'}`}>
            <span>{label}</span>
            <span className={accent ? 'font-semibold' : 'font-semibold text-slate-900'}>{value}</span>
        </div>
    );
}

function NextStep({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
    return (
        <div className="flex gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                <Icon className="h-5 w-5" />
            </span>
            <div>
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                <p className="mt-1 text-sm leading-5 text-slate-500">{description}</p>
            </div>
        </div>
    );
}
