import React, { useState } from 'react';
import { Heart, Eye, Star } from 'lucide-react';
import { Link, usePage, router } from '@inertiajs/react';
import AddToCartButton from './AddToCartButton';
import { useWishlist } from '@/contexts/WishlistContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { generateStoreUrl } from '@/utils/store-url-helper';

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
  storeSettings,
  currencies
}: ProductProps) {
  const { props } = usePage();
  const store = props.store;
  const finalStoreSettings = storeSettings || props.storeSettings || {};
  const finalCurrencies = currencies || props.currencies || [];
  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();

  const [isHovered, setIsHovered] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const isProductInWishlist = isInWishlist(id);

  const hasVariants = variants && Array.isArray(variants) && variants.length > 0;
  const isOnSale = sale_price && parseFloat(String(sale_price)) < parseFloat(String(price));
  const isInStock = stock > 0 && is_active;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isInStock) return;

    if (hasVariants) {
      if (onQuickView) onQuickView({ id, name, price, sale_price, cover_image, category, stock, is_active, variants });
      return;
    }

    setIsAddingToCart(true);

    setTimeout(() => {
      if (onAddToCart) onAddToCart({ id, name, price, sale_price, cover_image, category, stock, is_active }, 1);
      setIsAddingToCart(false);
    }, 600);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.visit(generateStoreUrl('store.product', store, { id: id }));
  };

  const handleAddToWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(id);
    if (onAddToWishlist) onAddToWishlist({ id, name, price, sale_price, cover_image, category, stock, is_active });
  };

  return (
    <div
      className="group relative flex flex-col"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image */}
      <Link
        href={generateStoreUrl('store.product', store, { id: id })}
        className="block relative overflow-hidden aspect-square bg-gray-50 mb-5"
      >
        <img
          src={getImageUrl(cover_image)}
          alt={name}
          className={`w-full h-full object-cover transition-transform duration-700 ${isHovered ? 'scale-110' : 'scale-100'}`}
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://placehold.co/600x600?text=${encodeURIComponent(name)}`;
          }}
        />

        {/* Overlay for out of stock products */}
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
              Sale
            </span>
          )}
          {hasVariants && (
            <span className="!bg-gray-900 text-white text-[10px] font-bold px-3 py-1.5 uppercase tracking-widest">
              Options
            </span>
          )}
        </div>

        {/* Quick actions */}
        <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
          <button
            onClick={handleAddToWishlist}
            disabled={wishlistLoading}
            className={`w-9 h-9 bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-all duration-300 opacity-100 lg:opacity-0 group-hover:opacity-100 ${wishlistLoading ? 'cursor-not-allowed' : ''}`}
            aria-label={isProductInWishlist ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart className={`h-4 w-4 transition-colors ${isProductInWishlist ? 'text-red-500 fill-red-500' : 'text-gray-600'}`} />
          </button>
          <button
            onClick={handleQuickView}
            className="w-9 h-9 bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-all duration-300 opacity-100 lg:opacity-0 group-hover:opacity-100 delay-75"
            aria-label="Quick view"
          >
            <Eye className="h-4 w-4 text-gray-600" />
          </button>
        </div>
      </Link>

      {/* Product Info */}
      <div className="flex flex-col gap-1.5 px-1">
        {category && (
          <Link href={generateStoreUrl('store.products', store) + '?category=' + category.id} className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] hover:text-gray-900 transition-colors">
            {category.name}
          </Link>
        )}

        {/* Product name and rating */}
        <div className="flex justify-between items-start gap-4">
          <Link href={generateStoreUrl('store.product', store, { id: id })} className="flex-1">
            <h3 className="text-sm font-medium text-gray-900 group-hover:text-gray-500 transition-colors leading-snug line-clamp-2">
              {name}
            </h3>
          </Link>
        </div>

        {/* Rating */}
        {(total_reviews || 0) > 0 && (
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

        {/* Price */}
        <div className="mt-0.5 flex items-center">
          {isOnSale ? (
            <>
              <span className="text-sm font-bold text-gray-900">
                {formatCurrency(parseFloat(String(sale_price)), finalStoreSettings, finalCurrencies)}
              </span>
              <span className="text-xs text-gray-400 line-through ml-2 font-medium">
                {formatCurrency(parseFloat(String(price)), finalStoreSettings, finalCurrencies)}
              </span>
            </>
          ) : (
            <span className="text-sm font-bold text-gray-900">
              {formatCurrency(parseFloat(String(price)), finalStoreSettings, finalCurrencies)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
