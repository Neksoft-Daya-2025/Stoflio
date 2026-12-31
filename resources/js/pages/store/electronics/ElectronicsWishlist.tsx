import CatalogPurchase from '@/components/store/CatalogPurchase';
import ElectronicsProductCard from '@/components/store/electronics/ElectronicsProductCard';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Eye, Heart, ShoppingCart, Star, Trash2, Zap } from 'lucide-react';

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

interface ProductData {
    id: number;
    product_id?: number;
    name: string;
    price: number;
    sale_price?: number | null;
    cover_image?: string;
    stock: number;
    is_active?: boolean;
    average_rating?: number;
    total_reviews?: number;
    reviews_count?: number;
    variants?: unknown;
    category?: {
        id?: number;
        name?: string;
    };
    product?: ProductData;
}

interface CustomPage {
    id: number;
    name: string;
    href: string;
}

interface ElectronicsWishlistProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
    wishlistItems: ProductData[];
    relatedProducts?: ProductData[];
    customPages?: CustomPage[];
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
}

interface ElectronicsWishlistBodyProps {
    store: StoreData;
    relatedProducts?: ProductData[];
}

function hasProductVariants(variants: unknown): boolean {
    if (!variants) return false;
    if (typeof variants === 'string') {
        const trimmedVariants = variants.trim();
        return trimmedVariants !== '' && trimmedVariants !== '[]' && trimmedVariants !== '{}';
    }
    if (Array.isArray(variants)) return variants.length > 0;
    if (typeof variants === 'object') return Object.keys(variants).length > 0;
    return false;
}

function ElectronicsWishlistBody({ store, relatedProducts = [] }: ElectronicsWishlistBodyProps) {
    const { props } = usePage<PageData>();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    const { items, removeFromWishlist, loading } = useWishlist();
    const { addToCart, loading: cartLoading } = useCart();
    const wishlistProducts = items as ProductData[];
    const storeContent = (props as any).storeContent;
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';

    const handleRemoveFromWishlist = async (item: ProductData) => {
        await removeFromWishlist(item.product_id || item.id);
    };

    const handleAddToCart = async (item: ProductData) => {
        const product = item.product || item;

        if (hasProductVariants(product.variants)) {
            router.visit(generateStoreUrl('store.product', store, { id: product.product_id || product.id }));
            return;
        }

        await addToCart(
            {
                id: product.product_id || product.id,
                name: product.name,
                price: product.price,
                sale_price: product.sale_price ?? undefined,
                cover_image: product.cover_image,
                stock: product.stock,
                is_active: product.is_active !== false,
            },
            {},
        );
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
                        <span className="font-semibold text-slate-900">Wishlist</span>
                    </div>
                </div>
            </div>

            <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                        <div className="max-w-2xl">
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Your Wishlist</h1>
                            <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">
                                Keep your preferred devices and accessories ready for quick comparison and checkout.
                            </p>
                        </div>
                        <div className="border-l border-slate-200 pl-4">
                            <span className="block text-xs font-medium text-slate-500">Saved Items</span>
                            <span className="mt-1 block text-xl font-bold text-slate-900">{wishlistProducts.length}</span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-12 lg:py-16">
                <div className="container mx-auto px-4">
                    {wishlistProducts.length > 0 ? (
                        <>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                {wishlistProducts.map((item) => {
                                    const product = item.product || item;
                                    const productId = product.product_id || product.id;
                                    const isOnSale = !!(
                                        product.sale_price && parseFloat(String(product.sale_price)) < parseFloat(String(product.price))
                                    );
                                    const isInStock = product.stock > 0 && product.is_active !== false;
                                    const rating = product.average_rating || 0;
                                    const reviewCount = product.total_reviews || product.reviews_count || 0;
                                    const discountPercentage = isOnSale
                                        ? Math.round(
                                              ((parseFloat(String(product.price)) - parseFloat(String(product.sale_price))) /
                                                  parseFloat(String(product.price))) *
                                                  100,
                                          )
                                        : 0;

                                    return (
                                        <article
                                            key={item.id}
                                            className="group flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70"
                                        >
                                            <div className="relative bg-slate-50">
                                                <Link
                                                    href={generateStoreUrl('store.product', store, { id: productId })}
                                                    className="flex aspect-square items-center justify-center p-5"
                                                >
                                                    <img
                                                        src={getImageUrl(product.cover_image || '')}
                                                        alt={product.name}
                                                        className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                                                        onError={(event) => {
                                                            (event.target as HTMLImageElement).src =
                                                                `https://placehold.co/480x480/f8fafc/2563eb?text=${encodeURIComponent(product.name)}`;
                                                        }}
                                                    />
                                                </Link>

                                                {isOnSale && (
                                                    <span className="absolute top-4 left-4 inline-flex items-center rounded bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-white">
                                                        <Zap className="mr-1 h-3 w-3" />
                                                        {discountPercentage}% off
                                                    </span>
                                                )}

                                                {!isInStock && (
                                                    <div className="absolute inset-0 flex items-center justify-center bg-white/75 backdrop-blur-sm">
                                                        <span className="rounded bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
                                                            Out of Stock
                                                        </span>
                                                    </div>
                                                )}

                                                <button
                                                    onClick={() => handleRemoveFromWishlist(item)}
                                                    disabled={loading}
                                                    className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                                    aria-label="Remove from wishlist"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>

                                            <div className="flex flex-1 flex-col border-t border-slate-100 p-5">
                                                {product.category?.name && (
                                                    <p className="mb-3 text-xs font-semibold text-[var(--primary)]">{product.category.name}</p>
                                                )}

                                                <Link href={generateStoreUrl('store.product', store, { id: productId })}>
                                                    <h3 className="line-clamp-2 text-lg leading-snug font-bold text-slate-900 transition-colors hover:text-[var(--primary)]">
                                                        {product.name}
                                                    </h3>
                                                </Link>

                                                {(rating > 0 || reviewCount > 0) && (
                                                    <div className="mt-3 flex items-center">
                                                        <div className="flex">
                                                            {[1, 2, 3, 4, 5].map((star) => (
                                                                <Star
                                                                    key={star}
                                                                    className={`h-3.5 w-3.5 ${star <= Math.floor(rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                                                />
                                                            ))}
                                                        </div>
                                                        <span className="ml-2 text-xs font-medium text-slate-500">{Number(rating).toFixed(1)}</span>
                                                        {reviewCount > 0 && <span className="ml-1 text-xs text-slate-400">({reviewCount})</span>}
                                                    </div>
                                                )}

                                                <div className="mt-auto pt-5">
                                                    <div className="mb-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                                                        <div>
                                                            {isOnSale ? (
                                                                <div className="flex flex-wrap items-baseline gap-2">
                                                                    <span className="text-xl font-extrabold text-[var(--primary)]">
                                                                        {formatCurrency(product.sale_price || 0, storeSettings, currencies)}
                                                                    </span>
                                                                    <span className="text-sm text-slate-400 line-through">
                                                                        {formatCurrency(product.price, storeSettings, currencies)}
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                <span className="text-xl font-extrabold text-slate-900">
                                                                    {formatCurrency(product.price, storeSettings, currencies)}
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div
                                                            className={`mb-1 flex items-center text-xs font-semibold ${isInStock ? 'text-[var(--primary)]' : 'text-slate-500'}`}
                                                        >
                                                            <span
                                                                className={`mr-2 h-2 w-2 rounded-full ${isInStock ? 'bg-[var(--primary)]' : 'bg-slate-400'}`}
                                                            ></span>
                                                            {isInStock ? 'In stock' : 'Sold out'}
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <CatalogPurchase><button
                                                            onClick={() => handleAddToCart(item)}
                                                            disabled={cartLoading || !isInStock}
                                                            className="flex h-12 flex-1 items-center justify-center rounded bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
                                                        >
                                                            <ShoppingCart className="mr-2 h-4 w-4" />
                                                            {hasProductVariants(product.variants) ? 'Select Options' : 'Add to Cart'}
                                                        </button></CatalogPurchase>
                                                        <Link
                                                            href={generateStoreUrl('store.product', store, { id: productId })}
                                                            className="flex h-12 w-12 items-center justify-center rounded border border-slate-200 bg-white text-[var(--primary)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                                                            aria-label="View product"
                                                        >
                                                            <Eye className="h-5 w-5" />
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        </>
                    ) : (
                        <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white px-6 py-20 text-center shadow-sm">
                            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                <Heart className="h-8 w-8" />
                            </div>
                            <h2 className="mb-3 text-3xl font-bold tracking-tight text-slate-900">Your wishlist is empty</h2>
                            <p className="mx-auto mb-8 max-w-md text-sm leading-6 text-slate-500">
                                Save electronics you want to compare later and build a shortlist for your next order.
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
                                <p className="mt-3 text-sm leading-6 text-slate-500">
                                    Discover more electronics selected from the same store collection.
                                </p>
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

function ElectronicsWishlistContent({
    store,
    storeContent,
    relatedProducts = [],
    customPages = [],
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
}: ElectronicsWishlistProps) {
    return (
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
            <ElectronicsWishlistBody store={store} relatedProducts={relatedProducts} />
        </StoreLayout>
    );
}

export default function ElectronicsWishlist(props: ElectronicsWishlistProps) {
    return (
        <>
            <Head title={`Wishlist - ${props.store.name}`} />
            <ElectronicsWishlistContent {...props} />
        </>
    );
}
