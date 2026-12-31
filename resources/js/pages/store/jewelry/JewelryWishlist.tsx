import CatalogPurchase from '@/components/store/CatalogPurchase';
import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { JewelryProductCard } from '@/components/store/jewelry';
import { Heart, ShoppingBag, Trash2, Gem, Eye } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';

interface JewelryWishlistProps {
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

function JewelryWishlistContent({
  store = {},
  storeContent,
  wishlistItems = [],
  relatedProducts = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: JewelryWishlistProps) {
  
  function WishlistInner() {
    const { props } = usePage();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    
    const { items, removeFromWishlist, loading } = useWishlist();
    const { addToCart, loading: cartLoading } = useCart();
    const [wishlistProducts, setWishlistProducts] = React.useState<any[]>(wishlistItems || []);

    React.useEffect(() => {
      if (items.length > 0) {
        setWishlistProducts(items);
      }
    }, [items]);

    const getProductId = (item: any) => item.product_id || item.id;

    const hasVariants = (item: any) => item.variants &&
      ((Array.isArray(item.variants) && item.variants.length > 0) ||
        (typeof item.variants === 'string' && item.variants.trim() !== '' && item.variants !== '[]'));

    const isOutOfStock = (item: any) => item.is_active === false || (item.stock !== undefined && Number(item.stock) <= 0);

    const hasDiscount = (item: any) => item.sale_price && parseFloat(item.sale_price) < parseFloat(item.price);

    const getDiscountPercentage = (item: any) => hasDiscount(item)
      ? Math.round(((parseFloat(item.price) - parseFloat(item.sale_price)) / parseFloat(item.price)) * 100)
      : 0;
    
    const handleRemoveFromWishlist = async (item: any) => {
      const productId = getProductId(item);
      setWishlistProducts((currentItems) => currentItems.filter((currentItem) => getProductId(currentItem) !== productId));
      await removeFromWishlist(productId);
    };
    
    const handleAddToCart = async (item: any) => {
      if (hasVariants(item)) {
        window.location.href = generateStoreUrl('store.product', store, { id: getProductId(item) });
        return;
      }
      
      const product = {
        id: getProductId(item),
        name: item.name,
        price: item.price,
        sale_price: item.sale_price,
        cover_image: item.cover_image
      };
      await addToCart(product, {});
    };

    return (
      <>
        <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
          <div className="container mx-auto px-4 lg:px-12">
            <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
              <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">
                Home
              </Link>
              <span className="h-px w-5 bg-[#0D3830]/25" />
              <span className="font-semibold text-[#0D3830]">Wishlist</span>
            </div>
          </div>
        </div>

        <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
          <div className="container mx-auto px-4 lg:px-12">
            <div className="grid gap-7 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
              <div className="hidden lg:block" />
              <div className="text-center">
                <h1 className="font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">Wishlist</h1>
              </div>
              <div className="flex justify-center lg:justify-end">
                <div className="border-l border-[#EAE0CB]/25 pl-5 text-left">
                  <span className="block font-serif text-3xl text-[#EAE0CB]">{wishlistProducts.length}</span>
                  <span className="mt-1 block text-sm font-semibold text-[#EAE0CB]/65">Saved Pieces</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-14 lg:py-20">
          <div className="container mx-auto px-4 lg:px-12">
            {wishlistProducts.length > 0 ? (
              <>
                <div className="grid w-full gap-6 xl:grid-cols-2">
                  {wishlistProducts.map((item) => {
                    const productId = getProductId(item);
                    const imageSource = item.cover_image || item.image;
                    const imageUrl = imageSource ? getImageUrl(imageSource) : '';
                    const averageRating = Number(item.average_rating || item.rating || 0);
                    const totalReviews = item.total_reviews || item.reviews_count || item.reviews?.length || 0;

                    return (
                      <article key={`${item.id}-${productId}`} className="group border border-[#0D3830]/15 bg-white">
                        <div className="grid gap-0 sm:grid-cols-[170px_1fr]">
                          <div className="relative border-b border-[#0D3830]/10 bg-stone-50 md:border-b-0 md:border-r">
                            <Link href={generateStoreUrl('store.product', store, { id: productId })} className="flex min-h-[190px] items-center justify-center p-5">
                              <img
                                src={imageUrl || `https://placehold.co/380x380/f8f8f5/0D3830?text=${encodeURIComponent(item.name || 'Jewelry')}`}
                                alt={item.name}
                                className="max-h-[155px] w-full object-contain transition-transform duration-[1.2s] ease-out group-hover:scale-105"
                              />
                            </Link>

                            <div className="absolute left-4 top-4 flex flex-col gap-2">
                              {isOutOfStock(item) ? (
                                <span className="bg-stone-700 px-3 py-1 text-xs font-medium text-white">Sold Out</span>
                              ) : hasDiscount(item) ? (
                                <span className="bg-[#0D3830] px-3 py-1 text-xs font-medium text-[#EAE0CB]">-{getDiscountPercentage(item)}%</span>
                              ) : null}
                            </div>
                          </div>

                          <div className="flex min-w-0 flex-col justify-center px-5 py-5 md:px-6">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                              <div className="min-w-0">
                                <div className="mb-3 flex flex-wrap items-center gap-2">
                                  {item.category?.name && (
                                    <span className="text-[11px] tracking-[0.16em] text-[#0D3830]/60">
                                      {item.category.name}
                                    </span>
                                  )}
                                  {hasVariants(item) && (
                                    <>
                                      <span className="h-px w-5 bg-[#0D3830]/20" />
                                      <span className="border border-[#0D3830]/15 bg-[#EAE0CB] px-3 py-1 text-xs font-medium text-[#0D3830]">
                                        Options
                                      </span>
                                    </>
                                  )}
                                </div>

                                <h3 className="font-serif text-2xl leading-tight text-[#0D3830]">
                                  <Link href={generateStoreUrl('store.product', store, { id: productId })} className="transition-opacity hover:opacity-70">
                                    {item.name}
                                  </Link>
                                </h3>

                                {totalReviews > 0 && (
                                  <div className="mt-4 flex flex-wrap items-center gap-2">
                                    <div className="flex items-center gap-0.5">
                                      {[...Array(5)].map((_, index) => (
                                        <svg
                                          key={index}
                                          className={`h-4 w-4 ${index < Math.floor(averageRating) ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-stone-200'}`}
                                          fill="currentColor"
                                          viewBox="0 0 20 20"
                                        >
                                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                      ))}
                                    </div>
                                    <span className="text-xs text-[#0D3830]/60">
                                      ({averageRating.toFixed(1)}) • {totalReviews} Reviews
                                    </span>
                                  </div>
                                )}

                                <div className="mt-4 flex items-baseline gap-2">
                                  {hasDiscount(item) ? (
                                    <>
                                      <span className="text-xl font-semibold text-[#0D3830]">
                                        {formatCurrency(item.sale_price, storeSettings as any, currencies as any)}
                                      </span>
                                      <span className="text-sm text-stone-400 line-through">
                                        {formatCurrency(item.price, storeSettings as any, currencies as any)}
                                      </span>
                                    </>
                                  ) : (
                                    <span className="text-xl font-semibold text-[#0D3830]">
                                      {formatCurrency(item.price, storeSettings as any, currencies as any)}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex shrink-0 flex-row items-center justify-end gap-2 sm:flex-col sm:self-center">
                                <Link
                                  href={generateStoreUrl('store.product', store, { id: productId })}
                                  className="flex h-11 w-11 items-center justify-center border border-[#0D3830]/15 text-[#0D3830] transition-colors hover:bg-[#0D3830] hover:text-[#EAE0CB]"
                                  title="View product"
                                >
                                  <Eye className="h-4 w-4" />
                                </Link>
                                <CatalogPurchase><button
                                  type="button"
                                  onClick={() => handleAddToCart(item)}
                                  disabled={cartLoading || isOutOfStock(item)}
                                  className="flex h-11 w-11 items-center justify-center bg-[#0D3830] text-[#EAE0CB] transition-colors hover:bg-[#EAE0CB] hover:text-[#0D3830] disabled:cursor-not-allowed disabled:opacity-50"
                                  title={hasVariants(item) ? 'Select options' : 'Add to cart'}
                                >
                                  <ShoppingBag className="h-4 w-4" />
                                </button></CatalogPurchase>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveFromWishlist(item)}
                                  disabled={loading}
                                  className="flex h-11 w-11 items-center justify-center border border-[#0D3830]/15 text-[#0D3830] transition-colors hover:bg-[#0D3830] hover:text-[#EAE0CB] disabled:cursor-not-allowed disabled:opacity-50"
                                  title="Remove from wishlist"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="mx-auto max-w-2xl border border-[#0D3830]/15 bg-white px-8 py-14 text-center shadow-[0_22px_55px_rgba(13,56,48,0.08)]">
                <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center bg-[#EAE0CB] text-[#0D3830]">
                  <Heart className="h-7 w-7" />
                </div>
                <h2 className="font-serif text-3xl text-[#0D3830]">Your wishlist is empty</h2>
                <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-slate-600">
                  Save jewelry pieces you love and return to them before completing your collection.
                </p>
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="mt-8 inline-flex items-center gap-2 bg-[#0D3830] px-7 py-3 text-sm font-semibold text-[#EAE0CB] transition-colors hover:bg-[#EAE0CB] hover:text-[#0D3830]"
                >
                  <Gem className="h-4 w-4" />
                  Explore Collections
                </Link>
              </div>
            )}
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="border-t border-[#0D3830]/10 bg-white py-16 lg:py-20">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="mx-auto mb-12 max-w-3xl text-center">
                <h2 className="font-serif text-4xl text-[#0D3830] md:text-5xl">
                  You Might Also Like
                </h2>
                <p className="mt-4 text-sm leading-6 text-slate-600 md:text-base">
                  Discover more exquisite pieces from our luxury collection
                </p>
              </div>
              
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                {relatedProducts.slice(0, 4).map((product) => (
                  <JewelryProductCard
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
  
  return (
    <StoreLayout
      storeName={store.name}
      logo={store.logo}
      storeId={store.id}
      cartCount={cartCount}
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

export default function JewelryWishlist(props: JewelryWishlistProps) {
  return (
    <>
      <Head title={`Wishlist - ${props.store.name}`} />
      <JewelryWishlistContent {...props} />
    </>
  );
}
