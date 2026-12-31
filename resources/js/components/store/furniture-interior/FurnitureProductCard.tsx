import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import AddToCartButton from '@/components/store/AddToCartButton';

interface FurnitureProductCardProps {
  product: any;
  storeSettings?: any;
  currencies?: any[];
  showRating?: boolean;
}

const FurnitureProductCard: React.FC<FurnitureProductCardProps> = ({ product, storeSettings, currencies, showRating = false }) => {
  const [imageError, setImageError] = useState(false);
  const { props } = usePage() as any;
  const store = props.store;
  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();

  const isProductInWishlist = isInWishlist(product.id);
  const isOutOfStock = !product.is_active || product.stock <= 0;

  // Same robust variant detection used across all working themes
  const hasVariants =
    product.variants &&
    ((Array.isArray(product.variants) && product.variants.length > 0) ||
      (typeof product.variants === 'string' &&
        product.variants.trim() !== '' &&
        product.variants !== '[]'));

  // Discount calculation
  const hasDiscount =
    product.sale_price &&
    parseFloat(String(product.sale_price)) > 0 &&
    parseFloat(String(product.sale_price)) < parseFloat(String(product.price));

  const discountPercentage = hasDiscount
    ? product.discount_percentage ||
      Math.round(
        ((parseFloat(String(product.price)) - parseFloat(String(product.sale_price))) /
          parseFloat(String(product.price))) *
          100
      )
    : 0;

  const formatPrice = (price: any) => formatCurrency(price, storeSettings, currencies);

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product.id);
  };

  const getImageSrc = () => {
    if (imageError) return `https://placehold.co/400x480/F5F2EC/9A7E64?text=Furniture`;
    return getImageUrl(product.cover_image) || `https://placehold.co/400x480/F5F2EC/9A7E64?text=Furniture`;
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-[#E8E4DE] hover:border-[#9A7E64]/40 hover:shadow-xl transition-all duration-500">

      {/* ── Image Section ── */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#F5F2EC]">
        <Link href={generateStoreUrl('store.product', store, { id: product.id })} className="block w-full h-full">
          <img
            src={getImageSrc()}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={() => setImageError(true)}
          />
        </Link>

        {/* Subtle hover overlay */}
        <div className="absolute inset-0 bg-[#2C2A28]/0 group-hover:bg-[#2C2A28]/5 transition-colors duration-500 z-0 pointer-events-none" />

        {/* ── Badges — Top Left ── */}
        <div className="absolute top-4 left-4 flex flex-col items-start gap-2 z-10 pointer-events-none">
          {product.is_featured && (
            <span className="bg-[#2C2A28] text-[#F5F2EC] px-3 py-1 text-[10px] font-semibold rounded-full">
              Featured
            </span>
          )}
          {hasDiscount && (
            <span className="bg-[#9A7E64] text-white px-3 py-1 text-[10px] font-semibold rounded-full">
              -{discountPercentage}%
            </span>
          )}
          {!isOutOfStock && hasVariants && (
            <span className="bg-white text-[#2C2A28] px-3 py-1 text-[10px] font-semibold rounded-full shadow-sm">
              Options
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-[#2C2A28]/60 text-white px-3 py-1 text-[10px] font-semibold rounded-full">
              Sold Out
            </span>
          )}
        </div>

        {/* ── Wishlist — Top Right ── */}
        <button
          onClick={handleWishlistToggle}
          disabled={wishlistLoading}
          className={`absolute top-4 right-4 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-colors duration-500 shadow-sm ${
            isProductInWishlist
              ? 'bg-[#9A7E64] text-white'
              : 'bg-white text-[#2C2A28] hover:bg-[#9A7E64] hover:text-white'
          } ${wishlistLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <svg className="w-4 h-4" fill={isProductInWishlist ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      {/* ── Info Section ── */}
      <div className="p-5">

        {/* Category */}
        {product.category && (
          <span className="text-[10px] font-medium text-[#9A7E64] tracking-widest block mb-2">
            {product.category.name}
          </span>
        )}

        {/* Name */}
        <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
          <h3 className="font-serif text-[#2C2A28] text-lg leading-snug mb-2 line-clamp-2 group-hover:text-[#9A7E64] transition-colors duration-300">
            {product.name}
          </h3>
        </Link>

        {/* Star Ratings — only shown when showRating=true (product list page only) */}
        {showRating && (
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => {
                const rating = Number(product.average_rating || product.rating || 0);
                return (
                  <svg
                    key={star}
                    className={`h-3.5 w-3.5 ${star <= Math.floor(rating) ? 'text-[#9A7E64] fill-[#9A7E64]' : 'text-[#2C2A28]/20 fill-[#2C2A28]/10'}`}
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                );
              })}
            </div>
            <span className="text-[10px] font-light text-[#2C2A28]/50">
              ({Number(product.average_rating || product.rating || 0).toFixed(1)})
            </span>
            {(product.total_reviews || product.reviews_count) ? (
              <span className="text-[10px] font-light text-[#2C2A28]/40">
                · {product.total_reviews || product.reviews_count}
              </span>
            ) : null}
          </div>
        )}

        {/* Divider */}
        <div className="w-full h-px bg-[#E8E4DE] mb-4" />

        {/* Price + Cart Row */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          {/* Price */}
          <div className="flex flex-col">
            {hasVariants ? (
              <>
                <span className="text-[10px] text-[#2C2A28]/50 font-light leading-none mb-1">from</span>
                <span className="text-lg font-medium text-[#2C2A28] leading-none">
                  {formatPrice(product.price)}
                </span>
              </>
            ) : hasDiscount ? (
              <>
                <span className="text-lg font-medium text-[#2C2A28] leading-none">
                  {formatPrice(product.sale_price)}
                </span>
                <span className="text-xs text-[#2C2A28]/40 line-through mt-1">
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="text-lg font-medium text-[#2C2A28] leading-none">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Add to Cart / Select Options */}
          <AddToCartButton
            product={product}
            store={store}
            isShowOption={true}
            className={`px-5 py-2.5 rounded-full bg-[#2C2A28] text-[#F5F2EC] text-xs font-medium hover:bg-[#9A7E64] transition-colors duration-500 flex items-center justify-center gap-2 shrink-0 ${isOutOfStock ? 'opacity-50 cursor-not-allowed' : ''}`}
          />
        </div>

      </div>
    </div>
  );
};

export default FurnitureProductCard;