import { useWishlist } from '@/contexts/WishlistContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link, router, usePage } from '@inertiajs/react';
import { Eye, Heart, Star } from 'lucide-react';
import React, { useState } from 'react';
import AddToCartButton from '../AddToCartButton';

interface FashionProductCardProps {
    product: {
        id: number;
        name: string;
        price: number;
        sale_price?: number | null;
        cover_image: string;
        category?: { id: number; name: string };
        stock: number;
        is_active: boolean;
        variants?: Array<{
            name: string;
            values: string[];
        }>;
    };
    storeSettings?: any;
    currencies?: any[];
}

export default function FashionProductCard({ product, storeSettings, currencies }: FashionProductCardProps) {
    const { props } = usePage();
    const store = props.store;
    const finalStoreSettings = storeSettings || props.storeSettings || {};
    const finalCurrencies = currencies || props.currencies || [];
    const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();

    const [isHovered, setIsHovered] = useState(false);

    const isProductInWishlist = isInWishlist(product.id);
    const hasVariants = product.variants && Array.isArray(product.variants) && product.variants.length > 0;
    const isOnSale = product.sale_price && parseFloat(product.sale_price) < parseFloat(product.price);
    const isInStock = product.stock > 0 && product.is_active;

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
            className="group relative overflow-hidden rounded-[2rem] border border-gray-100 bg-white transition-all duration-500 hover:border-gray-200 hover:shadow-xl hover:shadow-rose-900/5"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Product Image */}
            <Link
                href={generateStoreUrl('store.product', store, { id: product.id })}
                className="relative block aspect-[4/5] overflow-hidden bg-[#FCFAF8]"
            >
                <img
                    src={getImageUrl(product.cover_image)}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/400x500/fcfaf8/9A3B52?text=${encodeURIComponent(product.name)}`;
                    }}
                />

                {/* Overlay for out of stock products */}
                {!isInStock && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#9A3B52]/10 backdrop-blur-[2px]">
                        <span className="rounded-full bg-white px-6 py-2 text-sm font-medium text-[#4A2A33] shadow-sm">Out of Stock</span>
                    </div>
                )}

                {/* Badges */}
                <div className="absolute top-5 left-5 z-20 flex flex-col items-start gap-2">
                    {isOnSale && (
                        <span className="rounded-full bg-[#9A3B52] px-4 py-1.5 text-xs font-medium text-white shadow-md shadow-rose-900/20">
                            Sale
                        </span>
                    )}
                    {hasVariants && (
                        <span className="rounded-full border border-gray-100 bg-white px-4 py-1.5 text-xs font-medium text-[#4A2A33] shadow-md shadow-black/5">
                            Options
                        </span>
                    )}
                </div>

                {/* Quick actions overlay */}
                <div
                    className={`absolute inset-0 z-10 flex items-center justify-center gap-3 bg-black/5 transition-all duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
                >
                    <div
                        className={`flex transform items-center gap-3 transition-transform duration-500 ${isHovered ? 'translate-y-0' : 'translate-y-4'}`}
                    >
                        <button
                            onClick={handleAddToWishlist}
                            disabled={wishlistLoading}
                            className="group/wishlist rounded-full bg-white p-3.5 text-[#4A2A33] shadow-lg shadow-black/10 transition-colors hover:bg-[#9A3B52] hover:text-white"
                            aria-label={isProductInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                        >
                            <Heart
                                className={`h-5 w-5 ${
                                    isProductInWishlist
                                        ? 'fill-[#9A3B52] text-[#9A3B52] group-hover/wishlist:fill-white group-hover/wishlist:text-white'
                                        : 'group-hover/wishlist:text-white'
                                }`}
                            />
                        </button>
                        <button
                            onClick={handleQuickView}
                            className="rounded-full bg-white p-3.5 text-[#4A2A33] shadow-lg shadow-black/10 transition-colors hover:bg-[#9A3B52] hover:text-white"
                            aria-label="Quick view"
                        >
                            <Eye className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </Link>

            {/* Product Info */}
            <div className="flex flex-col items-center p-6 text-center">
                {product.category && (
                    <Link
                        href={generateStoreUrl('store.products', store) + '?category=' + product.category.id}
                        className="text-gray-400st mb-2 block text-xs transition-colors hover:text-[#9A3B52]"
                    >
                        {product.category.name}
                    </Link>
                )}

                <Link href={generateStoreUrl('store.product', store, { id: product.id })} className="block w-full">
                    <h3 className="mb-3 line-clamp-2 text-lg font-medium text-[#4A2A33] transition-colors hover:text-[#9A3B52]">{product.name}</h3>
                </Link>

                {/* Rating */}
                {(product.total_reviews > 0 || product.reviews_count > 0) && (
                    <div className="mb-3 flex items-center justify-center">
                        <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => {
                                const rating = product.average_rating || product.rating || 0;
                                return (
                                    <Star
                                        key={star}
                                        className={`h-3.5 w-3.5 ${star <= Math.floor(Number(rating)) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                                    />
                                );
                            })}
                        </div>
                        <span className="ml-2 text-xs font-medium text-gray-500">
                            ({Number(product.average_rating || product.rating || 0).toFixed(1)})
                        </span>
                    </div>
                )}

                {/* Price */}
                <div className="mt-auto mb-6">
                    {isOnSale ? (
                        <div className="flex items-center justify-center gap-3">
                            <span className="text-lg font-semibold text-[#9A3B52]">
                                {formatCurrency(product.sale_price || 0, finalStoreSettings, finalCurrencies)}
                            </span>
                            <span className="text-sm text-gray-400 line-through">
                                {formatCurrency(product.price, finalStoreSettings, finalCurrencies)}
                            </span>
                        </div>
                    ) : (
                        <span className="text-lg font-semibold text-[#4A2A33]">
                            {formatCurrency(product.price, finalStoreSettings, finalCurrencies)}
                        </span>
                    )}
                </div>

                {/* Add to cart button - Using Standard Theme Styles */}
                <AddToCartButton
                    product={product}
                    store={store}
                    className="w-full rounded-full bg-[#9A3B52] py-3.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#7D2E41]"
                />
            </div>
        </div>
    );
}
