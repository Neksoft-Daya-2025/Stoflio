import CatalogPurchase from '@/components/store/CatalogPurchase';
import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import WatchesRelatedProducts from '@/components/store/watches/WatchesRelatedProducts';
import { ArrowRight, Eye, Heart, Settings, ShoppingCart, Trash2 } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { CartProvider } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';

interface WatchesWishlistProps {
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

function WatchesWishlistContent({
  store = {},
  storeContent,
  relatedProducts = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: WatchesWishlistProps) {

  function WishlistInner() {
    const { props } = usePage() as any;
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];

    const { items, removeFromWishlist, loading } = useWishlist();
    const { addToCart, loading: cartLoading } = useCart();
    const displayItems = items;

    const handleRemoveFromWishlist = async (item: any) => {
      await removeFromWishlist(item.product_id || item.id);
    };

    const handleAddToCart = async (item: any) => {
      if (hasVariants(item)) {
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

    const getProductId = (item: any) => item.product_id || item.id;

    const hasVariants = (item: any) => {
      if (!item.variants) return false;
      if (Array.isArray(item.variants)) return item.variants.length > 0;
      if (typeof item.variants === 'string') return item.variants.trim() !== '' && item.variants !== '[]';
      return typeof item.variants === 'object' && Object.keys(item.variants).length > 0;
    };

    const hasDiscount = (item: any) => (
      item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price))
    );

    const discountPercentage = (item: any) => {
      if (!hasDiscount(item)) return 0;
      return Math.round(((parseFloat(String(item.price)) - parseFloat(String(item.sale_price))) / parseFloat(String(item.price))) * 100);
    };

    return (
      <>
        <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
          <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
            <nav className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                Home
              </Link>
              <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
              </span>
              <span className="font-medium text-[#0A192F]">Wishlist</span>
            </nav>
          </div>
        </section>

        <section className="bg-[#0A192F] py-16 text-white lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-end">
              <div>
                <h1 className="font-serif text-5xl leading-tight tracking-tight text-[#C39F6F] md:text-6xl">
                  Wishlist
                </h1>
              </div>
              <div className="border-l border-[#C39F6F] pl-6">
                <span className="block font-serif text-4xl text-[#C39F6F]">{displayItems.length}</span>
                <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">
                  Saved Timepieces
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-14 lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            {displayItems.length > 0 ? (
              <>
                <div className="mb-10 flex flex-col gap-4 border-b border-[#CAD5E2] pb-6 md:flex-row md:items-end md:justify-between">
                  <div>
                    <div className="mb-4 flex items-center gap-4">
                      <div className="h-[2px] w-8 bg-[#C39F6F]"></div>
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C39F6F]">Saved Selection</span>
                    </div>
                    <h2 className="font-serif text-3xl tracking-tight text-[#0A192F] sm:text-4xl">
                      Timepiece Reserve
                    </h2>
                  </div>
                  <Link
                    href={generateStoreUrl('store.products', store)}
                    className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-[#0A192F] transition-colors duration-300 hover:text-[#C39F6F]"
                  >
                    Continue Browsing
                    <span className="relative h-[1px] w-8 bg-current">
                      <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-current"></span>
                    </span>
                  </Link>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  {displayItems.map((item) => (
                    <article key={item.id} className="group rounded-sm border border-[#CAD5E2] bg-white p-4 shadow-[0_16px_36px_rgba(10,25,47,0.05)] transition-colors duration-300 hover:border-[#C39F6F]">
                      <div className="grid gap-5 sm:grid-cols-[180px_minmax(0,1fr)]">
                        <Link
                          href={generateStoreUrl('store.product', store, { id: getProductId(item) })}
                          className="relative flex h-64 items-center justify-center rounded-sm bg-[#F0F4F8] p-6 sm:h-full"
                        >
                          {hasDiscount(item) && (
                            <span className="absolute left-2 top-2 rounded-sm bg-[#C39F6F] px-2.5 py-1 text-[10px] font-bold text-white">
                              -{discountPercentage(item)}%
                            </span>
                          )}
                          <img
                            src={getImageUrl(item.cover_image)}
                            alt={item.name}
                            className="max-h-48 max-w-full object-contain transition-transform duration-700 group-hover:scale-105"
                            onError={(event) => {
                              (event.target as HTMLImageElement).src = `https://placehold.co/260x320/F0F4F8/0A192F?text=${encodeURIComponent(item.name)}`;
                            }}
                          />
                        </Link>

                        <div className="flex min-w-0 flex-col justify-between">
                          <div>
                            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                              <span>{item.category?.name || 'Timepiece'}</span>
                              {hasVariants(item) && (
                                <>
                                  <span className="h-[1px] w-6 bg-[#C39F6F]"></span>
                                  <span className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-2 py-0.5 text-[11px] text-[#0A192F]">
                                    Options
                                  </span>
                                </>
                              )}
                            </div>
                            <Link
                              href={generateStoreUrl('store.product', store, { id: getProductId(item) })}
                              className="block font-serif text-2xl leading-snug text-[#0A192F] transition-colors duration-300 hover:text-[#C39F6F]"
                            >
                              {item.name}
                            </Link>
                          </div>

                          <div className="mt-2 pt-4">
                            <div className="mb-4">
                              {hasDiscount(item) ? (
                                <div className="flex flex-wrap items-end gap-2">
                                  <span className="font-serif text-2xl text-[#0A192F]">
                                    {formatCurrency(item.sale_price, storeSettings as any, currencies as any)}
                                  </span>
                                  <span className="pb-1 text-sm text-[#94A3B8] line-through">
                                    {formatCurrency(item.price, storeSettings as any, currencies as any)}
                                  </span>
                                </div>
                              ) : (
                                <span className="font-serif text-2xl text-[#0A192F]">
                                  {formatCurrency(item.price, storeSettings as any, currencies as any)}
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-[minmax(0,1fr)_44px_44px] gap-2">
                              <CatalogPurchase><button
                                onClick={() => handleAddToCart(item)}
                                disabled={cartLoading}
                                className="flex h-11 items-center justify-center gap-2 rounded-sm border border-[#0A192F] bg-[#0A192F] px-4 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] disabled:cursor-not-allowed disabled:opacity-60"
                                aria-label={hasVariants(item) ? 'Select options' : 'Add to cart'}
                              >
                                {hasVariants(item) ? <Settings className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                                {hasVariants(item) ? 'Select Options' : 'Add to Cart'}
                              </button></CatalogPurchase>
                              <Link
                                href={generateStoreUrl('store.product', store, { id: getProductId(item) })}
                                className="flex h-11 items-center justify-center rounded-sm border border-[#CAD5E2] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white"
                                aria-label="View details"
                              >
                                <Eye className="h-4 w-4" />
                              </Link>
                              <button
                                onClick={() => handleRemoveFromWishlist(item)}
                                disabled={loading}
                                className="flex h-11 items-center justify-center rounded-sm border border-[#CAD5E2] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                                aria-label="Remove from wishlist"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
              </div>
              </>
            ) : (
              <div className="mx-auto max-w-3xl rounded-sm border border-[#CAD5E2] bg-white p-8 text-center shadow-[0_18px_45px_rgba(10,25,47,0.06)] sm:p-12">
                <div className="mb-6 flex items-center justify-center gap-4">
                  <div className="h-[2px] w-8 bg-[#C39F6F]"></div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C39F6F]">Saved Selection</span>
                  <div className="h-[2px] w-8 bg-[#C39F6F]"></div>
                </div>

                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F] shadow-[0_18px_40px_rgba(10,25,47,0.18)]">
                  <Heart className="h-9 w-9" />
                </div>

                <h2 className="mt-8 font-serif text-3xl text-[#0A192F] sm:text-4xl">Your reserve is empty</h2>
                <p className="mx-auto mt-4 max-w-xl text-sm font-light leading-8 text-[#64748B]">
                  Save the watches you want to compare, revisit, or move into your cart whenever the moment feels right.
                </p>

                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="mt-8 inline-flex items-center justify-center gap-2 rounded-sm bg-[#0A192F] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#C39F6F]"
                >
                  Explore Timepieces
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <WatchesRelatedProducts
            products={relatedProducts as any}
            title="More Collector Picks"
            subtitle="Additional timepieces selected to complement your saved watches"
            storeSettings={storeSettings}
            currencies={currencies}
          />
        )}
      </>
    );
  }

  return (
    <StoreLayout
      storeName={store.name}
      logo={store.logo}
      cartCount={cartCount}
      storeId={store.id}
      wishlistCount={wishlistCount}
      isLoggedIn={isLoggedIn}
      customPages={customPages.length > 0 ? customPages : undefined}
      storeContent={storeContent}
      theme={store.theme}
    >
      <WishlistInner />
    </StoreLayout>
  );
}

export default function WatchesWishlist(props: WatchesWishlistProps) {
  return (
    <>
      <Head title={`Wishlist - ${props.store.name}`} />
      <CartProvider storeId={props.store.id} isLoggedIn={!!props.isLoggedIn}>
        <WishlistProvider>
          <WatchesWishlistContent {...props} />
        </WishlistProvider>
      </CartProvider>
    </>
  );
}
