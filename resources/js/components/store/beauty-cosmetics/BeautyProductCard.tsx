import CatalogPurchase from '@/components/store/CatalogPurchase';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link, router, usePage } from '@inertiajs/react';
import React, { useState } from 'react';

interface BeautyProductCardProps {
    product: {
        id: number;
        name: string;
        price: number;
        sale_price?: number | null;
        cover_image?: string;
        image?: string;
        category?: { id: number; name: string };
        stock?: number;
        is_active?: boolean;
        variants?: any;
        average_rating?: number;
        total_reviews?: number;
        reviews_count?: number;
        rating?: number;
    };
    storeSettings?: any;
    currencies?: any[];
}

export default function BeautyProductCard({ product, storeSettings, currencies }: BeautyProductCardProps) {
    const { props } = usePage();
    const store = props.store;
    const finalStoreSettings = storeSettings || props.storeSettings || {};
    const finalCurrencies = currencies || props.currencies || [];
    const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
    const { addToCart, loading: cartLoading } = useCart();

    const [isHovered, setIsHovered] = useState(false);

    const isProductInWishlist = isInWishlist(product.id);
    const hasVariants = product.variants &&
        ((Array.isArray(product.variants) && product.variants.length > 0) ||
            (typeof product.variants === 'string' && product.variants.trim() !== '' && product.variants !== '[]'));
    const isOnSale = !!(product.sale_price && parseFloat(String(product.sale_price)) < parseFloat(String(product.price)));
    const isInStock = (product.stock === undefined || product.stock > 0) && product.is_active !== false;
    const discountPercentage = isOnSale
        ? Math.round(((parseFloat(String(product.price)) - parseFloat(String(product.sale_price!))) / parseFloat(String(product.price))) * 100)
        : 0;

    const handleWishlist = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        await toggleWishlist(product.id);
    };

    const handleQuickView = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        router.visit(generateStoreUrl('store.product', store, { id: product.id }));
    };

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isInStock) return;
        if (hasVariants) {
            router.visit(generateStoreUrl('store.product', store, { id: product.id }));
            return;
        }
        await addToCart(product);
    };

    const coverImage = product.cover_image || product.image;
    const storeContent = (props as any).storeContent || {};
    const primaryColor = storeContent?.theme_colors?.primary || '#EF7B8E';

    return (
        <div
            className="group relative bg-white p-3 rounded-2xl border border-[var(--primary-light)] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] hover:shadow-xl hover:border-[var(--primary)] transition-all duration-500"
            style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Image Container */}
            <div className="relative overflow-hidden rounded-xl aspect-[4/5] bg-stone-50 cursor-pointer" onClick={handleQuickView}>
                <img
                    src={coverImage
                        ? getImageUrl(coverImage)
                        : `https://placehold.co/600x800/fdf2f8/e11d48?text=${encodeURIComponent(product.name)}`
                    }
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-105"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/600x800/fdf2f8/e11d48?text=${encodeURIComponent(product.name)}`;
                    }}
                />

                {/* Sale/Status Badges (Top Left) - Filled Style */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                    {!isInStock && (
                        <span className="bg-gray-900/90 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1.5 rounded-md tracking-widest uppercase shadow-sm">
                            Sold Out
                        </span>
                    )}
                    {isInStock && isOnSale && (
                        <span className="bg-[var(--primary)] text-white text-[10px] font-bold px-3 py-1.5 rounded-md tracking-widest uppercase shadow-sm">
                            -{discountPercentage}%
                        </span>
                    )}
                </div>

                {/* Variant Badge (Top Right) - Border Style */}
                {hasVariants && (
                    <div className="absolute top-3 right-3 z-10">
                        <span className="bg-white/90 backdrop-blur-sm border border-[var(--primary)] text-[var(--primary)] text-[10px] font-bold px-3 py-1.5 rounded-md tracking-widest uppercase shadow-sm">
                            Options
                        </span>
                    </div>
                )}


            </div>

            {/* Info Section (Below Image) */}
            <div className="pt-4 pb-2 px-2 flex justify-between items-end gap-3">
                <div className="flex flex-col flex-1 overflow-hidden">
                    {/* Category */}
                    {product.category && (
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--primary)] mb-1 truncate">
                            {product.category.name}
                        </span>
                    )}

                    {/* Title */}
                    <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
                        <h3 className="font-serif text-lg text-gray-900 line-clamp-1 mb-1 hover:text-[var(--primary)] transition-colors">
                            {product.name}
                        </h3>
                    </Link>

                    {/* Rating */}
                    {((product.total_reviews || 0) > 0 || (product.reviews_count || 0) > 0) && (
                        <div className="flex items-center gap-1 mb-1">
                            <div className="flex">
                                {[1, 2, 3, 4, 5].map((star) => {
                                    const rating = product.average_rating || product.rating || 0;
                                    return (
                                        <svg
                                            key={star}
                                            className={`w-3 h-3 ${star <= Math.floor(Number(rating)) ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-200'}`}
                                            viewBox="0 0 20 20"
                                        >
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    );
                                })}
                            </div>
                            <span className="text-[10px] text-gray-400 ml-1">({product.total_reviews || product.reviews_count || 0})</span>
                        </div>
                    )}

                    {/* Price */}
                    <div className="flex items-baseline gap-2 mt-1">
                        {isOnSale ? (
                            <>
                                <span className="text-lg font-bold text-[var(--primary)]">
                                    {formatCurrency(product.sale_price || 0, finalStoreSettings, finalCurrencies)}
                                </span>
                                <span className="text-sm font-medium text-gray-400 line-through">
                                    {formatCurrency(product.price, finalStoreSettings, finalCurrencies)}
                                </span>
                            </>
                        ) : (
                            <span className="text-lg font-bold text-gray-900">
                                {formatCurrency(product.price, finalStoreSettings, finalCurrencies)}
                            </span>
                        )}
                    </div>
                </div>

                {/* Action Buttons Row */}
                <div className="flex items-center gap-1.5 shrink-0">
                    {/* Quick View Button */}
                    <button
                        onClick={handleQuickView}
                        className="w-10 h-10 shrink-0 rounded-lg border border-[var(--primary)] flex items-center justify-center transition-all duration-300 text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white hover:opacity-90"
                        aria-label="Quick view"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                    </button>

                    {/* Wishlist Button */}
                    <button
                        onClick={handleWishlist}
                        disabled={wishlistLoading}
                        className="w-10 h-10 shrink-0 rounded-lg border border-[var(--primary)] flex items-center justify-center transition-all duration-300 disabled:opacity-50 text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white hover:opacity-90"
                        aria-label={isProductInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                        <svg
                            className={`w-5 h-5 transition-colors ${isProductInWishlist ? 'fill-current' : 'fill-none'}`}
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                    </button>

                    {/* Add to Cart Button */}
                    <CatalogPurchase productName={product.name}><button
                        onClick={handleAddToCart}
                        disabled={cartLoading || !isInStock}
                        className={`w-10 h-10 shrink-0 rounded-lg flex items-center justify-center transition-all duration-300 shadow-sm ${
                            cartLoading || !isInStock
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-[var(--primary)] text-white hover:opacity-90'
                        }`}
                        aria-label="Add to cart"
                    >
                        {hasVariants ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                        )}
                    </button></CatalogPurchase>
                </div>
            </div>
        </div>
    );
}