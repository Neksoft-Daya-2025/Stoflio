import CatalogPurchase from '@/components/store/CatalogPurchase';
import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { BeautyProductCard } from '@/components/store/beauty-cosmetics';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';

interface BeautyWishlistProps {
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

function BeautyWishlistContent({
  store = {},
  storeContent,
  wishlistItems = [],
  relatedProducts = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BeautyWishlistProps) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  return (
    <StoreLayout
      storeName={store.name}
      logo={store.logo}
      cartCount={cartCount}
      wishlistCount={wishlistCount}
      isLoggedIn={isLoggedIn}
      customPages={customPages.length > 0 ? customPages : undefined}
      storeContent={storeContent}
      storeId={store.id}
      theme={store.theme}
    >
      <div style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
      <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Link href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">
              Home
            </Link>
            <span className="text-[var(--primary-light)]">/</span>
            <span className="font-semibold text-gray-900">Wishlist</span>
          </div>
        </div>
      </div>

      <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
        <div className="container mx-auto px-4 lg:px-8">
          <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">Beauty Wishlist</h1>
        </div>
      </section>

      <BeautyWishlistBody
        store={store}
        storeSettings={storeSettings}
        currencies={currencies}
        relatedProducts={relatedProducts}
      />
      </div>
    </StoreLayout>
  );
}

function BeautyWishlistBody({
  store,
  storeSettings,
  currencies,
  relatedProducts,
}: {
  store: any;
  storeSettings: any;
  currencies: any[];
  relatedProducts: any[];
}) {
  const { items, count, removeFromWishlist, loading } = useWishlist();
  const { addToCart, loading: cartLoading } = useCart();
  const wishlistProducts = items as any[];

  const handleRemoveFromWishlist = async (item: any) => {
    await removeFromWishlist(item.product_id || item.id);
  };

  const handleAddToCart = async (item: any) => {
    const hasVariants =
      (Array.isArray(item.variants) && item.variants.length > 0) ||
      (typeof item.variants === 'string' && item.variants.trim() !== '' && item.variants !== '[]');

    if (hasVariants) {
      window.location.href = generateStoreUrl('store.product', store, { id: item.product_id || item.id });
      return;
    }

    await addToCart({
      id: item.product_id || item.id,
      name: item.name,
      price: item.price,
      sale_price: item.sale_price,
      cover_image: item.cover_image,
    }, {});
  };

  return (
    <>
      <section className="bg-white py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8">
          {wishlistProducts.length > 0 ? (
            <>
              <div className="mb-10 grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
                <div className="max-w-2xl">
                  <h2 className="font-serif text-3xl leading-tight text-gray-900 md:text-4xl">Saved Beauty Picks</h2>
                </div>
                <div className="flex w-fit items-center gap-3 border-b border-[var(--primary-light)] pb-2">
                  <span className="font-serif text-4xl leading-none text-[var(--primary)]">{count}</span>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
                    {count === 1 ? 'Saved Item' : 'Saved Items'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {wishlistProducts.map((item) => {
                  const productId = item.product_id || item.id;
                  const isUnavailable = item.stock <= 0 || item.is_active === false;
                  const isOnSale = !!(item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price)));
                  const hasVariants =
                    (Array.isArray(item.variants) && item.variants.length > 0) ||
                    (typeof item.variants === 'string' && item.variants.trim() !== '' && item.variants !== '[]');
                  const discountPercentage = isOnSale
                    ? Math.round(((parseFloat(String(item.price)) - parseFloat(String(item.sale_price))) / parseFloat(String(item.price))) * 100)
                    : 0;

                  return (
                    <article
                      key={item.id}
                      className="group flex h-full flex-col rounded-2xl border border-[var(--primary-light)] bg-white p-3 transition-all duration-500 hover:border-[var(--primary-light)] hover:shadow-lg"
                    >
                      <div className="relative overflow-hidden rounded-xl bg-stone-50">
                        <Link href={generateStoreUrl('store.product', store, { id: productId })} className="flex aspect-[4/5] items-center justify-center p-5">
                          <img
                            src={getImageUrl(item.cover_image || item.image)}
                            alt={item.name}
                            className="max-h-full max-w-full object-contain transition-transform duration-700 group-hover:scale-105"
                            onError={(event) => {
                              (event.target as HTMLImageElement).src = `https://placehold.co/600x750/fdf2f8/be185d?text=${encodeURIComponent(item.name)}`;
                            }}
                          />
                        </Link>

                        <button
                          onClick={() => handleRemoveFromWishlist(item)}
                          disabled={loading}
                          className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--primary-light)] bg-white/95 text-[var(--primary)] shadow-sm transition-colors duration-300 hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label="Remove from wishlist"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>

                        <div className="absolute left-3 top-3 flex flex-col items-start gap-2">
                          {isOnSale && (
                            <span className="rounded-md bg-[var(--primary)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white shadow-sm">
                              -{discountPercentage}%
                            </span>
                          )}
                          {hasVariants && (
                            <span className="rounded-md border border-[var(--primary-light)] bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--primary)] shadow-sm">
                              Options
                            </span>
                          )}
                        </div>

                        {isUnavailable && (
                          <div className="absolute inset-0 flex items-center justify-center bg-white/75">
                            <span className="rounded-md bg-gray-900 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white">Out of Stock</span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                        {item.category?.name && (
                          <span className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--primary-light)]0">{item.category.name}</span>
                        )}

                        <h3 className="font-serif text-xl leading-tight text-gray-900 transition-colors duration-300 group-hover:text-[var(--primary)]">
                          <Link href={generateStoreUrl('store.product', store, { id: productId })}>{item.name}</Link>
                        </h3>

                        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                          <div className="flex flex-wrap items-baseline gap-2">
                            {isOnSale ? (
                              <>
                                <span className="text-lg font-bold text-[var(--primary)]">{formatCurrency(item.sale_price, storeSettings, currencies)}</span>
                                <span className="text-sm font-medium text-gray-400 line-through">{formatCurrency(item.price, storeSettings, currencies)}</span>
                              </>
                            ) : (
                              <span className="text-lg font-bold text-gray-900">{formatCurrency(item.price, storeSettings, currencies)}</span>
                            )}
                          </div>

                          <CatalogPurchase><button
                            onClick={() => handleAddToCart(item)}
                            disabled={cartLoading || isUnavailable}
                            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg !bg-[var(--primary)] !text-white shadow-sm transition-colors duration-300 hover:!bg-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label={hasVariants ? 'Select options' : 'Add to cart'}
                          >
                            <ShoppingCart className="h-4 w-4" />
                          </button></CatalogPurchase>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--primary-light)] bg-[#FFFAFA] px-6 py-20 text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-[var(--primary)]">
                <Heart className="h-10 w-10" />
              </div>
              <h2 className="mb-4 font-serif text-3xl text-gray-900">Your wishlist is empty</h2>
              <p className="mx-auto mb-8 max-w-md text-sm leading-6 text-gray-500">
                Save the beauty picks you love and build a curated collection for your next purchase.
              </p>
              <Link
                href={generateStoreUrl('store.products', store)}
                className="inline-flex rounded-lg !bg-[var(--primary)] px-8 py-4 text-sm font-bold uppercase tracking-widest !text-white transition-colors duration-300 hover:!bg-[var(--primary)]"
              >
                Start Shopping
              </Link>
            </div>
          )}
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="border-t border-[var(--primary-light)] bg-white py-16 lg:py-20">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="mb-10 max-w-3xl">
              <h2 className="font-serif text-3xl leading-tight text-gray-900 md:text-4xl">You Might Also Love</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">More beauty essentials selected to pair with your saved favorites.</p>
            </div>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.slice(0, 4).map((product) => (
                <BeautyProductCard
                  key={product.id}
                  product={{
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    sale_price: product.sale_price,
                    cover_image: product.cover_image,
                    slug: product.slug || '',
                    variants: product.variants,
                    stock: product.stock,
                    is_active: product.is_active,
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
    </>
  );
}

export default function BeautyWishlist(props: BeautyWishlistProps) {
  return (
    <>
      <Head title={`Wishlist - ${props.store.name}`} />
      <BeautyWishlistContent {...props} />
    </>
  );
}
