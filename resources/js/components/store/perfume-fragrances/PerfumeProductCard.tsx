import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Eye, Heart } from 'lucide-react';
import { useWishlist } from '@/contexts/WishlistContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { generateStoreUrl } from '@/utils/store-url-helper';
import AddToCartButton from '../AddToCartButton';

interface PerfumeProductCardProps {
  product: {
    id: number;
    name: string;
    price: number;
    sale_price?: number | null;
    cover_image: string;
    category?: { id: number; name: string };
    stock: number;
    is_active: boolean;
    variants?: any;
    average_rating?: number;
    total_reviews?: number;
  };
  storeSettings?: any;
  currencies?: any[];
  showRating?: boolean;
}

export default function PerfumeProductCard({
  product,
  storeSettings,
  currencies,
  showRating = false
}: PerfumeProductCardProps) {
  const { props } = usePage();
  const store = (props as any).store;
  const storeContent = (props as any).storeContent;
  const finalStoreSettings = storeSettings || (props as any).storeSettings || {};
  const finalCurrencies = currencies || (props as any).currencies || [];

  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
  const [isHovered, setIsHovered] = useState(false);

  // Theme Colors
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  const isProductInWishlist = isInWishlist(product.id);
  const hasVariants = product.variants &&
    ((Array.isArray(product.variants) && product.variants.length > 0) ||
      (typeof product.variants === 'string' && product.variants.trim() !== '' && product.variants !== '[]'));
  const isOnSale = product.sale_price && parseFloat(String(product.sale_price)) < parseFloat(String(product.price));
  const isInStock = product.stock > 0 && product.is_active;
  const discountPercentage = isOnSale
    ? Math.round(((parseFloat(String(product.price)) - parseFloat(String(product.sale_price!))) / parseFloat(String(product.price))) * 100)
    : 0;

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.visit(generateStoreUrl('store.product', store, { id: product.id }));
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product.id);
  };

  return (
    <div
      className="group relative bg-white rounded-sm overflow-hidden transition-all duration-500 shadow-sm hover:shadow-xl border border-gray-100"
      style={{ '--primary': primaryColor } as any}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ── IMAGE CONTAINER ── */}
      <Link
        href={generateStoreUrl('store.product', store, { id: product.id })}
        className="block relative aspect-[3/4] overflow-hidden bg-[#F5EDE6]/60 rounded-sm"
      >
        <img
          src={getImageUrl(product.cover_image)}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://placehold.co/400x533/F5EDE6/B5603E?text=${encodeURIComponent(product.name)}`;
          }}
        />

        {/* Dark gradient overlay - appears on hover */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/40 via-black/0 to-transparent transition-opacity duration-500 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />

        {/* ── BADGES - Top Left ── */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
          {!isInStock && (
            <span className="bg-black/80 backdrop-blur-sm text-white px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm">
              Sold Out
            </span>
          )}
          {isOnSale && isInStock && (
            <span className="bg-[var(--primary)] text-white px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm">
              -{discountPercentage}%
            </span>
          )}
        </div>

        {/* ── OPTIONS BADGE - Top Right ── */}
        {hasVariants && isInStock && (
          <div className="absolute top-4 right-4 z-10">
            <span className="bg-white/90 backdrop-blur-sm text-[var(--primary)] border border-[var(--primary)]/20 px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm">
              Options
            </span>
          </div>
        )}

        {/* ── ACTION BUTTONS - At bottom of image (appears on hover) ── */}
        <div className={`absolute bottom-0 left-0 right-0 flex transition-all duration-500 z-20 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>

          {/* Wishlist Button - Left 50% (Primary Color like Hero) */}
          <button
            onClick={handleWishlist}
            disabled={wishlistLoading}
            className={`flex-1 flex items-center justify-center gap-2 py-3 border transition-all duration-500 ${isProductInWishlist
              ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
              : 'bg-[var(--primary)] border-[var(--primary)] text-white hover:bg-white hover:text-[var(--primary)]'
              } ${wishlistLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            aria-label={isProductInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${isProductInWishlist ? 'fill-current' : ''}`} />
            <span className="text-[11px] font-bold tracking-[0.15em] uppercase">
              {isProductInWishlist ? 'Saved' : 'Wishlist'}
            </span>
          </button>

          {/* Quick View Button - Right 50% (White like Hero secondary) */}
          <button
            onClick={handleQuickView}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-all duration-500"
            aria-label="Quick view"
          >
            <Eye className="w-4 h-4" />
            <span className="text-[11px] font-bold tracking-[0.15em] uppercase">
              Quick View
            </span>
          </button>
        </div>
      </Link>

      {/* ── INFO SECTION BELOW IMAGE ── */}
      <div className="p-5 bg-white">

        {/* Category */}
        {product.category && (
          <Link
            href={generateStoreUrl('store.products', store) + '?category=' + product.category.id}
            className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#E8825A] hover:text-[var(--primary)] transition-colors duration-300 mb-2"
          >
            {product.category.name}
          </Link>
        )}

        {/* Product Name */}
        <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
          <h3 className="font-serif text-lg leading-tight text-[#1A1A1A] mb-3 line-clamp-2 group-hover:text-[var(--primary)] transition-colors duration-300">
            {product.name}
          </h3>
        </Link>

        {/* Rating - only shown when showRating=true */}
        {showRating && product.total_reviews && product.total_reviews > 0 && (
          <div className="flex items-center gap-1 mb-3">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => {
                const rating = Number(product.average_rating || 0);
                return (
                  <svg
                    key={star}
                    className={`w-3 h-3 ${star <= Math.floor(rating) ? 'fill-[var(--primary)] text-[var(--primary)]' : 'fill-gray-200 text-gray-200'}`}
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                );
              })}</div>
            <span className="text-[10px] text-gray-500 ml-1">
              ({Number(product.average_rating || 0).toFixed(1)})
            </span>
          </div>
        )}

        {/* Thin divider line */}
        <div className="w-full h-px bg-gray-100 mb-4" />

        {/* Price & Add to Cart Row */}
        <div className="flex items-center justify-between gap-3">

          {/* Price */}
          <div className="flex flex-col">
            {isOnSale ? (
              <>
                <span className="text-lg font-semibold text-[#1A1A1A] leading-none">
                  {formatCurrency(product.sale_price || 0, finalStoreSettings, finalCurrencies)}
                </span>
                <span className="text-xs text-gray-400 line-through mt-1">
                  {formatCurrency(product.price, finalStoreSettings, finalCurrencies)}
                </span>
              </>
            ) : hasVariants ? (
              <>
                <span className="text-[9px] text-gray-400 leading-none mb-1">from</span>
                <span className="text-lg font-semibold text-[#1A1A1A] leading-none">
                  {formatCurrency(product.price, finalStoreSettings, finalCurrencies)}
                </span>
              </>
            ) : (
              <span className="text-lg font-semibold text-[#1A1A1A] leading-none">
                {formatCurrency(product.price, finalStoreSettings, finalCurrencies)}
              </span>
            )}
          </div>

          {/* Add to Cart Button - Icon Only on Mobile, Custom Short Text on Desktop */}
          <AddToCartButton
            product={product}
            store={store}
            isShowOption={hasVariants}
            iconOnly={true}
            className={`px-3 sm:px-4 py-2.5 rounded-sm border border-[var(--primary)] bg-[var(--primary)] text-white hover:bg-transparent hover:text-[var(--primary)] transition-all duration-500 flex items-center justify-center sm:gap-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap [&_svg]:w-4 [&_svg]:h-4 sm:after:text-[11px] sm:after:font-bold sm:after:tracking-[0.15em] sm:after:uppercase ${hasVariants ? "sm:after:content-['OPTIONS']" : "sm:after:content-['ADD']"}`}
          />
        </div>
      </div>
    </div>
  );
}
