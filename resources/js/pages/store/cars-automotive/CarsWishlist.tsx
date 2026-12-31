import CatalogPurchase from '@/components/store/CatalogPurchase';
import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { CarsFooter, CarsProductCard, CarsRelatedProducts } from '@/components/store/cars-automotive';
import { Heart, ShoppingCart, Trash2, Wrench, Car, ChevronRight, Settings } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';

import { formatCurrency } from '@/utils/currency-formatter';

interface CarsWishlistProps {
  store: any;
  storeContent?: any;
  wishlistItems: any[];
  relatedProducts: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

function CarsWishlistContent({
  store = {},
  storeContent,
  wishlistItems = [],
  relatedProducts = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: CarsWishlistProps) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];
  


  return (
    <StoreLayout
      storeName={store.name}
      logo={store.logo}
      isLoggedIn={isLoggedIn}
      customPages={customPages.length > 0 ? customPages : undefined}
      storeContent={storeContent}
      storeId={store.id}
      theme={store.theme}
    >
      <CarsWishlistInner />
    </StoreLayout>
  );
}

function CarsWishlistInner() {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];
  const store = props.store || {};
  const relatedProducts = props.relatedProducts || [];
  
  const { items, removeFromWishlist, loading } = useWishlist();
  const { addToCart, loading: cartLoading } = useCart();
  
  const handleRemoveFromWishlist = async (item: any) => {
    await removeFromWishlist(item.product_id || item.id);
  };
  
  const handleAddToCart = async (item: any) => {
    if (item.variants && Array.isArray(item.variants) && item.variants.length > 0) {
      window.location.href = generateStoreUrl('store.product', store, { id: item.product_id || item.id });
      return;
    }
    
    const product = {
      id: item.product_id || item.id,
      name: item.name,
      price: item.price,
      sale_price: item.sale_price,
      cover_image: item.cover_image
    };
    await addToCart(product, {});
  };

  return (
    <>
      {/* Banner & Breadcrumbs - Matching CarsBlog style */}
      <section className="bg-[#111827]">
        <div className="container mx-auto px-4 py-8 lg:py-12">
          <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
            <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">
              HOME
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white">WISHLIST</span>
          </nav>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-none">
                WISHLIST
              </h1>
            </div>
            <div className="text-white/50 text-sm font-bold tracking-[0.1em] uppercase">
              <span className="text-white text-2xl font-black mr-2">{items.length}</span>
              {items.length === 1 ? 'PART' : 'PARTS'}
            </div>
          </div>
        </div>
      </section>

      {/* Wishlist Content */}
      <section className="bg-white py-16 lg:py-24">
        <div className="container mx-auto px-4">
          {items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {items.map((item) => {
                const productId = item.product_id || item.id;
                const isOutOfStock = item.stock <= 0 || item.is_active === false;
                const hasDiscount = item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price));
                const discountPercentage = hasDiscount
                  ? Math.round(((parseFloat(String(item.price)) - parseFloat(String(item.sale_price))) / parseFloat(String(item.price))) * 100)
                  : 0;
                const hasVariants = 
                  (Array.isArray(item.variants) && item.variants.length > 0) ||
                  (typeof item.variants === 'string' && item.variants.trim() !== '' && item.variants !== '[]');

                return (
                  <div key={item.id} className="group w-full h-full flex flex-col bg-white border border-gray-200 hover:border-[#CC0000] transition-colors duration-300 rounded-none relative overflow-hidden shadow-sm hover:shadow-lg">
                    {/* ── TOP IMAGE SECTION ── */}
                    <div className="relative w-full shrink-0 aspect-[4/3] bg-[#F4F5F7] flex items-center justify-center transition-colors duration-300">
                      <Link href={generateStoreUrl('store.product', store, { id: productId })} className="block w-full h-full">
                        <img
                          src={getImageUrl(item.cover_image) || `https://placehold.co/600x450/F4F5F7/000000?text=${encodeURIComponent(item.name)}`}
                          alt={item.name}
                          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-[1.15] transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/600x450/F4F5F7/000000?text=${encodeURIComponent(item.name)}`;
                          }}
                        />
                      </Link>

                      {/* Top Left Badges */}
                      <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                        {hasDiscount && (
                          <div className="bg-[#CC0000] text-white px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase flex items-center shadow-sm">
                            -{discountPercentage}% OFF
                          </div>
                        )}
                        {isOutOfStock && (
                          <div className="bg-[#111827] text-white px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase shadow-sm">
                            SOLD OUT
                          </div>
                        )}
                      </div>

                      {/* Top Right Badges (Options) */}
                      {hasVariants && !isOutOfStock && (
                        <div className="absolute top-4 right-4 z-10">
                          <div className="bg-white text-[#111827] border border-[#111827] px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] uppercase shadow-sm">
                            OPTIONS
                          </div>
                        </div>
                      )}

                      {/* Remove from Wishlist Button - Hover Action */}
                      <div className="absolute right-4 bottom-4 flex flex-row gap-2 opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 z-20">
                        <button
                          onClick={() => handleRemoveFromWishlist(item)}
                          disabled={loading}
                          className="w-10 h-10 bg-white text-[#111827] hover:bg-[#CC0000] hover:text-white flex items-center justify-center rounded-none shadow-md border border-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          aria-label="Remove from wishlist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* ── MIDDLE ADD TO CART BUTTON (RED) ── */}
                    <div className="w-full shrink-0 border-y border-gray-100 z-10">
                      <CatalogPurchase><button
                        onClick={() => handleAddToCart(item)}
                        disabled={cartLoading || isOutOfStock}
                        className={`w-full h-[46px] bg-[#CC0000] hover:bg-[#A30000] text-white text-[11px] font-bold tracking-[0.1em] uppercase rounded-none transition-colors duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {hasVariants ? <Settings className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
                        {hasVariants ? 'SELECT OPTIONS' : isOutOfStock ? 'OUT OF STOCK' : 'ADD TO CART'}
                      </button></CatalogPurchase>
                    </div>

                    {/* ── BOTTOM INFO SECTION ── */}
                    <div className="p-5 flex flex-col flex-1 bg-white">
                      {/* Category */}
                      <span className="text-[10px] text-[#CC0000] font-bold tracking-[0.1em] uppercase line-clamp-1 mb-1.5">
                        {item.category?.name || 'AUTOMOTIVE'}
                      </span>

                      {/* Title */}
                      <Link href={generateStoreUrl('store.product', store, { id: productId })} className="block mb-2">
                        <h3 className="text-[16px] font-black text-black leading-snug line-clamp-2 uppercase group-hover:text-[#CC0000] transition-colors">
                          {item.name}
                        </h3>
                      </Link>

                      {/* Price (mt-auto pushes this to the very bottom to perfectly align across all cards) */}
                      <div className="flex justify-between items-end mt-auto pt-2 border-t border-gray-100">
                        <div className="flex items-center gap-2.5">
                          {hasDiscount ? (
                            <>
                              <span className="text-black text-[17px] font-black tracking-tight leading-none">
                                {formatCurrency(item.sale_price, storeSettings, currencies)}
                              </span>
                              <span className="text-gray-400 text-[13px] font-bold line-through leading-none pt-0.5">
                                {formatCurrency(item.price, storeSettings, currencies)}
                              </span>
                            </>
                          ) : (
                            <span className="text-black text-[17px] font-black tracking-tight leading-none">
                              {formatCurrency(item.price, storeSettings, currencies)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 md:py-20">
              <div className="bg-white border-2 border-dashed border-gray-300 p-8 md:p-16 max-w-2xl mx-auto">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gray-100 flex items-center justify-center mx-auto mb-6 md:mb-8">
                  <Heart className="h-10 w-10 md:h-12 md:w-12 text-gray-400" />
                </div>
                <h2 className="text-2xl md:text-4xl font-black text-black mb-4 md:mb-6 uppercase tracking-tight leading-tight px-4">
                  YOUR WISHLIST IS EMPTY
                </h2>
                <p className="text-base md:text-lg text-gray-600 mb-8 md:mb-10 leading-relaxed px-4">
                  Your wishlist is empty. Start building your performance setup with premium automotive components.
                </p>
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-flex items-center justify-center px-6 md:px-8 py-3.5 md:py-4 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-xs md:text-sm tracking-[0.1em] uppercase transition-colors group w-full sm:w-auto max-w-sm mx-auto"
                >
                  <Car className="h-4 w-4 md:h-5 md:w-5 mr-2" />
                  <span className="truncate">Browse Performance Parts</span>
                  <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" strokeWidth={3} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <CarsRelatedProducts
          products={relatedProducts}
          title="RECOMMENDED FOR YOU"
          subtitle="Premium parts selected by our automotive experts"
          storeSettings={storeSettings}
          currencies={currencies as any}
        />
      )}
    </>
  );
}

export default function CarsWishlist(props: CarsWishlistProps) {
  return (
    <>
      <Head title={`Wishlist - ${props.store.name}`} />
      <CarsWishlistContent {...props} />
    </>
  );
}