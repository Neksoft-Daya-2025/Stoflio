import { useWishlist } from '@/contexts/WishlistContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link, router, usePage } from '@inertiajs/react';
import { Eye, Heart, Star, Zap } from 'lucide-react';
import React, { useState } from 'react';
import AddToCartButton from '../AddToCartButton';

interface ElectronicsProductCardProps {
    product: {
        id: number;
        name: string;
        price: number;
        sale_price?: number | null;
        cover_image: string;
        category?: { id: number; name: string };
        stock: number;
        is_active: boolean;
        variants?: unknown;
        average_rating?: number;
        total_reviews?: number;
        reviews_count?: number;
        rating?: number;
    };
    storeSettings?: CurrencySettings;
    currencies?: Currency[];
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

interface StoreData {
    id?: number;
    slug?: string;
    theme?: string;
}

interface PageProps {
    store?: StoreData;
    storeSettings?: CurrencySettings;
    currencies?: Currency[];
}

export default function ElectronicsProductCard({ product, storeSettings, currencies }: ElectronicsProductCardProps) {
    const { props } = usePage<PageProps>();
    const store = props.store;
    const finalStoreSettings = storeSettings || props.storeSettings || {};
    const finalCurrencies = currencies || props.currencies || [];
    const storeContent = (props as any).storeContent;
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';
    
    const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();

    const [isHovered, setIsHovered] = useState(false);

    const isProductInWishlist = isInWishlist(product.id);
    const hasVariants = product.variants && Array.isArray(product.variants) && product.variants.length > 0;
    const isOnSale = !!(product.sale_price && parseFloat(String(product.sale_price)) < parseFloat(String(product.price)));
    const isInStock = product.stock > 0 && product.is_active;
    const cartProduct = {
        ...product,
        sale_price: product.sale_price ?? undefined,
    };
    const discountPercentage = isOnSale
        ? Math.round(((parseFloat(String(product.price)) - parseFloat(String(product.sale_price!))) / parseFloat(String(product.price))) * 100)
        : 0;

    const handleQuickView = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        router.visit(generateStoreUrl('store.product', store, { id: product.id }));
    };

    const handleAddToWishlist = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        await toggleWishlist(product.id);
    };

    return (
        <div
            className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{ '--primary': primaryColor } as React.CSSProperties}
        >
            {/* Product Image */}
            <Link href={generateStoreUrl('store.product', store, { id: product.id })} className="relative block overflow-hidden bg-slate-50">
                <div className="flex aspect-square items-center justify-center p-6">
                    <img
                        src={getImageUrl(product.cover_image)}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src =
                                `https://placehold.co/480x480/f8fafc/3b82f6?text=${encodeURIComponent(product.name)}`;
                        }}
                    />
                </div>

                {/* Overlay for out of stock products */}
                {!isInStock && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/75 backdrop-blur-sm">
                        <span className="rounded bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Out of Stock</span>
                    </div>
                )}

                {/* Badges */}
                {(isOnSale || hasVariants) && (
                    <div className="absolute top-4 left-4 z-10 flex flex-col items-start gap-2">
                        {isOnSale && (
                            <span className="inline-flex items-center rounded bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-white">
                                <Zap className="mr-1 h-3 w-3" />
                                {discountPercentage}% off
                            </span>
                        )}
                        {hasVariants && <span className="rounded bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">Options</span>}
                    </div>
                )}

                {/* Quick actions */}
                <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                    <button
                        onClick={handleAddToWishlist}
                        disabled={wishlistLoading}
                        className="group/wishlist rounded bg-white p-2.5 text-[var(--primary)] shadow-sm ring-1 ring-slate-200 transition-colors hover:bg-[var(--primary)] hover:text-white hover:ring-[var(--primary)] disabled:cursor-not-allowed"
                        aria-label={isProductInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                        <Heart
                            className={`h-4 w-4 ${
                                isProductInWishlist
                                    ? 'fill-[var(--primary)] group-hover/wishlist:fill-white'
                                    : 'fill-white group-hover/wishlist:fill-[var(--primary)]'
                            }`}
                        />
                    </button>
                    <button
                        onClick={handleQuickView}
                        className={`rounded bg-white p-2.5 text-[var(--primary)] shadow-sm ring-1 ring-slate-200 transition-all duration-300 hover:bg-[var(--primary)] hover:text-white hover:ring-[var(--primary)] ${
                            isHovered ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0'
                        }`}
                        aria-label="Quick view"
                    >
                        <Eye className="h-4 w-4" />
                    </button>
                </div>
            </Link>

            {/* Product Info */}
            <div className="flex flex-1 flex-col border-t border-slate-100 p-5">
                <div className="mb-3 flex items-center gap-3">
                    {product.category ? (
                        <Link
                            href={generateStoreUrl('store.products', store) + '?category=' + product.category.id}
                            className="line-clamp-1 text-xs font-semibold text-[var(--primary)] transition-all hover:opacity-80"
                        >
                            {product.category.name}
                        </Link>
                    ) : (
                        <span className="text-xs font-semibold text-[var(--primary)]">Electronics</span>
                    )}
                </div>

                <Link href={generateStoreUrl('store.product', store, { id: product.id })} className="block">
                    <h3 className="line-clamp-2 text-lg leading-snug font-bold text-slate-900 transition-colors hover:text-[var(--primary)]">
                        {product.name}
                    </h3>
                </Link>

                {/* Rating */}
                {((product.total_reviews || 0) > 0 || (product.reviews_count || 0) > 0) && (
                    <div className="mt-3 flex items-center">
                        <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => {
                                const rating = product.average_rating || product.rating || 0;
                                return (
                                    <Star
                                        key={star}
                                        className={`h-3.5 w-3.5 ${star <= Math.floor(rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                                    />
                                );
                            })}
                        </div>
                        <span className="ml-2 text-xs font-medium text-slate-500">
                            {Number(product.average_rating || product.rating || 0).toFixed(1)}
                        </span>
                        <span className="ml-1 text-xs text-slate-400">({product.total_reviews || product.reviews_count || 0})</span>
                    </div>
                )}

                <div className="pt-4">
                    <div className="mb-4 flex items-end justify-between gap-3 border-t border-slate-100 pt-3">
                        <div>
                            {isOnSale ? (
                                <div className="flex flex-wrap items-baseline gap-2">
                                    <span className="text-xl font-extrabold text-[var(--primary)]">
                                        {formatCurrency(product.sale_price || 0, finalStoreSettings, finalCurrencies)}
                                    </span>
                                    <span className="text-sm text-slate-400 line-through">
                                        {formatCurrency(product.price, finalStoreSettings, finalCurrencies)}
                                    </span>
                                </div>
                            ) : (
                                <span className="text-xl font-extrabold text-slate-900">
                                    {formatCurrency(product.price, finalStoreSettings, finalCurrencies)}
                                </span>
                            )}
                        </div>

                        {isInStock ? (
                            <div className="mb-1 flex items-center text-xs font-semibold text-[var(--primary)]">
                                <span className="mr-2 h-2 w-2 rounded-full bg-[var(--primary)]"></span>
                                In stock
                            </div>
                        ) : (
                            <div className="mb-1 flex items-center text-xs font-semibold text-slate-500">
                                <span className="mr-2 h-2 w-2 rounded-full bg-slate-400"></span>
                                Sold out
                            </div>
                        )}
                    </div>

                    <AddToCartButton
                        product={cartProduct}
                        store={store}
                        className="w-full rounded bg-[var(--primary)] py-3 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90"
                    />
                </div>
            </div>
        </div>
    );
}
