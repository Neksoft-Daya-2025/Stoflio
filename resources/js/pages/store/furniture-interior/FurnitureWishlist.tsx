import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Heart, ShoppingCart, Trash2, Eye } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { CartProvider } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';
import FurnitureProductCard from '@/components/store/furniture-interior/FurnitureProductCard';
import AddToCartButton from '@/components/store/AddToCartButton';

interface FurnitureWishlistProps {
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

function FurnitureWishlistContent({
  store = {},
  storeContent,
  wishlistItems = [],
  relatedProducts = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: FurnitureWishlistProps) {

  function WishlistInner() {
    const { props } = usePage();
    const storeSettings = (props.storeSettings || {}) as any;
    const currencies = (props.currencies || []) as any[];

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
        <main className="min-h-screen bg-white">
          
          {/* Breadcrumb Navigation */}
          <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
            <div className="container mx-auto px-6 lg:px-12">
              <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors whitespace-nowrap">
                  Home
                </Link>
                <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
                <span className="text-[#2C2A28] font-light shrink min-w-0">
                  Wishlist
                </span>
              </nav>
            </div>
          </section>

          {/* Banner Section */}
          <section className="bg-[#2C2A28] py-12 lg:py-16">
            <div className="container mx-auto px-6 lg:px-12 text-center">
              <h1 className="text-3xl lg:text-5xl font-serif text-[#F5F2EC] max-w-4xl mx-auto">
                My Collection
              </h1>
              {items.length > 0 ? (
                <p className="text-[#F5F2EC]/70 text-lg font-light max-w-2xl mx-auto mt-4">
                  {items.length} - curated {items.length === 1 ? 'piece' : 'pieces'} for your perfect space
                </p>
              ) : (
                <p className="text-[#F5F2EC]/70 text-lg font-light max-w-2xl mx-auto mt-4">
                  Curated pieces for your perfect space
                </p>
              )}
            </div>
          </section>

          {/* Main Wishlist Content */}
          <section className="py-16 lg:py-24">
            <div className="container mx-auto px-6 lg:px-12">
              {items.length > 0 ? (
                <div className="grid gap-8 lg:grid-cols-2">
                    {items.map((item) => (
                      <article key={item.id} className="group bg-[#F5F2EC]/30 rounded-[2rem] border border-[#2C2A28]/5 overflow-hidden transition-all duration-500 hover:shadow-xl hover:shadow-[#2C2A28]/5">
                        <div className="flex flex-col md:flex-row">
                          {/* Product Image */}
                          <div className="relative w-full md:w-64 aspect-[4/3] md:aspect-square overflow-hidden bg-[#F5F2EC]">
                            <Link href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })}>
                              <img
                                src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/400x400/2C2A28/F5F2EC?text=${encodeURIComponent(item.name)}`}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/400x400/2C2A28/F5F2EC?text=${encodeURIComponent(item.name)}`;
                                }}
                                alt={item.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                              />
                            </Link>
                            
                            {/* Badges */}
                            <div className="absolute top-4 left-4 flex flex-col gap-2">
                              {item.sale_price && parseFloat(String(item.sale_price)) > 0 && parseFloat(String(item.sale_price)) < parseFloat(String(item.price)) && (
                                <span className="bg-[#9A7E64] text-white px-3 py-1 text-xs font-semibold rounded-full shadow-lg">
                                  -{Math.round(((parseFloat(String(item.price)) - parseFloat(String(item.sale_price))) / parseFloat(String(item.price))) * 100)}%
                                </span>
                              )}
                              {item.stock <= 0 && (
                                <span className="bg-[#2C2A28]/80 text-white px-3 py-1 text-xs font-semibold rounded-full">
                                  Made to Order
                                </span>
                              )}
                            </div>

                            {/* Action Icons */}
                            <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <Link
                                href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })}
                                className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-[#2C2A28] hover:bg-[#9A7E64] hover:text-white transition-all duration-300 shadow-lg"
                              >
                                <Eye className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => handleRemoveFromWishlist(item)}
                                disabled={loading}
                                className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-[#2C2A28] hover:bg-red-500 hover:text-white transition-all duration-300 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Product Info */}
                          <div className="flex-1 p-6 md:p-8 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-light text-[#9A7E64] bg-white px-3 py-1.5 rounded-full border border-[#2C2A28]/5">
                                    {item.category?.name || 'Furniture'}
                                  </span>
                                  {/* Variants Badge */}
                                  {item.variants && ((Array.isArray(item.variants) && item.variants.length > 0) || (typeof item.variants === 'string' && item.variants.trim() !== '' && item.variants !== '[]')) && (
                                    <span className="text-xs font-light text-[#2C2A28] bg-white px-3 py-1.5 rounded-full border border-[#2C2A28]/10">
                                      Options
                                    </span>
                                  )}
                                </div>
                                {item.stock > 0 ? (
                                  <span className="text-xs font-light text-[#2C2A28]/60">
                                    In Stock ({item.stock})
                                  </span>
                                ) : (
                                  <span className="text-xs font-light text-[#9A7E64]">
                                    Made to Order
                                  </span>
                                )}
                              </div>
                              
                              <Link href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })}>
                                <h3 className="text-xl md:text-2xl font-serif text-[#2C2A28] hover:text-[#9A7E64] transition-colors leading-tight mb-4">
                                  {item.name}
                                </h3>
                              </Link>
                            </div>

                            <div className="flex flex-wrap items-end justify-between gap-4">
                              <div>
                                {item.sale_price && parseFloat(String(item.sale_price)) > 0 && parseFloat(String(item.sale_price)) < parseFloat(String(item.price)) ? (
                                  <div className="flex items-center gap-3">
                                    <span className="text-2xl font-serif text-[#2C2A28]">
                                      {formatCurrency(item.sale_price as any, storeSettings, currencies)}
                                    </span>
                                    <span className="text-sm font-light text-[#2C2A28]/40 line-through">
                                      {formatCurrency(item.price as any, storeSettings, currencies)}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-2xl font-serif text-[#2C2A28]">
                                    {formatCurrency(item.price as any, storeSettings, currencies)}
                                  </span>
                                )}
                              </div>
                              
                              <AddToCartButton
                                product={{
                                  id: item.product_id || item.id,
                                  name: item.name,
                                  price: item.price,
                                  sale_price: item.sale_price,
                                  cover_image: item.cover_image,
                                  variants: item.variants,
                                  stock: item.stock,
                                  is_active: item.is_active
                                }}
                                store={store}
                                className="bg-[#2C2A28] hover:bg-[#9A7E64] text-white px-6 py-3 rounded-full font-light transition-all duration-300 shadow-lg"
                              />
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
              ) : (
                <div className="text-center py-20 bg-[#F5F2EC]/30 rounded-[2rem] border border-[#2C2A28]/5">
                  <div className="w-24 h-24 bg-[#9A7E64]/20 rounded-full flex items-center justify-center mx-auto mb-8">
                    <Heart className="w-12 h-12 text-[#9A7E64]" />
                  </div>
                  <h2 className="text-3xl font-serif text-[#2C2A28] mb-4">Your collection is empty</h2>
                  <p className="text-[#2C2A28]/60 font-light text-lg mb-8 max-w-md mx-auto leading-relaxed">
                    Start curating your perfect space by saving furniture pieces you love
                  </p>
                  <Link
                    href={generateStoreUrl('store.products', store)}
                    className="inline-flex items-center gap-3 bg-[#2C2A28] text-white px-8 py-4 rounded-full font-light hover:bg-[#9A7E64] transition-all duration-300 shadow-lg"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>Explore Collection</span>
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="bg-[#F5F2EC]/50 py-16 lg:py-24">
              <div className="container mx-auto px-6 lg:px-12">
                <div className="text-center mb-16">
                  <h2 className="text-3xl lg:text-4xl font-serif text-[#2C2A28] mb-4">You Might Also Love</h2>
                  <p className="text-[#2C2A28]/60 font-light text-lg max-w-2xl mx-auto">
                    Discover more beautiful pieces to complete your collection
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {relatedProducts.slice(0, 4).map((product) => (
                    <FurnitureProductCard
                      key={product.id}
                      product={{
                        id: product.id,
                        name: product.name,
                        price: product.price,
                        sale_price: product.sale_price,
                        cover_image: product.cover_image,
                        image: product.image,
                        slug: product.slug || '',
                        href: generateStoreUrl('store.product', store, { id: product.id }),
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
        </main>
      </>
    );
  }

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
      theme={store.theme || 'furniture-interior'}
    >
      <WishlistInner />
    </StoreLayout>
  );
}

export default function FurnitureWishlist(props: FurnitureWishlistProps) {
  return (
    <>
      <Head title={`Wishlist - ${props.store.name}`} />
      <CartProvider storeId={props.store.id} isLoggedIn={props.isLoggedIn || false}>
        <WishlistProvider>
          <FurnitureWishlistContent {...props} />
        </WishlistProvider>
      </CartProvider>
    </>
  );
}