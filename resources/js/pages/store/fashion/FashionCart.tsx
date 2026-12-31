import { useCart } from '@/contexts/CartContext';
import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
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
    name?: string;
}

interface PageData {
    storeSettings?: StoreSettingsData;
    currencies?: CurrencyData[];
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
    variants?: Record<string, string>;
    selected_variants?: Record<string, string>;
    category?: {
        id?: number;
        name?: string;
    };
}

interface CartSummaryData {
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
}

interface FashionCartProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
    cartItems: CartItemData[];
    cartSummary: CartSummaryData;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
}

interface FashionCartBodyProps {
    store: StoreData;
}

function FashionCartBody({ store }: FashionCartBodyProps) {
    const { props } = usePage<PageData>();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    const { items, updateQuantity, removeItem, summary, refreshCart } = useCart();
    const initialRefreshCart = useRef(refreshCart);

    const dynamicCartItems = items as CartItemData[];
    const dynamicSummary = summary;

    useEffect(() => {
        initialRefreshCart.current();
    }, []);

    const handleQuantityChange = async (id: number, newQuantity: number, stock: number) => {
        const quantity = Math.min(Math.max(newQuantity, 1), stock || 1);
        await updateQuantity(id, quantity);
    };

    const handleRemoveItem = async (id: number) => {
        await removeItem(id);
        await refreshCart();
    };

    return (
        <section className="py-12 lg:py-20">
            <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                <div className="mb-8 flex flex-col justify-between gap-3 border-b border-[#F1E8EB] pb-5 sm:flex-row sm:items-end">
                    <div>
                        <p className="mb-2 text-xs font-medium text-[#9A3B52]">Your Bag</p>
                        <h1 className="text-3xl font-light tracking-tight text-[#4A2A33]">Shopping Cart</h1>
                    </div>
                    <p className="text-sm font-light text-gray-500">
                        {dynamicCartItems.length} {dynamicCartItems.length === 1 ? 'item' : 'items'} selected
                    </p>
                </div>

                {dynamicCartItems.length > 0 ? (
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
                        <div className="space-y-5">
                            {dynamicCartItems.map((item) => {
                                const variants = item.selected_variants || item.variants || {};
                                const displayImage = item.cover_image || item.image || '';

                                return (
                                    <article
                                        key={item.id}
                                        className="grid grid-cols-[110px_1fr] gap-5 rounded-[2rem] border border-[#F1E8EB] bg-white p-4 shadow-sm transition-shadow hover:shadow-xl hover:shadow-rose-900/5 sm:grid-cols-[140px_1fr] sm:p-5"
                                    >
                                        <Link
                                            href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })}
                                            className="aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#FCFAF8]"
                                        >
                                            <img
                                                src={getImageUrl(displayImage)}
                                                alt={item.name}
                                                className="h-full w-full object-cover"
                                                onError={(event) => {
                                                    (event.target as HTMLImageElement).src =
                                                        `https://placehold.co/300x380/fcfaf8/9A3B52?text=${encodeURIComponent(item.name)}`;
                                                }}
                                            />
                                        </Link>

                                        <div className="flex min-w-0 flex-col justify-between gap-4">
                                            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                                                <div className="min-w-0">
                                                    {item.category?.name && (
                                                        <p className="mb-2 text-xs font-medium text-[#9A3B52]">{item.category.name}</p>
                                                    )}
                                                    <h2 className="mb-3 text-xl leading-snug font-light text-[#4A2A33]">
                                                        <Link
                                                            href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })}
                                                            className="transition-colors hover:text-[#9A3B52]"
                                                        >
                                                            {item.name}
                                                        </Link>
                                                    </h2>
                                                </div>

                                                {Object.keys(variants).length > 0 && (
                                                    <div className="flex max-w-[240px] flex-wrap items-start gap-1.5 sm:justify-end">
                                                        {Object.entries(variants).map(([key, value]) => (
                                                            <span
                                                                key={key}
                                                                className="inline-flex shrink-0 items-center rounded-full border border-[#F1E8EB] bg-[#FCFAF8] px-3 py-1.5 text-xs leading-none text-[#4A2A33]"
                                                            >
                                                                <span className="font-medium text-[#9A3B52]">{key}:</span>
                                                                <span className="ml-1 font-medium">{String(value)}</span>
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                {item.sale_price ? (
                                                    <>
                                                        <span className="text-lg font-medium text-[#4A2A33]">
                                                            {formatCurrency(item.sale_price, storeSettings, currencies)}
                                                        </span>
                                                        <span className="text-sm text-gray-400 line-through">
                                                            {formatCurrency(item.price, storeSettings, currencies)}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="text-lg font-medium text-[#4A2A33]">
                                                        {formatCurrency(item.price, storeSettings, currencies)}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-4">
                                                <div className="flex items-center rounded-full bg-[#FCFAF8] p-1">
                                                    <button
                                                        onClick={() => handleQuantityChange(item.id, item.quantity - 1, item.stock)}
                                                        className="flex h-9 w-9 items-center justify-center rounded-full text-[#4A2A33] transition-colors hover:bg-white"
                                                        aria-label="Decrease quantity"
                                                    >
                                                        <Minus className="h-4 w-4" />
                                                    </button>
                                                    <span className="min-w-10 text-center text-sm font-medium text-[#4A2A33]">{item.quantity}</span>
                                                    <button
                                                        onClick={() => handleQuantityChange(item.id, item.quantity + 1, item.stock)}
                                                        className="flex h-9 w-9 items-center justify-center rounded-full text-[#4A2A33] transition-colors hover:bg-white"
                                                        aria-label="Increase quantity"
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </button>
                                                </div>

                                                <button
                                                    onClick={() => handleRemoveItem(item.id)}
                                                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8DDE1] text-gray-400 transition-colors hover:border-[#9A3B52] hover:bg-[#9A3B52] hover:text-white"
                                                    aria-label="Remove item"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        <aside className="lg:sticky lg:top-28 lg:self-start">
                            <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-xl shadow-rose-900/5 sm:p-8">
                                <h2 className="mb-6 text-2xl font-light tracking-tight text-[#4A2A33]">Order Summary</h2>

                                <div className="space-y-4 text-sm">
                                    <div className="flex justify-between text-gray-500">
                                        <span>Subtotal</span>
                                        <span className="font-medium text-[#4A2A33]">
                                            {formatCurrency(dynamicSummary.subtotal, storeSettings, currencies)}
                                        </span>
                                    </div>
                                    {dynamicSummary.discount > 0 && (
                                        <div className="flex justify-between text-[#9A3B52]">
                                            <span>Discount</span>
                                            <span>-{formatCurrency(dynamicSummary.discount, storeSettings, currencies)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-gray-500">
                                        <span>Shipping</span>
                                        <span className="font-medium text-[#4A2A33]">
                                            {dynamicSummary.shipping === 0
                                                ? 'Free'
                                                : formatCurrency(dynamicSummary.shipping, storeSettings, currencies)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-gray-500">
                                        <span>Tax</span>
                                        <span className="font-medium text-[#4A2A33]">
                                            {formatCurrency(dynamicSummary.tax, storeSettings, currencies)}
                                        </span>
                                    </div>
                                    <div className="border-t border-[#F1E8EB] pt-5">
                                        <div className="flex justify-between text-lg text-[#4A2A33]">
                                            <span className="font-medium">Total</span>
                                            <span className="font-medium">{formatCurrency(dynamicSummary.total, storeSettings, currencies)}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 space-y-3">
                                    <Link
                                        href={generateStoreUrl('store.checkout', store)}
                                        className="flex w-full items-center justify-center rounded-full bg-[#9A3B52] px-6 py-4 text-sm font-medium text-white transition-colors hover:bg-[#7D2E41]"
                                    >
                                        Proceed to Checkout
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
                ) : (
                    <div className="rounded-[2.5rem] border border-[#F1E8EB] bg-white px-6 py-24 text-center shadow-sm">
                        <ShoppingBag className="mx-auto mb-6 h-16 w-16 text-[#D8C6CD]" />
                        <h2 className="mb-4 text-3xl font-light tracking-tight text-[#4A2A33]">Your cart is empty</h2>
                        <p className="mx-auto mb-8 max-w-md font-light text-gray-500">
                            Discover polished pieces for your wardrobe and add your favourites to your bag.
                        </p>
                        <Link
                            href={generateStoreUrl('store.products', store)}
                            className="inline-flex rounded-full bg-[#9A3B52] px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-[#7D2E41]"
                        >
                            Start Shopping
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}

function FashionCartContent({ store = {}, storeContent, cartCount = 0, wishlistCount = 0, isLoggedIn = false, customPages = [] }: FashionCartProps) {
    return (
        <StoreLayout
            storeName={store.name}
            logo={store.logo}
            cartCount={cartCount}
            wishlistCount={wishlistCount}
            isLoggedIn={isLoggedIn}
            customPages={customPages.length > 0 ? customPages : undefined}
            storeContent={storeContent}
            storeId={store.id}
            theme={store.theme}
        >
            <main className="min-h-screen bg-[#FCFAF8]">
                <section className="border-b border-[#F1E8EB] bg-[#FCFAF8] py-4">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <nav className="flex items-center text-sm font-light">
                            <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 transition-colors hover:text-[#9A3B52]">
                                Home
                            </Link>
                            <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                            <span className="text-[#4A2A33]">Shopping Cart</span>
                        </nav>
                    </div>
                </section>
                <FashionCartBody store={store} />
            </main>
        </StoreLayout>
    );
}

export default function FashionCart(props: FashionCartProps) {
    return (
        <>
            <Head title={`Shopping Cart - ${props.store.name || 'Store'}`} />
            <FashionCartContent {...props} />
        </>
    );
}
