import CatalogPurchase from '@/components/store/CatalogPurchase';
import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import PerfumeProductCard from '@/components/store/perfume-fragrances/PerfumeProductCard';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { CartProvider } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { Eye, ShoppingCart, Settings, Trash2, Heart } from 'lucide-react';

interface PerfumeWishlistProps {
  store: any;
  wishlistItems?: any[];
  relatedProducts?: any[];
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{ id: number; name: string; href: string }>;
}

const hasVariants = (item: any) =>
  (Array.isArray(item.variants) && item.variants.length > 0) ||
  (typeof item.variants === 'string' && item.variants.trim() !== '' && item.variants !== '[]');

const hasDiscount = (item: any) =>
  item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price));

const discountPct = (item: any) =>
  hasDiscount(item)
    ? Math.round(((parseFloat(String(item.price)) - parseFloat(String(item.sale_price))) / parseFloat(String(item.price))) * 100)
    : 0;

function WishlistInner({ store, relatedProducts = [], storeContent = {} }: { store: any; relatedProducts: any[]; storeContent: any }) {
  const { props } = usePage();
  const storeSettings = (props as any).storeSettings || {};
  const currencies = (props as any).currencies || [];

  const { items, removeFromWishlist, loading } = useWishlist();
  const { addToCart, loading: cartLoading } = useCart();

  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  const handleRemove = async (item: any) => {
    await removeFromWishlist(item.product_id || item.id);
  };

  const handleAddToCart = async (item: any) => {
    if (hasVariants(item)) {
      window.location.href = generateStoreUrl('store.product', store, { id: item.product_id || item.id });
      return;
    }
    await addToCart(
      { id: item.product_id || item.id, name: item.name, price: item.price, sale_price: item.sale_price, cover_image: item.cover_image },
      {},
    );
  };

  return (
    <main className="min-h-screen bg-white" style={{ '--primary': primaryColor } as any}>

      {/* ── Breadcrumb ── */}
      <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
        <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
          <div className="max-w-[1400px] mx-auto">
            <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
              <Link
                href={generateStoreUrl('store.home', store)}
                className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap"
              >
                Home
              </Link>
              <span className="mx-3 text-gray-400 shrink-0">/</span>
              <span className="text-[var(--primary)] font-medium">Wishlist</span>
            </nav>
          </div>
        </div>
      </section>

      {/* ── Banner ── */}
      <section className="bg-[var(--primary)] py-16 lg:py-20">
        <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
          <div className="max-w-[1400px] mx-auto">
            <div className="relative flex flex-col md:flex-row items-center justify-center gap-8 md:gap-0">
              <h1 className="text-4xl lg:text-5xl font-serif text-[#F5EDE6] text-center">
                Fragrance Reserve
              </h1>
              <div className="md:absolute md:right-0 flex items-end justify-center gap-8 md:pb-1">
                <div className="text-center md:text-left">
                  <span className="block font-serif text-3xl leading-none text-[#F5EDE6]">
                    {items.length}
                  </span>
                  <span className="mt-1.5 block text-xs font-medium tracking-wide text-[#F5EDE6]/65 uppercase">
                    {items.length === 1 ? 'Saved Scent' : 'Saved Scents'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Wishlist Items ── */}
      <section className="py-10 lg:py-14">
        <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
          <div className="max-w-[1400px] mx-auto">

            {items.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {items.map((item) => {
                  const productId = item.product_id || item.id;
                  const isOutOfStock = item.stock <= 0 || item.is_active === false;

                  return (
                    <article key={item.id} className="group flex flex-col bg-white rounded-sm overflow-hidden transition-all duration-500 shadow-sm hover:shadow-xl border border-gray-100">

                      {/* Image — matches PerfumeProductCard exactly */}
                      <Link
                        href={generateStoreUrl('store.product', store, { id: productId })}
                        className="block relative aspect-[3/4] overflow-hidden bg-[#F5EDE6] rounded-sm"
                      >
                        <img
                          src={getImageUrl(item.cover_image)}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/400x533/F5EDE6/B5603E?text=${encodeURIComponent(item.name)}`;
                          }}
                        />
                        {/* Badges top-left */}
                        <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                          {isOutOfStock && (
                            <span className="bg-black/80 backdrop-blur-sm text-white px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm">
                              Sold Out
                            </span>
                          )}
                          {hasDiscount(item) && !isOutOfStock && (
                            <span className="bg-[var(--primary)] text-white px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm">
                              -{discountPct(item)}%
                            </span>
                          )}
                        </div>
                        {/* Options badge top-right */}
                        {hasVariants(item) && !isOutOfStock && (
                          <div className="absolute top-4 right-4 z-10">
                            <span className="bg-white/90 backdrop-blur-sm text-[var(--primary)] border border-[var(--primary)]/20 px-3 py-1 text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm">
                              Options
                            </span>
                          </div>
                        )}
                        {isOutOfStock && <div className="absolute inset-0 bg-white/30" />}
                      </Link>

                      {/* Content — matches PerfumeProductCard info section */}
                      <div className="p-5 bg-white flex flex-col flex-1">
                        {/* Category */}
                        {item.category?.name && (
                          <span className="block text-xs font-semibold tracking-[0.1em] uppercase text-[#E8825A] mb-2">
                            {item.category.name}
                          </span>
                        )}
                        {/* Name */}
                        <Link href={generateStoreUrl('store.product', store, { id: productId })}>
                          <h3 className="font-serif text-lg leading-tight text-[#1A1A1A] mb-3 line-clamp-2 group-hover:text-[var(--primary)] transition-colors duration-300">
                            {item.name}
                          </h3>
                        </Link>
                        {/* Divider */}
                        <div className="w-full h-px bg-gray-100 mb-4" />
                        {/* Price + actions row */}
                        <div className="mt-auto flex items-center justify-between gap-2">
                          {/* Price */}
                          <div className="flex flex-col">
                            {hasDiscount(item) ? (
                              <>
                                <span className="text-lg font-semibold text-[#1A1A1A] leading-none">
                                  {formatCurrency(item.sale_price, storeSettings as any, currencies as any)}
                                </span>
                                <span className="text-xs text-gray-400 line-through mt-1">
                                  {formatCurrency(item.price, storeSettings as any, currencies as any)}
                                </span>
                              </>
                            ) : hasVariants(item) ? (
                              <>
                                <span className="text-[9px] text-gray-400 leading-none mb-1">from</span>
                                <span className="text-lg font-semibold text-[#1A1A1A] leading-none">
                                  {formatCurrency(item.price, storeSettings as any, currencies as any)}
                                </span>
                              </>
                            ) : (
                              <span className="text-lg font-semibold text-[#1A1A1A] leading-none">
                                {formatCurrency(item.price, storeSettings as any, currencies as any)}
                              </span>
                            )}
                          </div>
                          {/* Add to Cart + Remove */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            <CatalogPurchase><button
                              onClick={() => handleAddToCart(item)}
                              disabled={cartLoading || isOutOfStock}
                              className={`w-10 h-10 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-sm border border-[var(--primary)] bg-[var(--primary)] text-white hover:bg-transparent hover:text-[var(--primary)] transition-all duration-500 flex items-center justify-center sm:gap-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap [&_svg]:w-4 [&_svg]:h-4 sm:after:text-[11px] sm:after:font-bold sm:after:tracking-[0.15em] sm:after:uppercase ${hasVariants(item) ? "sm:after:content-['OPTIONS']" : "sm:after:content-['ADD']"}`}
                              aria-label={hasVariants(item) ? 'Select Options' : 'Add to Cart'}
                            >
                              {hasVariants(item) ? <Settings className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
                            </button></CatalogPurchase>
                            <button
                              onClick={() => handleRemove(item)}
                              disabled={loading}
                              className="w-10 h-10 sm:w-10 sm:h-auto sm:py-2.5 rounded-sm border border-[var(--primary)]/30 text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-all duration-500 flex items-center justify-center disabled:opacity-50"
                              aria-label="Remove from wishlist"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>

                    </article>
                  );
                })}
              </div>
            ) : (
              /* ── Empty State ── */
              <div className="mx-auto max-w-2xl border border-[var(--primary)]/15 bg-[#F5EDE6] px-8 py-20 text-center rounded-sm">
                <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center border border-[var(--primary)] text-[var(--primary)] rounded-sm">
                  <Heart className="h-7 w-7" />
                </div>
                <h2 className="font-serif text-4xl text-[var(--primary)] mb-4">Your reserve is empty</h2>
                <p className="mx-auto max-w-md text-sm font-light leading-7 text-gray-500 mb-8">
                  Save fragrances you want to revisit or move into your cart later.
                </p>
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-block px-10 py-4 border border-[var(--primary)] text-[var(--primary)] text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm hover:bg-[var(--primary)] hover:text-white transition-all duration-500"
                >
                  Explore Fragrances
                </Link>
              </div>
            )}

          </div>
        </div>
      </section>

      {/* ── Related Products ── */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-[var(--primary)]/10 bg-[#F5EDE6] py-16 lg:py-20">
          <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
            <div className="max-w-[1400px] mx-auto">
              <div className="text-center mb-12">
                <h2 className="font-serif text-4xl text-[var(--primary)] mb-4">You Might Also Love</h2>
                <p className="text-sm font-light text-gray-500 max-w-md mx-auto">
                  Discover more exquisite fragrances from our collection
                </p>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {relatedProducts.slice(0, 4).map((product) => (
                  <PerfumeProductCard
                    key={product.id}
                    product={{
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      sale_price: product.sale_price,
                      cover_image: product.cover_image,
                      variants: product.variants,
                      stock: product.stock,
                      is_active: product.is_active,
                      category: product.category,
                    }}
                    storeSettings={storeSettings}
                    currencies={currencies}
                  />
                ))}
              </div>
              <div className="text-center mt-16">
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-block px-10 py-4 border border-[var(--primary)] text-[var(--primary)] text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm hover:bg-[var(--primary)] hover:text-white transition-all duration-500"
                >
                  View All Products
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

    </main>
  );
}

function PerfumeWishlistPage({
  store = {},
  wishlistItems = [],
  relatedProducts = [],
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: PerfumeWishlistProps) {
  return (
    <StoreLayout
      storeName={store.name}
      logo={store.logo}
      cartCount={cartCount}
      wishlistCount={wishlistCount}
      isLoggedIn={!!isLoggedIn}
      customPages={customPages.length > 0 ? customPages : undefined}
      storeContent={storeContent}
      storeId={store.id}
      theme={store.theme || 'perfume-fragrances'}
    >
      <WishlistInner store={store} relatedProducts={relatedProducts} storeContent={storeContent} />
    </StoreLayout>
  );
}

export default function PerfumeWishlist(props: PerfumeWishlistProps) {
  return (
    <>
      <Head title={`Wishlist - ${props.store?.name || 'Store'}`} />
      <CartProvider storeId={props.store?.id} isLoggedIn={!!props.isLoggedIn}>
        <WishlistProvider>
          <PerfumeWishlistPage {...props} />
        </WishlistProvider>
      </CartProvider>
    </>
  );
}
