import React from 'react';
import { Eye, Heart, X } from 'lucide-react';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import AddToCartButton from '@/components/store/AddToCartButton';
import { useWishlist } from '@/contexts/WishlistContext';
import { usePage, router } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface Product {
  id: number;
  name: string;
  price: number;
  sale_price?: number;
  cover_image?: string;
  image?: string;
  slug: string;
  stock: number;
  is_active: boolean;
  variants?: any;
  category?: { name: string };
  href?: string;
  average_rating?: number;
  rating?: number;
  total_reviews?: number;
  reviews_count?: number;
}

interface WatchesProductCardProps {
  product: Product;
  store: any;
  storeSettings?: any;
  currencies?: any[];
  showDeleteIcon?: boolean;
}

export default function WatchesProductCard({
  product,
  store,
  storeSettings = {},
  currencies = [],
  showDeleteIcon = false,
}: WatchesProductCardProps) {
  const { props } = usePage() as any;

  const hasDiscount =
    product.sale_price &&
    parseFloat(String(product.sale_price)) < parseFloat(String(product.price));
  const discountPercentage = hasDiscount
    ? Math.round(
        ((parseFloat(String(product.price)) - parseFloat(String(product.sale_price!))) /
          parseFloat(String(product.price))) * 100
      )
    : 0;
  const isInStock = product.stock > 0 && product.is_active;
  const hasVariants =
    product.variants &&
    ((Array.isArray(product.variants) && product.variants.length > 0) ||
      (typeof product.variants === 'string' &&
        product.variants.trim() !== '' &&
        product.variants !== '[]'));

  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
  const isProductInWishlist = isInWishlist(product.id);
  const hasReviews = (product.total_reviews ?? 0) > 0 || (product.reviews_count ?? 0) > 0;
  const rating = Number(product.average_rating || product.rating || 0);

  return (
    <div className="group relative w-full aspect-[4/5] overflow-hidden bg-[#F4F7FA] rounded-sm cursor-pointer">

      {/* ── FULL BACKGROUND IMAGE ── */}
      <img
        src={
          getImageUrl(product.cover_image || (product as any).image) ||
          `https://placehold.co/400x500/F4F7FA/0A192F?text=${encodeURIComponent(product.name)}`
        }
        alt={product.name}
        className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-[1500ms] ease-[cubic-bezier(0.25,1,0.5,1)]"
        onClick={() => router.visit(generateStoreUrl('store.product', store, { id: product.id }))}
        onError={(e) => {
          (e.target as HTMLImageElement).src = `https://placehold.co/400x500/F4F7FA/0A192F?text=${encodeURIComponent(product.name)}`;
        }}
      />

      {/* Badges — Top Left */}
      <div className="absolute top-4 left-4 flex flex-col items-start gap-2 z-10 pointer-events-none">
        {hasDiscount && (
          <span className="bg-[#C39F6F] text-white px-2.5 py-1 text-[8px] font-bold tracking-[0.2em] uppercase rounded-sm shadow-sm">
            -{discountPercentage}%
          </span>
        )}
        {!isInStock && (
          <span className="bg-[#0A192F] text-white px-2.5 py-1 text-[8px] font-bold tracking-[0.2em] uppercase rounded-sm shadow-sm">
            Sold Out
          </span>
        )}
        {hasVariants && (
          <span className="bg-white text-[#0A192F] px-2.5 py-1 text-[8px] font-bold tracking-[0.2em] uppercase rounded-sm shadow-sm">
            Options
          </span>
        )}
      </div>

      {/* ── SMALL FLOATING CARD (BOTTOM) ── */}
      {/* It sits inside the image with margins (bottom-4 left-4 right-4) */}
      <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm shadow-[0_10px_30px_rgba(0,0,0,0.08)] rounded-sm overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.25,1,0.5,1)]">

        {/* Always Visible: Name & Price */}
        <div
          className="p-4 flex justify-between items-start relative z-10 bg-white/50"
          onClick={() => router.visit(generateStoreUrl('store.product', store, { id: product.id }))}
        >
          <div className="pr-2 flex-1">
            {product.category && (
              <p className="text-[#C39F6F] text-[9px] font-bold tracking-[0.2em] uppercase mb-1">
                {product.category.name}
              </p>
            )}
            <h3 className="font-serif text-[#0A192F] text-[0.95rem] leading-tight line-clamp-1 group-hover:text-[#C39F6F] transition-colors duration-300">
              {product.name}
            </h3>
            {hasReviews && (
              <div className="flex items-center gap-0.5 mt-1.5">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`w-3.5 h-3.5 ${i < Math.floor(rating) ? 'text-[#C39F6F]' : 'text-[#CBD5E1]'}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
                <span className="text-[#64748B] text-[10px] ml-1 font-medium">
                  ({product.total_reviews || product.reviews_count || 0})
                </span>
              </div>
            )}
          </div>
          <div className="text-right flex-shrink-0">
            {hasDiscount ? (
              <>
                <span className="block text-[#0A192F] font-semibold text-sm">
                  {formatCurrency(product.sale_price!, storeSettings as any, currencies as any)}
                </span>
                <span className="block text-[#94A3B8] text-[12px] font-semibold line-through mt-0.5">
                  {formatCurrency(product.price, storeSettings as any, currencies as any)}
                </span>
              </>
            ) : (
              <span className="block text-[#0A192F] font-semibold text-sm">
                {formatCurrency(product.price, storeSettings as any, currencies as any)}
              </span>
            )}
          </div>
        </div>

        {/* Revealed on Hover: Actions */}
        <div className="grid grid-rows-[0fr] group-hover:grid-rows-[1fr] transition-all duration-400 ease-out">
          <div className="overflow-hidden">
            <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2 border-t border-[#0A192F]/5 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">

              {/* Add to Cart */}
              <AddToCartButton
                product={product as any}
                store={store}
                className="flex-1 h-9 bg-[#0A192F] hover:bg-[#C39F6F] text-white text-[9px] font-bold tracking-[0.15em] uppercase rounded-sm transition-colors duration-300 disabled:opacity-50"
                isShowOption={hasVariants}
              />

              <div className="flex gap-2 flex-shrink-0">
                {/* Wishlist / Delete */}
                {showDeleteIcon && isProductInWishlist ? (
                  <button
                    onClick={async (e) => { e.preventDefault(); e.stopPropagation(); await toggleWishlist(product.id); }}
                    disabled={wishlistLoading}
                    className={`w-9 h-9 rounded-sm flex items-center justify-center transition-colors duration-200 border border-[#0A192F]/10 bg-white hover:bg-[#C39F6F] text-[#0A192F] hover:text-white ${wishlistLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={async (e) => { e.preventDefault(); e.stopPropagation(); await toggleWishlist(product.id); }}
                    disabled={wishlistLoading}
                    className={`w-9 h-9 rounded-sm flex items-center justify-center transition-colors duration-200 border border-[#0A192F]/10 bg-white hover:bg-[#C39F6F] group/wishlist ${wishlistLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <Heart className={`w-3.5 h-3.5 transition-colors duration-200 ${isProductInWishlist ? 'fill-[#0A192F] text-[#0A192F]' : 'text-[#0A192F] group-hover/wishlist:text-white'}`} />
                  </button>
                )}

                {/* Quick View */}
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); router.visit(generateStoreUrl('store.product', store, { id: product.id })); }}
                  className="w-9 h-9 rounded-sm bg-white hover:bg-[#C39F6F] text-[#0A192F] hover:text-white flex items-center justify-center transition-colors duration-200 border border-[#0A192F]/10"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
