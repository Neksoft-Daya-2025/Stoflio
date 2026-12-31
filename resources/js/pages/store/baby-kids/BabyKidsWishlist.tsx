import CatalogPurchase from '@/components/store/CatalogPurchase';
import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import BabyKidsProductCard from '@/components/store/baby-kids/BabyKidsProductCard';

interface Product {
  id: number;
  product_id?: number;
  name: string;
  slug?: string;
  price: number;
  sale_price?: number;
  cover_image: string;
  stock: number;
  is_active: boolean;
  variants?: Array<{
    name: string;
    values: string[];
  }>;
  category: {
    id: number;
    name: string;
  };
}

interface BabyKidsWishlistProps {
  store: any;
  storeContent?: any;
  wishlistItems?: Product[];
  relatedProducts?: Product[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

function BabyKidsWishlistContent({
  store = {},
  storeContent,
  wishlistItems = [],
  relatedProducts = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BabyKidsWishlistProps) {
  const { props } = usePage();
  const storeSlug = (props as any).store?.slug || (props as any).theme || 'baby-kids';
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];
  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';

  function WishlistInner() {
    const { items, removeFromWishlist } = useWishlist();
    const { addToCart } = useCart();

    const handleAddToCart = async (item: any) => {
      const parsedVariants = (() => {
        if (!item.variants) return null;
        if (typeof item.variants === 'string') {
          try { return JSON.parse(item.variants); } catch { return item.variants; }
        }
        return item.variants;
      })();

      const hasVariants = parsedVariants && (
        Array.isArray(parsedVariants) ? parsedVariants.length > 0 :
          Object.keys(parsedVariants).length > 0
      );

      if (hasVariants) {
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

    const handleRemoveFromWishlist = async (product: any) => {
      await removeFromWishlist(product.product_id || product.id);
    };

    return (
      <div style={{ '--primary': primaryColor } as React.CSSProperties}>
        {/* Breadcrumb Section - Light Background */}
        <section className="bg-[#EFECF3] border-b border-[#EAE4F2]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-3">
            <nav className="flex items-center gap-2.5 text-sm" aria-label="Breadcrumb">
              <Link 
                href={generateStoreUrl('store.home', store)} 
                className="text-[#837398] hover:text-[#917EAD] transition-colors duration-300 font-medium"
              >
                Home
              </Link>
              <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-[#342A45] font-bold">Wishlist</span>
            </nav>
          </div>
        </section>

        {/* Banner Section - Theme Primary Color */}
        <section className="bg-[var(--primary)] py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-6">
                My Wishlist
              </h1>
              
              {/* Inline Count */}
              <div className="mt-6 flex items-center justify-center gap-6 text-sm sm:text-base">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-lg">{items.length}</span>
                  <span className="text-white/90 font-medium">{items.length === 1 ? 'Item' : 'Items'}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Content - Light Background so cards stand out */}
        <div className="bg-[#EFECF3] py-16">
          <div className="container mx-auto px-6 lg:px-12">
            {items.length > 0 ? (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {items.map((item) => (
                    <div key={item.id} className="group relative bg-white rounded-3xl overflow-hidden border-2 border-[#EAE4F2] hover:shadow-[0_12px_40px_rgba(90,139,156,0.18)] hover:border-[#917EAD]/40 transition-all duration-500">
                      <div className="flex flex-col sm:flex-row gap-4 p-4 sm:p-5">
                        
                        {/* Left - Product Image */}
                        <a 
                          href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })}
                          className="relative w-full sm:w-40 aspect-square sm:aspect-auto sm:h-40 flex-shrink-0 overflow-hidden bg-[#EFECF3] rounded-2xl border border-[#EAE4F2]"
                        >
                          <img
                            src={getImageUrl(item.cover_image)}
                            alt={item.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/400x400/F5F8F9/5A8B9C?text=${encodeURIComponent(item.name)}`;
                            }}
                          />

                          {/* Discount Badge */}
                          {item.sale_price && (
                            <div className="absolute top-2 left-2 bg-[#917EAD] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-md">
                              -{Math.round(((item.price - item.sale_price) / item.price) * 100)}%
                            </div>
                          )}

                          {/* Out of Stock Overlay */}
                          {item.stock <= 0 && (
                            <div className="absolute inset-0 bg-white/95 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                              <span className="bg-[#837398] text-white text-[10px] font-extrabold px-3 py-1.5 rounded-full shadow-sm">
                                Out of Stock
                              </span>
                            </div>
                          )}
                        </a>

                        {/* Right - Product Info */}
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            {/* Category & Remove Button */}
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <span className="text-[#837398] text-xs sm:text-sm font-bold line-clamp-1">
                                {item.category.name}
                              </span>
                              <button
                                onClick={() => handleRemoveFromWishlist(item)}
                                className="w-10 h-10 sm:w-9 sm:h-9 flex-shrink-0 rounded-xl flex items-center justify-center transition-all duration-300 bg-[#EFECF3] text-[#917EAD] border border-[#EAE4F2] hover:border-[#917EAD] hover:bg-[#917EAD] hover:text-white"
                                title="Remove"
                              >
                                <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                              </button>
                            </div>

                            {/* Title */}
                            <a href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })}>
                              <h3 className="text-base sm:text-lg font-extrabold text-[#342A45] leading-tight mb-2 sm:mb-3 line-clamp-2 group-hover:text-[#917EAD] transition-colors duration-300">
                                {item.name}
                              </h3>
                            </a>

                            {/* Variants Badge & Stock Status */}
                            <div className="flex items-center gap-2 mb-3">
                              {(() => {
                                const parsedVariants = (() => {
                                  if (!item.variants) return null;
                                  if (typeof item.variants === 'string') {
                                    try { return JSON.parse(item.variants); } catch { return item.variants; }
                                  }
                                  return item.variants;
                                })();

                                const hasVariants = parsedVariants && (
                                  Array.isArray(parsedVariants) ? parsedVariants.length > 0 :
                                    Object.keys(parsedVariants).length > 0
                                );

                                return hasVariants ? (
                                  <span className="inline-block bg-white/95 backdrop-blur-sm border border-[#EAE4F2] text-[#917EAD] px-3 py-1 rounded-full text-[11px] font-extrabold">
                                    Options
                                  </span>
                                ) : null;
                              })()}
                              {item.stock > 0 && (
                                <div className="flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                  <span className="text-[10px] font-semibold text-[#837398]">
                                    In Stock
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Bottom - Price & Button */}
                          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mt-3 sm:mt-0">
                            {/* Price */}
                            <div className="flex items-baseline gap-2">
                              {item.sale_price ? (
                                <>
                                  <div className="text-xl sm:text-2xl font-black text-[#917EAD] leading-none">
                                    {formatCurrency(item.sale_price as any, storeSettings as any, currencies as any)}
                                  </div>
                                  <div className="text-sm sm:text-base text-[#A99CB8] line-through font-bold">
                                    {formatCurrency(item.price as any, storeSettings as any, currencies as any)}
                                  </div>
                                </>
                              ) : (
                                <div className="text-xl sm:text-2xl font-black text-[#917EAD]">
                                  {formatCurrency(item.price as any, storeSettings as any, currencies as any)}
                                </div>
                              )}
                            </div>

                            {/* Add to Cart Button */}
                            <CatalogPurchase><button
                              onClick={() => handleAddToCart(item)}
                              disabled={item.stock <= 0}
                              className="w-full sm:w-auto bg-[#917EAD] hover:bg-[#7A6894] text-white px-6 py-3 sm:px-5 sm:py-2.5 rounded-xl font-bold text-sm sm:text-xs transition-all duration-300 disabled:bg-[#A99CB8] disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap shadow-sm hover:shadow-md"
                            >
                              {(() => {
                                const parsedVariants = (() => {
                                  if (!item.variants) return null;
                                  if (typeof item.variants === 'string') {
                                    try { return JSON.parse(item.variants); } catch { return item.variants; }
                                  }
                                  return item.variants;
                                })();

                                const hasVariants = parsedVariants && (
                                  Array.isArray(parsedVariants) ? parsedVariants.length > 0 :
                                    Object.keys(parsedVariants).length > 0
                                );

                                if (item.stock <= 0) {
                                  return 'Unavailable';
                                }

                                if (hasVariants) {
                                  return (
                                    <>
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                      </svg>
                                      <span>Select Options</span>
                                    </>
                                  );
                                }

                                return (
                                  <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    <span>Add to Cart</span>
                                  </>
                                );
                              })()}
                            </button></CatalogPurchase>
                          </div>
                        </div>

                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              /* Empty State - Better Styling */
              <div className="max-w-xl mx-auto rounded-3xl border-2 border-[#EAE4F2] bg-white px-8 py-24 text-center shadow-sm">
                <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#EFECF3] text-[#917EAD]">
                  <svg className="h-10 w-10" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                </div>
                <h2 className="text-3xl font-extrabold text-[#342A45] mb-3 tracking-tight">Your Wishlist is Empty</h2>
                <p className="text-base text-[#837398] font-medium mb-8 leading-relaxed">
                  Start adding items you love for your little ones!
                </p>
                <a
                  href={generateStoreUrl('store.products', store)}
                  className="inline-flex items-center justify-center bg-[#917EAD] hover:bg-[#7A6894] text-white px-10 py-4 rounded-2xl font-bold text-sm transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16m-7 6h7" />
                  </svg>
                  <span>Browse Products</span>
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="bg-white py-16 lg:py-20 border-t border-[#EAE4F2]">
            <div className="container mx-auto px-4 sm:px-6 lg:px-12">
              {/* CENTERED HEADER SECTION */}
              <div className="text-center mb-12 max-w-3xl mx-auto">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#342A45] leading-[1.1] tracking-tight mb-5">
                  You Might Also Love
                </h2>
                <p className="text-base sm:text-lg text-[#837398] font-medium leading-relaxed">
                  Discover more amazing products for your little ones
                </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.slice(0, 4).map((product) => (
                  <BabyKidsProductCard
                    key={product.id}
                    product={{
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      sale_price: product.sale_price,
                      cover_image: product.cover_image,
                      slug: product.slug || '',
                      variants: product.variants,
                      stock: product.stock || 0,
                      is_active: product.is_active !== false,
                      category: product.category
                    }}
                    storeSettings={storeSettings}
                    currencies={currencies}
                  />
                ))}
              </div>
            </div>
          </section>
        )}


      </div>
    );
  }

  return (
    <StoreLayout
      storeName={store.name}
      logo={store.logo}
      isLoggedIn={isLoggedIn}
      customPages={customPages}
      storeContent={storeContent}
      storeId={store.id}
      theme={store.theme}
    >
      <WishlistInner />
    </StoreLayout>
  );
}

export default function BabyKidsWishlist(props: BabyKidsWishlistProps) {
  return (
    <>
      <Head title={`Wishlist - ${props.store.name}`} />
      <BabyKidsWishlistContent {...props} />
    </>
  );
}