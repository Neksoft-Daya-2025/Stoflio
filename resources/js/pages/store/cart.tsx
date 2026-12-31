import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { ChevronRight, Minus, Plus, X, ShoppingBag, CreditCard, Truck } from 'lucide-react';
import ProductCard from '@/components/store/ProductCardFixed';
import { useCart, CartProvider } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import './heritage/home.css';

interface CartItem {
  id: number;
  product_id: number;
  name: string;
  price: number;
  sale_price?: number;
  cover_image: string;
  quantity: number;
  stock: number;
  is_active: boolean;
  category: {
    id: number;
    name: string;
  };
}

interface CartSummary {
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

interface CartProps {
  cartItems: CartItem[];
  cartSummary: CartSummary;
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

export default function Cart({
  cartItems = [],
  cartSummary,
  store = {},
  storeContent,
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: CartProps) {
  // Get theme-specific components
  const actualTheme = store?.theme || theme;

  // Use dynamic imports for theme-specific cart pages to avoid circular dependencies
  const [ThemeCartPage, setThemeCartPage] = React.useState<React.ComponentType<any> | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadThemeCartPage = async () => {
      if (actualTheme === 'default' || actualTheme === 'home-accessories') {
        setThemeCartPage(null);
        setIsLoading(false);
        return;
      }

      try {
        let cartPageModule;
        switch (actualTheme) {
          case 'beauty-cosmetics':
            cartPageModule = await import('@/pages/store/beauty-cosmetics/BeautyCart');
            break;
          case 'fashion':
            cartPageModule = await import('@/pages/store/fashion/FashionCart');
            break;
          case 'electronics':
            cartPageModule = await import('@/pages/store/electronics/ElectronicsCart');
            break;
          case 'jewelry':
            cartPageModule = await import('@/pages/store/jewelry/JewelryCart');
            break;
          case 'watches':
            cartPageModule = await import('@/pages/store/watches/WatchesCart');
            break;
          case 'furniture-interior':
            cartPageModule = await import('@/pages/store/furniture-interior/FurnitureCart');
            break;
          case 'cars-automotive':
            cartPageModule = await import('@/pages/store/cars-automotive/CarsCart');
            break;
          case 'baby-kids':
            cartPageModule = await import('@/pages/store/baby-kids/BabyKidsCart');
            break;
          case 'perfume-fragrances':
            cartPageModule = await import('@/pages/store/perfume-fragrances/PerfumeCart');
            break;
          default:
            setThemeCartPage(null);
            setIsLoading(false);
            return;
        }
        setThemeCartPage(() => cartPageModule.default);
      } catch (error) {
        console.error('Failed to load theme cart page:', error);
        setThemeCartPage(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadThemeCartPage();
  }, [actualTheme]);

  // Show loading or wait for theme to load
  if (isLoading) {
    return null;
  }

  // If theme has a specific cart page, use it
  if (ThemeCartPage) {
    return (
      <ThemeCartPage
        store={store}
        storeContent={storeContent}
        cartItems={cartItems}
        cartSummary={cartSummary}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
      />
    );
  }

  const { props } = usePage();
  const storeSlug = (props as any).store?.slug || (props as any).theme || 'home-accessories';

  return (
    <CartProvider storeId={store.id || 1} isLoggedIn={isLoggedIn}>
      <CartContent
        cartItems={cartItems}
        cartSummary={cartSummary}
        store={store}
        storeContent={storeContent}
        theme={theme}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeSlug={storeSlug}
      />
    </CartProvider>
  );
}

function CartContent({
  cartItems,
  cartSummary,
  store,
  storeContent,
  theme,
  cartCount,
  wishlistCount,
  isLoggedIn,
  customPages,
  storeSlug
}: CartProps & { storeSlug: string }) {
  const { items, updateQuantity, removeItem, refreshCart, loading, summary } = useCart();
  const { props } = usePage() as any;
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const dynamicCartItems = items;

  useEffect(() => {
    refreshCart();
  }, []);

  useEffect(() => {
    setDynamicSummary(summary);
    // Reset coupon if cart changes
    if (couponApplied) {
      setCouponApplied(false);
      setCouponCode('');
      setCouponDiscount(0);
    }
  }, [summary]);

  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [dynamicSummary, setDynamicSummary] = useState(summary);

  const handleQuantityChange = async (id: number, newQuantity: number, stock: number) => {
    if (newQuantity < 1) newQuantity = 1;
    if (newQuantity > stock) newQuantity = stock;


    try {
      await updateQuantity(id, newQuantity);
    } catch (error) {
      console.error('❌ Error updating quantity:', error);
    }
  };

  const handleRemoveItem = async (id: number) => {
    await removeItem(id);
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();

    if (couponApplied) {
      // Remove coupon
      setCouponApplied(false);
      setCouponCode('');
      setCouponDiscount(0);
      setDynamicSummary(summary);
    } else if (couponCode) {
      try {
        const response = await fetch(route('api.coupon.validate'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
          },
          body: JSON.stringify({
            store_id: store.id,
            coupon_code: couponCode,
          }),
        });

        const data = await response.json();

        if (data.valid) {
          setCouponApplied(true);
          setCouponDiscount(data.discount);
          setDynamicSummary({
            ...summary,
            discount: data.discount,
            total: summary.subtotal - data.discount + summary.shipping + summary.tax
          });
          alert(data.message);
        } else {
          alert(data.message);
        }
      } catch (error) {
        alert('Error validating coupon. Please try again.');
      }
    } else {
      alert('Please enter a coupon code');
    }
  };

  return (
    <>
      <Head title={`Shopping Cart - ${store.name}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store.id || 1}
        theme={store.theme}
      >
        <div className={store.theme === 'heritage' ? 'heritage-cart' : undefined}>
        {/* Breadcrumb */}
        <div className="bg-gray-50 py-4">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="flex items-center text-[10px] font-bold uppercase tracking-widest">
              <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 hover:text-gray-900 transition-colors">Home</Link>
              <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
              <span className="text-gray-900">Shopping Cart</span>
            </div>
          </div>
        </div>

        {/* Hero */}
        <div className="bg-white py-12 md:py-16">
          <div className="container mx-auto px-4 lg:px-8">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-2">Shopping Cart</h1>
            <p className="text-sm text-gray-500">
              {dynamicCartItems.length} {dynamicCartItems.length === 1 ? 'item' : 'items'} in your cart
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white pb-20">
          <div className="container mx-auto px-4 lg:px-8">
            {dynamicCartItems.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                {/* Cart Items */}
                <div className="lg:col-span-2">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-gray-900">
                    <span className="text-xs font-bold uppercase tracking-widest text-gray-500">
                      {dynamicCartItems.length} {dynamicCartItems.length === 1 ? 'Item' : 'Items'}
                    </span>
                    <Link href={generateStoreUrl('store.products', store)} className="text-xs font-bold uppercase tracking-widest text-gray-900 hover:text-gray-500 transition-colors border-b border-gray-900 pb-0.5">
                      Continue Shopping
                    </Link>
                  </div>

                  <div className="divide-y divide-gray-100">
                    {dynamicCartItems.map((item) => {
                      const itemPrice = (item.sale_price && parseFloat(item.sale_price as any) < parseFloat(item.price as any)) ? item.sale_price : item.price;
                      const itemSubtotal = itemPrice * item.quantity;
                      return (
                        <div key={item.id} className="cart-item group py-7 flex gap-6">
                          {/* Image */}
                          <div className="cart-item-photo h-28 w-24 flex-shrink-0 overflow-hidden bg-gray-50">
                            <Link href={generateStoreUrl('store.product', store, { id: item.product_id })}>
                              <img
                                src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`}
                                alt={item.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`; }}
                              />
                            </Link>
                          </div>
                          {/* Details */}
                          <div className="cart-item-details flex-1 flex flex-col justify-between">
                            <div className="flex justify-between gap-4">
                              <div>
                                {item.category && <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">{item.category.name}</p>}
                                <Link href={generateStoreUrl('store.product', store, { id: item.product_id })} className="text-sm font-medium text-gray-900 hover:text-gray-500 transition-colors tracking-wide">
                                  {item.name}
                                </Link>
                                {item.variants && Object.keys(item.variants).length > 0 && (
                                  <div className="mt-2 flex flex-wrap gap-1.5">
                                    {Object.entries(item.variants).map(([key, value]) => (
                                      <span key={key} className="inline-flex items-center px-2 py-0.5 border border-gray-200 text-[10px] font-medium text-gray-600 uppercase tracking-wider">
                                        {key}: {value as string}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="hidden sm:block text-right flex-shrink-0">
                                <p className="text-sm font-semibold text-gray-900">{formatCurrency(itemSubtotal, storeSettings as any, currencies as any)}</p>
                                {item.sale_price && parseFloat(item.sale_price as any) < parseFloat(item.price as any) && (
                                  <p className="text-sm text-gray-400 line-through mt-0.5">{formatCurrency(item.price, storeSettings as any, currencies as any)}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center justify-between mt-4 gap-2">
                              <div className="cart-quantity flex items-center border border-gray-200">
                                <button type="button" aria-label={`Decrease quantity: ${item.name}`} disabled={loading || item.quantity <= 1} className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors"
                                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleQuantityChange(item.id, item.quantity - 1, item.stock); }}>
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <input aria-label={`Quantity: ${item.name}`} disabled={loading} type="number" min="1" max={item.stock} value={item.quantity}
                                  onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1, item.stock)}
                                  className="w-10 h-9 text-center text-sm font-medium border-x border-gray-200 bg-white focus:outline-none"
                                />
                                <button type="button" aria-label={`Increase quantity: ${item.name}`} disabled={loading || item.quantity >= item.stock} className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors"
                                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleQuantityChange(item.id, item.quantity + 1, item.stock); }}>
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <div className="flex items-center gap-3 ml-auto">
                                <div className="sm:hidden text-right">
                                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(itemSubtotal, storeSettings as any, currencies as any)}</p>
                                </div>
                                <button className="text-gray-400 hover:text-red-500 transition-colors p-1 flex-shrink-0" onClick={() => handleRemoveItem(item.id)} aria-label="Remove item" disabled={loading}>
                                  <X className="h-5 w-5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="lg:col-span-1">
                  <div className="cart-order-summary bg-gray-50 p-8 sticky top-6">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-gray-900 mb-7 pb-4 border-b border-gray-200">Order Summary</h2>
                    <div className="space-y-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Subtotal</span>
                        <span className="font-medium text-gray-900">{formatCurrency(dynamicSummary.subtotal, storeSettings as any, currencies as any)}</span>
                      </div>
                      {dynamicSummary.discount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount</span>
                          <span className="font-medium">−{formatCurrency(dynamicSummary.discount, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-500">Shipping</span>
                        <span className="font-medium text-gray-900">{formatCurrency(dynamicSummary.shipping, storeSettings as any, currencies as any)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Tax</span>
                        <span className="font-medium text-gray-900">{formatCurrency(dynamicSummary.tax, storeSettings as any, currencies as any)}</span>
                      </div>
                      <div className="pt-4 border-t border-gray-200 flex justify-between">
                        <span className="text-base font-bold text-gray-900">Total</span>
                        <span className="text-base font-bold text-gray-900">{formatCurrency(dynamicSummary.total, storeSettings as any, currencies as any)}</span>
                      </div>
                    </div>

                    {/* Coupon */}
                    <div className="mt-6">
                      <form onSubmit={handleApplyCoupon} className="flex">
                        <input type="text" placeholder="Coupon code" value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          className="flex-grow px-3 py-2.5 border border-gray-200 text-xs bg-white focus:outline-none focus:border-gray-900 transition-colors"
                          disabled={couponApplied}
                        />
                        <button type="submit"
                          className={`px-4 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-colors ${store.theme === 'heritage' ? 'cart-gold-button' : couponApplied ? '!bg-gray-500 hover:!bg-gray-600' : '!bg-gray-900 hover:!bg-black'} text-white`}>
                          {couponApplied ? 'Remove' : 'Apply'}
                        </button>
                      </form>
                      {couponApplied && <p className="text-xs text-green-600 mt-2 font-medium">✓ Coupon applied successfully!</p>}
                    </div>

                    {/* Checkout */}
                    <div className="mt-6">
                      <Link href={generateStoreUrl('store.checkout', store)}
                        className={`w-full py-4 px-4  text-white font-bold uppercase tracking-widest text-xs  transition-colors flex items-center justify-center gap-2 ${store.theme === 'heritage' ? 'cart-gold-button' : '!bg-gray-900 hover:!bg-black'}`}>
                        <CreditCard className="h-4 w-4" />
                        Proceed to Checkout
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-32 border border-gray-100 bg-gray-50/50">
                <ShoppingBag className="h-8 w-8 text-gray-300 mx-auto mb-4" />
                <h2 className="text-xl font-medium text-gray-900 mb-2 tracking-tight">Your cart is empty</h2>
                <p className="text-gray-500 mb-8 text-sm">You haven't added any products yet.</p>
                <Link href={generateStoreUrl('store.products', store)}
                  className={`inline-flex items-center px-8 py-4 text-[10px] font-bold uppercase tracking-widest text-white   transition-colors ${store.theme === 'heritage' ? 'cart-gold-button' : '!bg-gray-900 hover:!bg-black'}`}>
                  Start Shopping
                </Link>
              </div>
            )}
          </div>
        </div>

        </div>
      </StoreLayout>
    </>
  );
}