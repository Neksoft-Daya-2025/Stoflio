import React from 'react';
import { Heart, Eye, Star } from 'lucide-react';
import { formatCurrency } from '@/utils/currency-formatter';
import AddToCartButton from '@/components/store/AddToCartButton';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { usePage, router, Link } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface Product {
  id: number;
  name: string;
  price: number;
  sale_price?: number;
  cover_image?: string;
  stock: number;
  is_active: boolean;
  variants?: any;
  variant_options?: any;
  category?: {
    name: string;
  };
  reviews_count?: number;
  rating?: number;
  average_rating?: number;
  total_reviews?: number;
}

interface CarsProductCardProps {
  product: Product;
  storeSettings?: any;
  currencies?: any[];
}

export default function CarsProductCard({ product, storeSettings = {}, currencies = [] }: CarsProductCardProps) {
  const { props } = usePage();
  const store = props.store;
  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();

  const hasDiscount = product.sale_price && parseFloat(String(product.sale_price)) < parseFloat(String(product.price));
  const discountPercentage = hasDiscount ? Math.round(((parseFloat(String(product.price)) - parseFloat(String(product.sale_price!))) / parseFloat(String(product.price))) * 100) : 0;
  const isInStock = product.stock > 0 && product.is_active;
  const hasVariants = product.variants && (Array.isArray(product.variants) ? product.variants.length > 0 : Object.keys(product.variants).length > 0);
  const isProductInWishlist = isInWishlist(product.id);
  const productUrl = generateStoreUrl('store.product', store, { id: product.id });
  
  const rating = Number(product.average_rating || product.rating || 0);
  const reviewCount = product.total_reviews || product.reviews_count || 0;

  return (
    <div className="group w-full h-full flex flex-col bg-white border border-gray-200 hover:border-[#CC0000] transition-colors duration-300 rounded-none relative overflow-hidden shadow-sm hover:shadow-lg">
      
      {/* ── TOP IMAGE SECTION ── */}
      <div 
        className="relative w-full shrink-0 aspect-[4/3] bg-[#F4F5F7] flex items-center justify-center cursor-pointer transition-colors duration-300"
        onClick={() => router.visit(productUrl)}
      >
        <img
          src={getImageUrl(product.cover_image) || `https://placehold.co/600x450/F4F5F7/000000?text=${encodeURIComponent(product.name)}`}
          alt={product.name}
          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-[1.15] transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://placehold.co/600x450/F4F5F7/000000?text=${encodeURIComponent(product.name)}`;
          }}
        />
        
        {/* Top Left Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
          {hasDiscount && (
            <div className="bg-[#CC0000] text-white px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase flex items-center shadow-sm">
              -{discountPercentage}% OFF
            </div>
          )}
          {!isInStock && (
            <div className="bg-[#111827] text-white px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase shadow-sm">
              SOLD OUT
            </div>
          )}
        </div>

        {/* Top Right Badges */}
        {hasVariants && isInStock && (
          <div className="absolute top-4 right-4 z-10">
            <div className="bg-white text-[#111827] border border-[#111827] px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase shadow-sm">
              OPTIONS
            </div>
          </div>
        )}

        {/* Hover Actions (Eye & Heart - Bottom Right) */}
        <div className="absolute right-4 bottom-4 flex flex-row gap-2 opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 z-20">
          {/* Eye */}
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); router.visit(productUrl); }}
            className="w-10 h-10 bg-white text-[#111827] hover:bg-[#CC0000] hover:text-white flex items-center justify-center rounded-none shadow-md border border-gray-200 transition-colors group/btn"
            aria-label="Quick view"
          >
            <Eye className="w-4 h-4" />
          </button>
          
          {/* Wishlist */}
          <button
            onClick={async (e) => { e.preventDefault(); e.stopPropagation(); await toggleWishlist(product.id); }}
            disabled={wishlistLoading}
            className={`w-10 h-10 bg-white text-[#111827] hover:bg-[#CC0000] hover:text-white flex items-center justify-center rounded-none shadow-md border border-gray-200 transition-colors group/wishlist ${wishlistLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            aria-label={isProductInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 transition-colors ${isProductInWishlist ? 'fill-[#CC0000] text-[#CC0000] group-hover/wishlist:text-white group-hover/wishlist:fill-white' : 'group-hover/wishlist:text-white'}`} />
          </button>
        </div>
      </div>

      {/* ── MIDDLE ADD TO CART BUTTON (RED) ── */}
      <div className="w-full shrink-0 border-y border-gray-100 z-10">
        <AddToCartButton
          product={product as any}
          store={store}
          className="w-full h-[46px] bg-[#CC0000] hover:bg-[#A30000] text-white text-[11px] font-bold tracking-[0.1em] uppercase rounded-none transition-colors duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          isShowOption={hasVariants}
        />
      </div>

      {/* ── BOTTOM INFO SECTION (Flex-1 to keep heights equal) ── */}
      <div className="p-5 flex flex-col flex-1 bg-white">
        
        {/* Category */}
        <span className="text-[10px] text-[#CC0000] font-bold tracking-[0.1em] uppercase line-clamp-1 mb-1.5">
          {product.category ? product.category.name : 'AUTOMOTIVE'}
        </span>

        {/* Title */}
        <Link href={productUrl} className="block mb-2">
          <h3 className="text-[16px] font-black text-black leading-snug line-clamp-2 uppercase group-hover:text-[#CC0000] transition-colors">
            {product.name}
          </h3>
        </Link>
        
        {/* Price & Rating (mt-auto pushes this to the very bottom to perfectly align across all cards) */}
        <div className="flex justify-between items-end mt-auto pt-2">
          
          {/* Price */}
          <div className="flex items-center gap-2.5">
            {hasDiscount ? (
              <>
                <span className="text-black text-[17px] font-black tracking-tight leading-none">
                  {formatCurrency(product.sale_price!, storeSettings, currencies)}
                </span>
                <span className="text-gray-400 text-[13px] font-bold line-through leading-none pt-0.5">
                  {formatCurrency(product.price, storeSettings, currencies)}
                </span>
              </>
            ) : (
              <span className="text-black text-[17px] font-black tracking-tight leading-none">
                {formatCurrency(product.price, storeSettings, currencies)}
              </span>
            )}
          </div>

          {/* Rating */}
          {reviewCount > 0 && (
            <div className="flex items-center gap-1 mb-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className={`w-3.5 h-3.5 ${star <= Math.floor(rating) ? 'text-[#CC0000] fill-[#CC0000]' : 'text-gray-200'}`} />
              ))}
              <span className="text-[10px] text-gray-500 font-bold ml-1">({reviewCount})</span>
            </div>
          )}
          
        </div>
      </div>
      
    </div>
  );
}