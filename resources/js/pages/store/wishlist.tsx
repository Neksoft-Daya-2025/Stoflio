import CatalogPurchase from '@/components/store/CatalogPurchase';
import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ChevronRight, ShoppingCart, X, Heart, ArrowRight } from 'lucide-react';
import ProductCard from '@/components/store/ProductCardFixed';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface Product {
  id: number;
  product_id?: number;
  name: string;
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

interface WishlistProps {
  wishlistItems: Product[];
  relatedProducts?: Product[];
  store: any;
  storeContent?: any;
  theme?: string;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

function WishlistContent({ relatedProducts = [] }: { relatedProducts?: Product[] }) {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { props } = usePage() as any;
  const store = props?.store;
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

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

  const handleQuickView = (product: any) => {
  };

  const handleRemoveFromWishlist = async (product: any) => {
    await removeFromWishlist(product.product_id || product.id);
  };

  return (
    <>
      {/* Breadcrumb */}
      <div className="bg-gray-50 border-b border-gray-100 py-4">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center text-[10px] font-bold uppercase tracking-widest">
            <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 hover:text-gray-900 transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
            <span className="text-gray-900">Wishlist</span>
          </div>
        </div>
      </div>

      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-3">Saved Items</span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">Your Wishlist</h1>
          {items.length > 0 && (
            <p className="text-sm text-gray-500 mt-2">{items.length} {items.length === 1 ? 'item' : 'items'} saved</p>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          {items.length > 0 && (
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">Saved Items</h2>
              <Link
                href={generateStoreUrl('store.products', store)}
                className="inline-flex items-center text-[12px] font-bold uppercase tracking-widest text-gray-900 hover:text-gray-600 transition-colors border-b-2 border-gray-900 pb-0.5"
              >
                Continue Shopping
              </Link>
            </div>
          )}
          {items.length > 0 ? (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block border border-gray-200">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="py-4 px-6 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500">Product</th>
                      <th className="py-4 px-6 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500">Price</th>
                      <th className="py-4 px-6 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500">Status</th>
                      <th className="py-4 px-6 text-center text-[10px] font-bold uppercase tracking-widest text-gray-500">Actions</th>
                      <th className="py-4 px-6 text-right text-[10px] font-bold uppercase tracking-widest text-gray-500 w-16"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {items.map((item) => (
                      <tr key={item.id} className="group hover:bg-gray-50 transition-colors">
                        <td className="py-5 px-6">
                          <div className="flex items-center">
                            <div className="h-24 w-20 flex-shrink-0 overflow-hidden border border-gray-200 bg-gray-50">
                              <img
                                src={getImageUrl(item.cover_image)}
                                alt={item.name}
                                className="h-full w-full object-cover object-center"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`;
                                }}
                              />
                            </div>
                            <div className="ml-4">
                              <Link
                                href={generateStoreUrl('store.product', store, { id: item.product_id })}
                                className="text-sm font-medium text-gray-900 hover:text-gray-600 transition-colors"
                              >
                                {item.name}
                              </Link>
                              <p className="text-xs text-gray-500 mt-0.5">{item.category.name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-5 px-6">
                          {item.sale_price && parseFloat(item.sale_price as any) < parseFloat(item.price as any) ? (
                            <div>
                              <span className="text-sm font-bold text-gray-900">{formatCurrency(item.sale_price, storeSettings, currencies)}</span>
                              <span className="text-gray-400 line-through ml-2 text-sm">{formatCurrency(item.price, storeSettings, currencies)}</span>
                            </div>
                          ) : (
                            <span className="text-sm font-bold text-gray-900">{formatCurrency(item.price, storeSettings, currencies)}</span>
                          )}
                        </td>
                        <td className="py-5 px-6">
                          {item.stock > 0 ? (
                            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-900">
                              <span className="w-1.5 h-1.5 bg-gray-900 mr-2"></span>
                              In Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-500">
                              <span className="w-1.5 h-1.5 bg-gray-300 mr-2"></span>
                              Out of Stock
                            </span>
                          )}
                        </td>
                        <td className="py-5 px-6 text-center">
                          <CatalogPurchase><button
                            className="inline-flex items-center px-5 py-2.5 border border-gray-900 text-xs font-bold uppercase tracking-widest text-gray-900 bg-white hover:bg-gray-900 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            disabled={item.stock <= 0}
                            onClick={() => handleAddToCart(item)}
                          >
                            <ShoppingCart className="h-3.5 w-3.5 mr-2" />
                            Add to Cart
                          </button></CatalogPurchase>
                        </td>
                        <td className="py-5 px-6 text-right">
                          <button
                            className="text-gray-300 hover:text-gray-900 transition-colors p-1"
                            onClick={() => handleRemoveFromWishlist(item)}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4">
                {items.map((item) => (
                  <div key={item.id} className="border border-gray-200 p-4">
                    <div className="flex items-start">
                      <div className="h-24 w-20 flex-shrink-0 overflow-hidden border border-gray-200 bg-gray-50">
                        <img
                          src={getImageUrl(item.cover_image)}
                          alt={item.name}
                          className="h-full w-full object-cover object-center"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`;
                          }}
                        />
                      </div>
                      <div className="ml-4 flex-1 min-w-0">
                        <Link
                          href={generateStoreUrl('store.product', store, { id: item.product_id })}
                          className="text-sm font-medium text-gray-900 hover:text-gray-600 transition-colors block truncate"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-gray-500 mt-0.5">{item.category.name}</p>
                        <div className="mt-2">
                          {item.sale_price && parseFloat(item.sale_price as any) < parseFloat(item.price as any) ? (
                            <div className="flex items-center">
                              <span className="text-sm font-bold text-gray-900">{formatCurrency(item.sale_price, storeSettings, currencies)}</span>
                              <span className="text-gray-400 line-through ml-2 text-xs">{formatCurrency(item.price, storeSettings, currencies)}</span>
                            </div>
                          ) : (
                            <span className="text-sm font-bold text-gray-900">{formatCurrency(item.price, storeSettings, currencies)}</span>
                          )}
                        </div>
                        <div className="mt-1.5">
                          {item.stock > 0 ? (
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-900">In Stock</span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Out of Stock</span>
                          )}
                        </div>
                      </div>
                      <button
                        className="text-gray-300 hover:text-gray-900 transition-colors ml-2"
                        onClick={() => handleRemoveFromWishlist(item)}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-4">
                      <CatalogPurchase><button
                        className="w-full inline-flex items-center justify-center py-2.5 border border-gray-900 text-xs font-bold uppercase tracking-widest text-gray-900 bg-white hover:bg-gray-900 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        disabled={item.stock <= 0}
                        onClick={() => handleAddToCart(item)}
                      >
                        <ShoppingCart className="h-3.5 w-3.5 mr-2" />
                        Add to Cart
                      </button></CatalogPurchase>
                    </div>
                  </div>
                ))}
              </div>

            </>
          ) : (
            <div className="text-center py-24">
              <div className="inline-flex items-center justify-center w-20 h-20 border border-gray-200 mb-8">
                <Heart className="h-8 w-8 text-gray-300" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-3">Your Wishlist</span>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight mb-3">Your wishlist is empty</h2>
              <p className="text-sm text-gray-500 mb-10 max-w-md mx-auto">Save your favorite items to your wishlist and they'll be here waiting for you when you're ready.</p>
              <Link
                href={generateStoreUrl('store.products', store)}
                className="inline-flex items-center px-8 py-4 !bg-gray-900 hover:!bg-black text-white text-xs font-bold uppercase tracking-widest transition-colors"
              >
                Start Shopping
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <div className="bg-gray-50 border-t border-gray-100">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
            <div className="flex items-center justify-between mb-10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-2">You May Also Like</span>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Related Products</h2>
              </div>
              <Link
                href={generateStoreUrl('store.products', store)}
                className="hidden md:inline-flex items-center text-[12px] font-bold uppercase tracking-widest text-gray-900 hover:text-gray-600 transition-colors border-b-2 border-gray-900 pb-0.5"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {relatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  price={product.price}
                  sale_price={product.sale_price}
                  cover_image={product.cover_image}
                  category={product.category}
                  stock={product.stock}
                  is_active={product.is_active}
                  onAddToCart={handleAddToCart}
                  onQuickView={handleQuickView}
                  onAddToWishlist={handleRemoveFromWishlist}
                  storeSettings={storeSettings}
                  currencies={currencies}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function Wishlist({
  wishlistItems = [],
  relatedProducts = [],
  store = {},
  storeContent,
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: WishlistProps) {
  const actualTheme = store?.theme || theme;

  const [ThemeWishlistPage, setThemeWishlistPage] = React.useState<React.ComponentType<any> | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadThemeWishlistPage = async () => {
      if (actualTheme === 'default' || actualTheme === 'home-accessories') {
        setThemeWishlistPage(null);
        setIsLoading(false);
        return;
      }

      try {
        let wishlistPageModule;
        switch (actualTheme) {
          case 'beauty-cosmetics':
            wishlistPageModule = await import('@/pages/store/beauty-cosmetics/BeautyWishlist');
            break;
          case 'fashion':
            wishlistPageModule = await import('@/pages/store/fashion/FashionWishlist');
            break;
          case 'electronics':
            wishlistPageModule = await import('@/pages/store/electronics/ElectronicsWishlist');
            break;
          case 'jewelry':
            wishlistPageModule = await import('@/pages/store/jewelry/JewelryWishlist');
            break;
          case 'watches':
            wishlistPageModule = await import('@/pages/store/watches/WatchesWishlist');
            break;
          case 'furniture-interior':
            wishlistPageModule = await import('@/pages/store/furniture-interior/FurnitureWishlist');
            break;
          case 'cars-automotive':
            wishlistPageModule = await import('@/pages/store/cars-automotive/CarsWishlist');
            break;
          case 'baby-kids':
            wishlistPageModule = await import('@/pages/store/baby-kids/BabyKidsWishlist');
            break;
          case 'perfume-fragrances':
            wishlistPageModule = await import('@/pages/store/perfume-fragrances/PerfumeWishlist');
            break;
          default:
            setThemeWishlistPage(null);
            setIsLoading(false);
            return;
        }
        setThemeWishlistPage(() => wishlistPageModule.default);
      } catch (error) {
        console.error('Failed to load theme wishlist page:', error);
        setThemeWishlistPage(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadThemeWishlistPage();
  }, [actualTheme]);

  if (isLoading) {
    return null;
  }

  if (ThemeWishlistPage) {
    return (
      <ThemeWishlistPage
        store={store}
        storeContent={storeContent}
        wishlistItems={wishlistItems}
        relatedProducts={relatedProducts}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
      />
    );
  }

  return (
    <>
      <Head title={`Wishlist - ${store.name}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store.id}
        theme={store.theme}
      >
        <WishlistContent relatedProducts={relatedProducts} />
      </StoreLayout>
    </>
  );
}
