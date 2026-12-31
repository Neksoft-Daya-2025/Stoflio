import CatalogPurchase from '@/components/store/CatalogPurchase';
import React, { useEffect, useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { ImageOff, Star } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface ProductProps {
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
  average_rating?: number;
  total_reviews?: number;
  onAddToCart?: (product: any, quantity: number) => void;
  onQuickView?: (product: any) => void;
  onAddToWishlist?: (product: any) => void;
  storeSettings?: any;
  currencies?: any[];
}

export default function ProductCard({
  id,
  name,
  price,
  sale_price,
  cover_image,
  category,
  stock,
  is_active,
  variants = [],
  average_rating,
  total_reviews,
  onAddToCart,
  onQuickView,
  onAddToWishlist,
  storeSettings = {},
  currencies = []
}: ProductProps) {
  const { props } = usePage();
  const store = props.store;
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isWishlistLoading, setIsWishlistLoading] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [cover_image]);
  
  const isWishlisted = isInWishlist(id);

  const hasVariants = variants && variants.length > 0;
  const isOnSale = sale_price && parseFloat(sale_price as any) < parseFloat(price as any);
  const isInStock = stock > 0 && is_active;

  // Currency-aware price formatting
  const formatPrice = (amount: number | string) => {
    return formatCurrency(amount, storeSettings, currencies);
  };

  const discountPercent = isOnSale
    ? Math.round((1 - parseFloat(sale_price as any) / parseFloat(price as any)) * 100)
    : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isInStock || isAddingToCart) return;
    
    if (hasVariants) {
      if (onQuickView) {
        onQuickView({ id, name, price, sale_price, cover_image, category, stock, is_active, variants });
      } else {
        router.visit(generateStoreUrl('store.product', store, { id }));
      }
      return;
    }
    
    setIsAddingToCart(true);
    try {
      await addToCart({ id, name, price, sale_price, cover_image, category, stock, is_active }, variants, 1);
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWishlistLoading) return;
    
    setIsWishlistLoading(true);
    try {
      await toggleWishlist(id);
    } finally {
      setIsWishlistLoading(false);
    }
  };

  return (
    <div className="group relative flex flex-col">

      {/* ── Image wrapper ─────────────────────────────── */}
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-50 mb-5">

        <Link href={generateStoreUrl('store.product', store, { id })} className="block w-full h-full">
          {cover_image && !imageFailed ? <img
            src={getImageUrl(cover_image)}
            alt={name}
            className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-1000 ease-out"
            onError={() => setImageFailed(true)}
          /> : <div role="img" aria-label={`Image unavailable for ${name}`} className="flex h-full w-full flex-col items-center justify-center gap-3 bg-stone-100 p-6 text-center text-stone-500"><ImageOff className="h-8 w-8" strokeWidth={1} /><span className="text-xs">{cover_image ? 'Image unavailable' : 'Image not supplied'}</span></div>}
        </Link>

        {/* Overlay to darken image slightly on hover for contrast */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

        {/* Out of stock overlay */}
        {!isInStock && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex items-center justify-center pointer-events-none z-10">
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase !bg-gray-900 text-white px-5 py-2.5">
              Sold Out
            </span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
          {isOnSale && (
            <span className="!bg-gray-900 text-white text-[10px] font-bold px-3 py-1.5 uppercase tracking-widest">
              −{discountPercent}%
            </span>
          )}
          {hasVariants && (
            <span className="!bg-gray-900 text-white text-[10px] font-bold px-3 py-1.5 uppercase tracking-widest">
              OPTIONS
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-4 right-4 w-9 h-9 !bg-gray-900 flex items-center justify-center z-20
                     opacity-100 lg:opacity-0 group-hover:opacity-100 lg:translate-x-2 group-hover:translate-x-0
                     transition-all duration-300 hover:!bg-black"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={isWishlisted ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={1.5}
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? 'text-red-500 fill-red-500' : 'text-white'
            }`}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
            />
          </svg>
        </button>

        {/* Add to Cart */}
        <div className="absolute inset-x-4 bottom-4 lg:translate-y-4 opacity-100 lg:opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out z-20">
          <CatalogPurchase productName={name} productId={id}><button
            onClick={handleAddToCart}
            disabled={!isInStock || isAddingToCart}
            className={`w-full py-3 text-[11px] font-bold uppercase tracking-widest transition-all ${
              !isInStock
                ? '!bg-gray-200 text-gray-500 cursor-not-allowed backdrop-blur-sm'
                : isAddingToCart
                ? '!bg-gray-700 text-white cursor-wait'
                : '!bg-gray-900 text-white hover:!bg-black'
            }`}
          >
            {isAddingToCart
              ? 'Added'
              : hasVariants
              ? 'Select Options'
              : isInStock
              ? 'Add to Cart'
              : 'Out of Stock'}
          </button></CatalogPurchase>
        </div>
      </div>

      {/* ── Product info ──────────────────────────────── */}
      <div className="flex flex-col gap-1.5 px-1">

        {/* Category label */}
        {category && (
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
            {category.name}
          </span>
        )}

        {/* Product name & Price */}
        <div className="flex justify-between items-start gap-4">
          <Link href={generateStoreUrl('store.product', store, { id })} className="flex-1">
            <h3 className="text-sm font-medium text-gray-900 group-hover:text-gray-500 transition-colors leading-snug line-clamp-2">
              {name}
            </h3>
          </Link>
          
          {/* Price */}
          <div className="flex flex-col items-end gap-0.5 whitespace-nowrap mt-0.5">
            {isOnSale ? (
              <>
                <span className="text-sm font-bold text-gray-900">
                  {formatPrice(parseFloat(sale_price as any))}
                </span>
                <span className="text-xs text-gray-400 line-through font-medium">
                  {formatPrice(parseFloat(price as any))}
                </span>
              </>
            ) : (
              <span className="text-sm font-bold text-gray-900">
                {formatPrice(parseFloat(price as any))}
              </span>
            )}
          </div>
        </div>

        {/* Rating */}
        {(total_reviews ?? 0) > 0 && (
          <div className="flex items-center">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => {
                const rating = average_rating || 0;
                return (
                  <Star
                    key={star}
                    className={`h-3 w-3 ${star <= Math.floor(Number(rating)) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                  />
                );
              })}
            </div>
            <span className="text-xs text-gray-500 ml-1">
              ({Number(average_rating || 0).toFixed(1)})
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

