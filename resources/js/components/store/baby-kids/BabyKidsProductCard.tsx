import React, { useState } from 'react';
import { Heart, Eye, Star } from 'lucide-react';
import { Link, router, usePage } from '@inertiajs/react';
import { useWishlist } from '@/contexts/WishlistContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { generateStoreUrl } from '@/utils/store-url-helper';
import AddToCartButton from '@/components/store/AddToCartButton';

interface ProductProps {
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
    average_rating?: number;
    total_reviews?: number;
  };
  storeSettings?: any;
  currencies?: any[];
  storeContent?: any;
}

export default function BabyKidsProductCard({
  product,
  storeSettings,
  currencies,
  storeContent,
}: ProductProps) {
  const { id, name, price, sale_price, cover_image, category, stock, is_active, variants = [], average_rating, total_reviews } = product;
  const displayImage = cover_image || (product as any).image;
  const { props } = usePage();
  const store = props.store;
  const finalStoreSettings = storeSettings || props.storeSettings || {};
  const finalCurrencies = currencies || props.currencies || [];
  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();

  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';

  const isProductInWishlist = isInWishlist(id);
  const hasVariants = variants && Array.isArray(variants) && variants.length > 0;
  const isOnSale = sale_price && parseFloat(String(sale_price)) < parseFloat(String(price));
  const isInStock = stock > 0 && is_active !== false;

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.visit(generateStoreUrl('store.product', store, { id }));
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(id);
  };

  const productUrl = generateStoreUrl('store.product', store, { id });

  const discountPercentage = isOnSale ? Math.round(((price - sale_price!) / price) * 100) : 0;

  return (
    <div
      className="group relative bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl overflow-hidden transition-all duration-500 flex flex-col h-full border border-[#EAE4F2]"
      style={{ '--primary': primaryColor } as React.CSSProperties}
    >

      {/* ─── Image Area ─── */}
      <div className="relative aspect-[3/4] sm:aspect-[4/5] w-full overflow-hidden bg-[#EFECF3] flex-shrink-0 cursor-pointer" onClick={handleQuickView}>
        <img
          src={getImageUrl(displayImage)}
          alt={name}
          className={`w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-105 ${!isInStock ? 'opacity-50 grayscale' : ''}`}
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://placehold.co/600x800/EAF1F3/5A8B9C?text=${encodeURIComponent(name)}`;
          }}
        />

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-[var(--primary)]/0 group-hover:bg-[var(--primary)]/10 transition-colors duration-500"></div>

        {/* Badges */}
        <div className="absolute top-2 left-2 sm:top-4 sm:left-4 flex flex-col items-start gap-1 sm:gap-2 z-10">
          {!isInStock ? (
            <span className="bg-white/95 backdrop-blur-sm border border-[#EAE4F2] text-[#837398] px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[11px] font-extrabold">
              Sold Out
            </span>
          ) : isOnSale ? (
            <span className="bg-[var(--primary)] text-white px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[11px] font-extrabold">
              -{discountPercentage}%
            </span>
          ) : null}
          {hasVariants && (
            <span className="bg-white/95 backdrop-blur-sm border border-[#EAE4F2] text-[var(--primary)] px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[9px] sm:text-[11px] font-extrabold">
              Options
            </span>
          )}
        </div>

        {/* Hover Action Bar (Desktop only, slides up from bottom of image) */}
        <div className="absolute bottom-4 left-4 right-4 z-10 transform translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 ease-out hidden sm:flex gap-2">

          {/* Quick View Button */}
          <button
            onClick={handleQuickView}
            className="w-11 h-11 flex-shrink-0 rounded-2xl bg-white/95 backdrop-blur-md text-[var(--primary)] flex items-center justify-center hover:bg-[var(--primary)] hover:text-white transition-all duration-300"
          >
            <Eye className="w-4 h-4" />
          </button>

          {/* Add to Cart Button */}
          <AddToCartButton
            product={product}
            store={store}
            isShowOption={true}
            className="flex-1 h-11 rounded-2xl flex items-center justify-center gap-2 font-bold text-sm transition-all duration-300 bg-white/95 backdrop-blur-md text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white disabled:bg-white/90 disabled:text-[#A99CB8] disabled:cursor-not-allowed"
          />

          {/* Wishlist Button */}
          <button
            onClick={handleWishlist}
            disabled={wishlistLoading}
            className={`w-11 h-11 flex-shrink-0 rounded-2xl flex items-center justify-center transition-all duration-300 ${isProductInWishlist
                ? 'bg-[var(--primary)] text-white'
                : 'bg-white/95 backdrop-blur-md text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white'
              }`}
          >
            <Heart className={`w-4 h-4 ${isProductInWishlist ? 'fill-current' : ''}`} />
          </button>

        </div>
      </div>

      {/* ─── Content Area ─── */}
      <div className="flex flex-col flex-1 p-2.5 sm:p-4 lg:p-5 bg-white cursor-pointer" onClick={() => router.visit(productUrl)}>
        <div className="flex justify-between items-start mb-1 sm:mb-1.5 gap-1.5 sm:gap-2">
          <div className="flex-1 min-w-0">
            <span className="text-[#837398] text-[9px] sm:text-xs font-bold block mb-0.5 truncate">
              {category?.name || 'Category'}
            </span>
            <h3 className="text-[#342A45] text-xs sm:text-sm lg:text-base font-extrabold leading-tight group-hover:text-[var(--primary)] transition-colors duration-300 line-clamp-2">
              {name}
            </h3>
          </div>

          {average_rating ? (
            <div className="hidden sm:flex items-center gap-1 bg-[#EFECF3] px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full flex-shrink-0">
              <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#F5B84B] fill-[#F5B84B]" />
              <span className="text-[#342A45] text-[10px] sm:text-[11px] font-bold">{Number(average_rating).toFixed(1)}</span>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 mt-auto pt-1 sm:pt-1.5">
          <span className="text-[var(--primary)] text-sm sm:text-lg lg:text-xl font-black">
            {formatCurrency(isOnSale ? sale_price! : price, finalStoreSettings, finalCurrencies)}
          </span>
          {isOnSale && (
            <span className="text-[#A99CB8] text-[9px] sm:text-xs lg:text-sm font-bold line-through">
              {formatCurrency(price, finalStoreSettings, finalCurrencies)}
            </span>
          )}
        </div>

        {/* Mobile Action Bar */}
        <div className="sm:hidden flex items-center gap-1.5 mt-2">
          <button
            onClick={handleWishlist}
            disabled={wishlistLoading}
            className={`w-9 h-9 flex-shrink-0 rounded-xl flex items-center justify-center transition-all duration-300 ${isProductInWishlist
                ? 'bg-[var(--primary)] text-white'
                : 'bg-[#EFECF3] text-[var(--primary)] active:bg-[var(--primary)] active:text-white'
              }`}
          >
            <Heart className={`w-4 h-4 ${isProductInWishlist ? 'fill-current' : ''}`} />
          </button>

          <AddToCartButton
            product={product}
            store={store}
            isShowOption={true}
            className="flex-1 h-9 rounded-xl flex items-center justify-center gap-1.5 font-bold text-xs transition-all duration-300 bg-[#EFECF3] text-[var(--primary)] active:bg-[var(--primary)] active:text-white disabled:bg-gray-50 disabled:text-[#A99CB8] disabled:cursor-not-allowed"
          />
        </div>
      </div>
    </div>
  );
}
