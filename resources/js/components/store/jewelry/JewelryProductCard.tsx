import CatalogPurchase from '@/components/store/CatalogPurchase';
import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface JewelryProductCardProps {
  product: any;
  storeSettings?: any;
  currencies?: any[];
}

function JewelryProductCard({ product, storeSettings, currencies }: JewelryProductCardProps) {
  const { props } = usePage() as any;
  const finalStoreSettings = storeSettings || props.storeSettings || {};
  const finalCurrencies = currencies || props.currencies || [];
  const store = props.store;
  const [imageError, setImageError] = useState(false);
  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();
  const { addToCart, loading: cartLoading } = useCart();

  const imageSource = product.cover_image || product.image;
  const imageUrl = imageSource ? getImageUrl(imageSource) : '';

  const isProductInWishlist = isInWishlist(product.id);
  const isOutOfStock = !product.is_active || product.stock <= 0;

  const hasVariants = product.variants &&
    ((Array.isArray(product.variants) && product.variants.length > 0) ||
      (typeof product.variants === 'string' && product.variants.trim() !== '' && product.variants !== '[]'));

  const hasDiscount = product.sale_price && parseFloat(product.sale_price) < parseFloat(product.price);
  const discountPercentage = hasDiscount
    ? Math.round(((parseFloat(product.price) - parseFloat(product.sale_price!)) / parseFloat(product.price)) * 100)
    : 0;

  return (
    <div className="group">
      {/* Image Block */}
      <Link href={generateStoreUrl('store.product', store, { id: product.id })} className="block">
        <div className="relative overflow-hidden aspect-[5/6] bg-stone-50 mb-5">
          <img
            src={imageError || !imageUrl ? `https://placehold.co/400x533/f5f5f5/0D3830?text=${encodeURIComponent(product.name)}` : imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
            onError={() => setImageError(true)}
          />

          {/* Left Badges: Sale / Sold Out */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {isOutOfStock ? (
              <span className="bg-stone-700 text-white px-3 py-1 text-xs font-medium">
                Sold Out
              </span>
            ) : hasDiscount ? (
              <span className="bg-[#0D3830] text-[#EAE0CB] px-3 py-1 text-xs font-medium">
                -{discountPercentage}%
              </span>
            ) : null}
          </div>

          {/* Right Badge: Variants */}
          {hasVariants && (
            <div className="absolute top-4 right-4">
              <span className="bg-[#EAE0CB] text-[#0D3830] px-3 py-1 text-xs font-medium">
                Options
              </span>
            </div>
          )}

          {/* Hover Action Row */}
          <div className="absolute bottom-0 inset-x-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out flex">
            {/* Wishlist */}
            <button
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                await toggleWishlist(product.id);
              }}
              disabled={wishlistLoading}
              className={`flex-none w-12 bg-[#EAE0CB] text-[#0D3830] h-12 flex items-center justify-center hover:bg-[#0D3830] hover:text-[#EAE0CB] transition-colors duration-300 border-r border-[#0D3830]/20 ${wishlistLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              title="Add to Wishlist"
            >
              <svg className={`w-4 h-4 ${isProductInWishlist ? 'fill-current' : ''}`} fill={isProductInWishlist ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>

            {/* Add to Cart / View */}
            <CatalogPurchase productName={product.name}><button
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (isOutOfStock) return;
                if (hasVariants) {
                  router.visit(generateStoreUrl('store.product', store, { id: product.id }));
                  return;
                }
                await addToCart(product);
              }}
              disabled={cartLoading || isOutOfStock}
              className={`flex-1 bg-[#0D3830] text-[#EAE0CB] h-12 text-sm font-medium tracking-wide hover:bg-[#EAE0CB] hover:text-[#0D3830] transition-colors duration-300 ${cartLoading || isOutOfStock ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isOutOfStock ? 'Out of Stock' : hasVariants ? 'Select Options' : 'Add to Cart'}
            </button></CatalogPurchase>
          </div>
        </div>
      </Link>

      {/* Product Info */}
      <div className="text-center px-2">
        {product.category?.name && (
          <p className="text-[10px] uppercase tracking-widest text-[#0D3830] opacity-60 mb-2">
            {product.category.name}
          </p>
        )}

        <h3 className="font-serif text-lg text-[#0D3830] mb-3 group-hover:opacity-70 transition-opacity duration-300">
          <Link href={generateStoreUrl('store.product', store, { id: product.id })}>
            {product.name}
          </Link>
        </h3>

        {/* Price */}
        <div className="flex items-baseline justify-center gap-2">
          {hasDiscount ? (
            <>
              <span className="text-base font-semibold text-[#0D3830]">
                {formatCurrency(product.sale_price, finalStoreSettings as any, finalCurrencies as any)}
              </span>
              <span className="text-sm text-stone-400 line-through">
                {formatCurrency(product.price, finalStoreSettings as any, finalCurrencies as any)}
              </span>
            </>
          ) : (
            <span className="text-base font-semibold text-[#0D3830]">
              {formatCurrency(product.price, finalStoreSettings as any, finalCurrencies as any)}
            </span>
          )}
        </div>

        {/* Rating */}
        {(product.total_reviews > 0 || product.reviews_count > 0) && (
          <div className="flex items-center justify-center gap-1 mt-2">
            {[...Array(5)].map((_, i) => {
              const rating = product.average_rating || product.rating || 0;
              return (
                <svg
                  key={i}
                  className={`w-3 h-3 ${i < Math.floor(Number(rating)) ? 'text-[#D4AF37]' : 'text-stone-200'}`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              );
            })}
            <span className="text-[10px] text-stone-400 ml-1">({product.total_reviews || product.reviews_count || 0})</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default JewelryProductCard;