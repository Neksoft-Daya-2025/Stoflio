import ElectronicsProductCard from '@/components/store/electronics/ElectronicsProductCard';
import { useCart } from '@/contexts/CartContext';
import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface StoreData {
    id: number;
    name?: string;
    logo?: string;
    theme?: string;
    slug?: string;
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

interface PageData {
    storeSettings?: CurrencySettings;
    currencies?: Currency[];
}

interface CartItemData {
    id: number;
    product_id?: number;
    name: string;
    price: number;
    sale_price?: number | null;
    cover_image?: string;
    image?: string;
    quantity: number;
    stock: number;
    is_active?: boolean;
    variants?: Record<string, string> | string | null;
    selected_variants?: Record<string, string>;
    category?: {
        id?: number;
        name?: string;
    };
    product?: {
        id: number;
        name: string;
        price: number;
        sale_price?: number | null;
        cover_image?: string;
        stock: number;
        is_active?: boolean;
        category?: {
            id?: number;
            name?: string;
        };
    };
}

interface CartSummaryData {
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
}

interface RelatedProductData {
    id: number;
    name: string;
    price: number;
    sale_price?: number | null;
    cover_image?: string;
    stock: number;
    is_active?: boolean;
    variants?: unknown;
    average_rating?: number;
    total_reviews?: number;
    reviews_count?: number;
    category?: {
        id?: number;
        name?: string;
    };
}

interface CustomPage {
    id: number;
    name: string;
    href: string;
}

interface ElectronicsCartProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
    cartItems?: CartItemData[];
    cartSummary?: CartSummaryData;
    subtotal?: number;
    tax?: number;
    shipping?: number;
    total?: number;
    relatedProducts?: RelatedProductData[];
    customPages?: CustomPage[];
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
}

interface ElectronicsCartBodyProps {
    store: StoreData;
    cartItems: CartItemData[];
    cartSummary: CartSummaryData;
    relatedProducts: RelatedProductData[];
}

function parseVariants(variants?: Record<string, string> | string | null, selectedVariants?: Record<string, string>) {
    if (selectedVariants && Object.keys(selectedVariants).length > 0) return selectedVariants;
    if (!variants) return {};
    if (typeof variants === 'string') {
        try {
            const parsedVariants = JSON.parse(variants);
            return parsedVariants && typeof parsedVariants === 'object' && !Array.isArray(parsedVariants) ? parsedVariants : {};
        } catch {
            return {};
        }
    }
    return variants;
}

function ElectronicsCartBody({ store, cartItems, cartSummary, relatedProducts }: ElectronicsCartBodyProps) {
    const { props } = usePage<PageData>();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    const { items, updateQuantity, removeItem, loading, refreshCart, summary } = useCart();
    const initialRefreshCart = useRef(refreshCart);
    const [hasRefreshed, setHasRefreshed] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [couponApplied, setCouponApplied] = useState(false);
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [couponTotal, setCouponTotal] = useState<number | null>(null);
    const [couponMessage, setCouponMessage] = useState('');
    const [couponError, setCouponError] = useState('');
    const [couponSubmitting, setCouponSubmitting] = useState(false);
    const storeContent = (props as any).storeContent;
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';

    useEffect(() => {
        initialRefreshCart.current().finally(() => setHasRefreshed(true));
    }, []);

    const dynamicCartItems = (hasRefreshed ? items : cartItems) as CartItemData[];
    const dynamicSummary = hasRefreshed ? summary : cartSummary;
    const displayDiscount = couponApplied ? couponDiscount : dynamicSummary.discount || 0;
    const displayTotal = couponApplied && couponTotal !== null ? couponTotal : dynamicSummary.total || 0;

    const handleCouponSubmit = async () => {
        if (couponApplied) {
            setCouponApplied(false);
            setCouponCode('');
            setCouponDiscount(0);
            setCouponTotal(null);
            setCouponMessage('');
            setCouponError('');
            return;
        }

        if (!couponCode.trim()) {
            setCouponMessage('');
            setCouponError('Please enter a coupon code.');
            return;
        }

        setCouponSubmitting(true);
        setCouponMessage('');
        setCouponError('');

        try {
            const response = await fetch(route('api.coupon.validate'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    store_id: store.id,
                    coupon_code: couponCode.trim(),
                    shipping_method_id: null,
                }),
            });

            const data: {
                valid?: boolean;
                message?: string;
                discount?: number;
                new_total?: number;
            } = await response.json();

            if (data.valid) {
                setCouponApplied(true);
                setCouponDiscount(Number(data.discount) || 0);
                setCouponTotal(Number(data.new_total) || null);
                setCouponMessage(data.message || 'Coupon applied successfully.');
                return;
            }

            setCouponError(data.message || 'Coupon could not be applied.');
        } catch {
            setCouponError('Error validating coupon. Please try again.');
        } finally {
            setCouponSubmitting(false);
        }
    };

    const handleQuantityChange = async (itemId: number, quantity: number, stock: number) => {
        const nextQuantity = Math.min(Math.max(quantity, 1), stock || 1);
        await updateQuantity(itemId, nextQuantity);
    };

    const handleRemoveItem = async (itemId: number) => {
        await removeItem(itemId);
        await refreshCart();
    };

    return (
        <div 
            className="min-h-screen bg-white"
            style={{ 
                '--primary': primaryColor,
                '--primary-light': `${primaryColor}1a`
            } as React.CSSProperties}
        >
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
                        <span className="font-semibold text-slate-900">Cart</span>
                    </div>
                </div>
            </div>

            <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                        <div className="max-w-2xl">
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Shopping Cart</h1>
                            <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">
                                Review your selected electronics before moving to secure checkout.
                            </p>
                        </div>
                        <div className="border-l border-slate-200 pl-4">
                            <span className="block text-xs font-medium text-slate-500">Cart Items</span>
                            <span className="mt-1 block text-xl font-bold text-slate-900">{dynamicCartItems.length}</span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    {dynamicCartItems.length > 0 ? (
                        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
                            <div className="space-y-4">
                                {dynamicCartItems.map((item) => {
                                    const product = item.product || item;
                                    const productId = item.product_id || product.id || item.id;
                                    const displayImage = product.cover_image || item.cover_image || item.image || '';
                                    const variants = parseVariants(item.variants, item.selected_variants);
                                    const hasDiscount = !!(
                                        (product.sale_price || item.sale_price) &&
                                        parseFloat(String(product.sale_price || item.sale_price)) < parseFloat(String(product.price || item.price))
                                    );
                                    const itemPrice = parseFloat(
                                        String(hasDiscount ? product.sale_price || item.sale_price : product.price || item.price || 0),
                                    );
                                    const originalPrice = parseFloat(String(product.price || item.price || 0));
                                    const stock = product.stock || item.stock || 1;

                                    return (
                                        <article
                                            key={item.id}
                                            className="group overflow-hidden rounded-lg border border-slate-200 bg-white transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70"
                                        >
                                            <div className="grid gap-0 sm:grid-cols-[150px_1fr]">
                                                <Link
                                                    href={generateStoreUrl('store.product', store, { id: productId })}
                                                    className="flex min-h-40 items-center justify-center overflow-hidden bg-slate-50 p-3 sm:h-full"
                                                >
                                                    <img
                                                        src={getImageUrl(displayImage)}
                                                        alt={product.name || item.name}
                                                        className="h-full w-full scale-110 object-contain transition-transform duration-500 group-hover:scale-115"
                                                        onError={(event) => {
                                                            (event.target as HTMLImageElement).src =
                                                                `https://placehold.co/360x360/f8fafc/2563eb?text=${encodeURIComponent(product.name || item.name)}`;
                                                        }}
                                                    />
                                                </Link>

                                                <div className="flex min-w-0 flex-col justify-between gap-5 p-5">
                                                    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                                                        <div className="min-w-0">
                                                            {(item.category?.name || product.category?.name) && (
                                                                <p className="mb-2 text-xs font-semibold text-[var(--primary)]">
                                                                    {item.category?.name || product.category?.name}
                                                                </p>
                                                            )}
                                                            <h2 className="text-xl leading-snug font-bold text-slate-900">
                                                                <Link
                                                                    href={generateStoreUrl('store.product', store, { id: productId })}
                                                                    className="transition-colors hover:text-[var(--primary)]"
                                                                >
                                                                    {product.name || item.name}
                                                                </Link>
                                                            </h2>
                                                        </div>

                                                        {Object.keys(variants).length > 0 && (
                                                            <div className="flex max-w-[260px] flex-wrap items-start gap-2 md:justify-end">
                                                                {Object.entries(variants).map(([key, value]) => (
                                                                    <span
                                                                        key={key}
                                                                        className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600"
                                                                    >
                                                                        <span className="text-[var(--primary)]">{key}:</span>
                                                                        <span className="ml-1">{String(value)}</span>
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 md:flex-row md:items-end md:justify-between">
                                                        <div>
                                                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                                                <span className="text-xl font-extrabold text-slate-900">
                                                                    {formatCurrency(itemPrice, storeSettings, currencies)}
                                                                </span>
                                                                {hasDiscount && (
                                                                    <span className="text-sm text-slate-400 line-through">
                                                                        {formatCurrency(originalPrice, storeSettings, currencies)}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="text-sm font-medium text-slate-500">
                                                                Item total:{' '}
                                                                <span className="font-bold text-[var(--primary)]">
                                                                    {formatCurrency(itemPrice * item.quantity, storeSettings, currencies)}
                                                                </span>
                                                            </p>
                                                        </div>

                                                        <div className="flex flex-wrap items-center gap-3">
                                                            <div className="flex items-center rounded border border-slate-200 bg-slate-50 p-1">
                                                                <button
                                                                    onClick={() => handleQuantityChange(item.id, item.quantity - 1, stock)}
                                                                    disabled={item.quantity <= 1 || loading}
                                                                    className="flex h-10 w-10 items-center justify-center rounded text-slate-600 transition-colors hover:bg-[var(--primary-light)] hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-40"
                                                                    aria-label="Decrease quantity"
                                                                >
                                                                    <Minus className="h-4 w-4" />
                                                                </button>
                                                                <span className="min-w-10 text-center text-sm font-bold text-slate-900">
                                                                    {loading ? (
                                                                        <span className="mx-auto block h-4 w-4 animate-spin rounded-full border-2 border-[var(--primary)] border-t-transparent"></span>
                                                                    ) : (
                                                                        item.quantity
                                                                    )}
                                                                </span>
                                                                <button
                                                                    onClick={() => handleQuantityChange(item.id, item.quantity + 1, stock)}
                                                                    disabled={item.quantity >= stock || loading}
                                                                    className="flex h-10 w-10 items-center justify-center rounded text-slate-600 transition-colors hover:bg-[var(--primary-light)] hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-40"
                                                                    aria-label="Increase quantity"
                                                                >
                                                                    <Plus className="h-4 w-4" />
                                                                </button>
                                                            </div>

                                                            <button
                                                                onClick={() => handleRemoveItem(item.id)}
                                                                disabled={loading}
                                                                className="flex h-12 w-12 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                                                aria-label="Remove item"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>

                            <aside className="lg:sticky lg:top-28 lg:self-start">
                                <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70">
                                    <h2 className="mb-6 text-2xl font-bold tracking-tight text-slate-900">Order Summary</h2>

                                    <div className="mb-6 rounded bg-slate-50 p-4">
                                        <label htmlFor="cart-coupon" className="mb-2 block text-sm font-semibold text-slate-700">
                                            Coupon Code
                                        </label>
                                        <div className="flex">
                                            <input
                                                id="cart-coupon"
                                                type="text"
                                                value={couponCode}
                                                onChange={(event) => {
                                                    setCouponCode(event.target.value);
                                                    setCouponError('');
                                                    setCouponMessage('');
                                                }}
                                                onKeyDown={(event) => {
                                                    if (event.key === 'Enter') handleCouponSubmit();
                                                }}
                                                placeholder="Enter coupon code"
                                                disabled={couponApplied || couponSubmitting}
                                                className="min-w-0 flex-1 rounded-l border border-r-0 border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[var(--primary)] focus:ring-2 focus:outline-none disabled:bg-slate-100"
                                            />
                                            <button
                                                type="button"
                                                onClick={handleCouponSubmit}
                                                disabled={couponSubmitting}
                                                className={`rounded-r px-4 py-3 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                                                    couponApplied ? 'bg-slate-900 hover:bg-slate-800' : 'bg-[var(--primary)] hover:opacity-90'
                                                }`}
                                            >
                                                {couponSubmitting ? 'Checking' : couponApplied ? 'Remove' : 'Apply'}
                                            </button>
                                        </div>
                                        {couponMessage && <p className="mt-2 text-sm font-medium text-[var(--primary)]">{couponMessage}</p>}
                                        {couponError && <p className="mt-2 text-sm font-medium text-red-600">{couponError}</p>}
                                    </div>

                                    <div className="space-y-4 text-sm">
                                        <div className="flex justify-between text-slate-500">
                                            <span>Subtotal</span>
                                            <span className="font-semibold text-slate-900">
                                                {formatCurrency(dynamicSummary.subtotal || 0, storeSettings, currencies)}
                                            </span>
                                        </div>
                                        {displayDiscount > 0 && (
                                            <div className="flex justify-between text-[var(--primary)]">
                                                <span>Discount</span>
                                                <span>-{formatCurrency(displayDiscount, storeSettings, currencies)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between text-slate-500">
                                            <span>Shipping</span>
                                            <span className="font-semibold text-slate-900">
                                                {(dynamicSummary.shipping || 0) === 0
                                                    ? 'Free'
                                                    : formatCurrency(dynamicSummary.shipping || 0, storeSettings, currencies)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-slate-500">
                                            <span>Tax</span>
                                            <span className="font-semibold text-slate-900">
                                                {formatCurrency(dynamicSummary.tax || 0, storeSettings, currencies)}
                                            </span>
                                        </div>
                                        <div className="border-t border-slate-100 pt-5">
                                            <div className="flex justify-between text-lg">
                                                <span className="font-bold text-slate-900">Total</span>
                                                <span className="font-extrabold text-[var(--primary)]">
                                                    {formatCurrency(displayTotal, storeSettings, currencies)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 space-y-3">
                                        <Link
                                            href={generateStoreUrl('store.checkout', store)}
                                            className="flex w-full items-center justify-center rounded bg-[var(--primary)] px-6 py-4 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90"
                                        >
                                            Proceed to Checkout
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Link>
                                        <Link
                                            href={generateStoreUrl('store.products', store)}
                                            className="flex w-full items-center justify-center rounded border border-slate-200 bg-white px-6 py-4 text-sm font-semibold text-slate-700 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]"
                                        >
                                            Continue Shopping
                                        </Link>
                                    </div>
                                </div>
                            </aside>
                        </div>
                    ) : (
                        <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
                            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                <ShoppingCart className="h-8 w-8" />
                            </div>
                            <h2 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">Your cart is empty</h2>
                            <p className="mx-auto mb-8 max-w-md text-sm leading-6 text-slate-500">
                                Add electronics and accessories to your cart before starting checkout.
                            </p>
                            <Link
                                href={generateStoreUrl('store.products', store)}
                                className="inline-flex items-center justify-center rounded bg-[var(--primary)] px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90"
                            >
                                Browse Products
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            {relatedProducts.length > 0 && (
                <section className="border-t border-slate-200 bg-white py-14 lg:py-16">
                    <div className="container mx-auto px-4">
                        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div className="max-w-2xl">
                                <h2 className="text-3xl font-bold tracking-tight text-slate-900">Related Products</h2>
                                <p className="mt-3 text-sm leading-6 text-slate-500">Browse more electronics that pair well with your cart.</p>
                            </div>
                            <Link
                                href={generateStoreUrl('store.products', store)}
                                className="inline-flex items-center justify-center rounded bg-[var(--primary)] px-7 py-3.5 text-sm font-semibold whitespace-nowrap text-white shadow-lg transition-all hover:opacity-90"
                            >
                                View All Products
                                <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {relatedProducts.slice(0, 4).map((product) => (
                                <ElectronicsProductCard
                                    key={product.id}
                                    product={{
                                        id: product.id,
                                        name: product.name,
                                        price: product.price,
                                        sale_price: product.sale_price,
                                        cover_image: product.cover_image || '',
                                        category: product.category,
                                        stock: product.stock,
                                        is_active: product.is_active !== false,
                                        variants: product.variants,
                                        average_rating: product.average_rating,
                                        total_reviews: product.total_reviews,
                                        reviews_count: product.reviews_count,
                                    }}
                                    storeSettings={storeSettings}
                                    currencies={currencies}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
}

export default function ElectronicsCart({
    store,
    storeContent,
    cartItems = [],
    cartSummary,
    subtotal = 0,
    tax = 0,
    shipping = 0,
    total = 0,
    relatedProducts = [],
    customPages = [],
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
}: ElectronicsCartProps) {
    const summary = cartSummary || {
        subtotal,
        discount: 0,
        shipping,
        tax,
        total,
    };

    return (
        <>
            <Head title={`Shopping Cart - ${store.name || 'Store'}`} />
            <StoreLayout
                storeName={store.name}
                logo={store.logo}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                customPages={customPages}
                storeContent={storeContent}
                storeId={store.id}
                theme={store.theme}
            >
                <ElectronicsCartBody store={store} cartItems={cartItems} cartSummary={summary} relatedProducts={relatedProducts} />
            </StoreLayout>
        </>
    );
}
