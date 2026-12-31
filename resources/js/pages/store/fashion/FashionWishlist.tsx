import CatalogPurchase from '@/components/store/CatalogPurchase';
import { FashionProductCard } from '@/components/store/fashion';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { ChevronRight, Heart, ShoppingCart, Trash2 } from 'lucide-react';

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

interface WishlistItemData {
    id: number;
    product_id?: number;
    name: string;
    price: number;
    sale_price?: number | null;
    cover_image?: string;
    stock: number;
    is_active?: boolean;
    variants?: Array<{
        name: string;
        values: string[];
    }>;
    category?: {
        id?: number;
        name?: string;
    };
}

interface RelatedProductData {
    id: number;
    name: string;
    price: number;
    sale_price?: number | null;
    cover_image?: string;
    stock?: number;
    is_active?: boolean;
    variants?: Array<{
        name: string;
        values: string[];
    }>;
    category?: {
        id?: number;
        name?: string;
    };
}

interface FashionWishlistProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
    wishlistItems: WishlistItemData[];
    relatedProducts: RelatedProductData[];
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
}

interface FashionWishlistBodyProps {
    store: StoreData;
    relatedProducts: RelatedProductData[];
}

function FashionWishlistBody({ store, relatedProducts }: FashionWishlistBodyProps) {
    const { props } = usePage<PageData>();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    const { items, removeFromWishlist, loading } = useWishlist();
    const { addToCart, loading: cartLoading } = useCart();
    const dynamicWishlistItems = items as WishlistItemData[];

    const handleRemoveFromWishlist = async (item: WishlistItemData) => {
        await removeFromWishlist(item.product_id || item.id);
    };

    const handleAddToCart = async (item: WishlistItemData) => {
        if (item.variants && Array.isArray(item.variants) && item.variants.length > 0) {
            window.location.href = generateStoreUrl('store.product', store, { id: item.product_id || item.id });
            return;
        }

        await addToCart(
            {
                id: item.product_id || item.id,
                name: item.name,
                price: item.price,
                sale_price: item.sale_price,
                cover_image: item.cover_image,
            },
            {},
        );
    };

    return (
        <>
            <section className="py-12 lg:py-20">
                <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                    <div className="mb-8 flex flex-col justify-between gap-3 border-b border-[#F1E8EB] pb-5 sm:flex-row sm:items-end">
                        <div>
                            <p className="mb-2 text-xs font-medium text-[#9A3B52]">Saved Styles</p>
                            <h1 className="text-3xl font-light tracking-tight text-[#4A2A33]">Your Wishlist</h1>
                        </div>
                        <p className="text-sm font-light text-gray-500">
                            {dynamicWishlistItems.length} {dynamicWishlistItems.length === 1 ? 'piece' : 'pieces'} saved
                        </p>
                    </div>

                    {dynamicWishlistItems.length > 0 ? (
                        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {dynamicWishlistItems.map((item) => {
                                const productId = item.product_id || item.id;
                                const isUnavailable = item.stock <= 0 || item.is_active === false;

                                return (
                                    <article
                                        key={item.id}
                                        className="group overflow-hidden rounded-[2rem] border border-[#F1E8EB] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-900/5"
                                    >
                                        <div className="relative aspect-[4/5] overflow-hidden bg-[#FCFAF8]">
                                            <Link href={generateStoreUrl('store.product', store, { id: productId })} className="block h-full w-full">
                                                <img
                                                    src={getImageUrl(item.cover_image)}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                    onError={(event) => {
                                                        (event.target as HTMLImageElement).src =
                                                            `https://placehold.co/500x650/fcfaf8/9A3B52?text=${encodeURIComponent(item.name)}`;
                                                    }}
                                                />
                                            </Link>

                                            {isUnavailable && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-[#4A2A33]/20 backdrop-blur-[2px]">
                                                    <span className="rounded-full bg-white px-5 py-2 text-sm font-medium text-[#4A2A33]">
                                                        Out of Stock
                                                    </span>
                                                </div>
                                            )}

                                            <button
                                                onClick={() => handleRemoveFromWishlist(item)}
                                                disabled={loading}
                                                className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#4A2A33] shadow-lg shadow-black/10 transition-colors hover:bg-[#9A3B52] hover:text-white disabled:opacity-50"
                                                aria-label="Remove from wishlist"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>

                                        <div className="p-6">
                                            {item.category?.name && <p className="mb-2 text-xs font-medium text-[#9A3B52]">{item.category.name}</p>}
                                            <h2 className="mb-3 line-clamp-2 text-xl leading-snug font-light text-[#4A2A33]">
                                                <Link
                                                    href={generateStoreUrl('store.product', store, { id: productId })}
                                                    className="transition-colors hover:text-[#9A3B52]"
                                                >
                                                    {item.name}
                                                </Link>
                                            </h2>

                                            <div className="mb-5 flex flex-wrap items-center gap-2">
                                                {item.sale_price ? (
                                                    <>
                                                        <span className="font-medium text-[#4A2A33]">
                                                            {formatCurrency(item.sale_price, storeSettings, currencies)}
                                                        </span>
                                                        <span className="text-sm text-gray-400 line-through">
                                                            {formatCurrency(item.price, storeSettings, currencies)}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="font-medium text-[#4A2A33]">
                                                        {formatCurrency(item.price, storeSettings, currencies)}
                                                    </span>
                                                )}
                                            </div>

                                            <CatalogPurchase><button
                                                onClick={() => handleAddToCart(item)}
                                                disabled={cartLoading || isUnavailable}
                                                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#9A3B52] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#7D2E41] disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <ShoppingCart className="h-4 w-4" />
                                                {item.variants && item.variants.length > 0 ? 'Select Options' : 'Add to Cart'}
                                            </button></CatalogPurchase>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="rounded-[2.5rem] border border-[#F1E8EB] bg-white px-6 py-24 text-center shadow-sm">
                            <Heart className="mx-auto mb-6 h-16 w-16 text-[#D8C6CD]" />
                            <h2 className="mb-4 text-3xl font-light tracking-tight text-[#4A2A33]">Your wishlist is empty</h2>
                            <p className="mx-auto mb-8 max-w-md font-light text-gray-500">
                                Save the pieces you love and build a curated collection for your next purchase.
                            </p>
                            <Link
                                href={generateStoreUrl('store.products', store)}
                                className="inline-flex rounded-full bg-[#9A3B52] px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-[#7D2E41]"
                            >
                                Continue Shopping
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            {relatedProducts.length > 0 && (
                <section className="bg-white py-16 lg:py-24">
                    <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                        <div className="mx-auto mb-12 flex max-w-3xl flex-col items-center text-center">
                            <div className="mb-6 h-1 w-16 rounded-full bg-[#9A3B52]"></div>
                            <h2 className="mb-4 text-3xl font-light tracking-tight text-[#4A2A33] md:text-5xl">You May Also Like</h2>
                            <p className="max-w-xl font-light text-gray-500">Explore more polished fashion pieces selected for your style.</p>
                        </div>

                        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                            {relatedProducts.slice(0, 4).map((product) => (
                                <FashionProductCard
                                    key={product.id}
                                    product={{
                                        id: product.id,
                                        name: product.name,
                                        price: product.price,
                                        sale_price: product.sale_price,
                                        cover_image: product.cover_image || '',
                                        variants: product.variants,
                                        stock: product.stock ?? 1,
                                        is_active: product.is_active ?? true,
                                        category:
                                            product.category?.id && product.category.name
                                                ? { id: product.category.id, name: product.category.name }
                                                : undefined,
                                    }}
                                    storeSettings={storeSettings}
                                    currencies={currencies}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}

function FashionWishlistContent({
    store = {},
    storeContent,
    relatedProducts = [],
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: FashionWishlistProps) {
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
                            <span className="text-[#4A2A33]">Wishlist</span>
                        </nav>
                    </div>
                </section>

                <FashionWishlistBody store={store} relatedProducts={relatedProducts} />
            </main>
        </StoreLayout>
    );
}

export default function FashionWishlist(props: FashionWishlistProps) {
    return (
        <>
            <Head title={`Wishlist - ${props.store.name || 'Store'}`} />
            <FashionWishlistContent {...props} />
        </>
    );
}
