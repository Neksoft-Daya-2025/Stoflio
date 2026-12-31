import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Zap, Wrench, Settings, ChevronRight } from 'lucide-react';
import { useCart, CartProvider } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { CarsRelatedProducts } from '@/components/store/cars-automotive';

interface CarsCartProps {
  store: any;
  storeContent?: any;
  customPages?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  relatedProducts?: any[];
}

function CarsCartContent({
  store,
  storeContent,
  customPages = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  relatedProducts = []
}: CarsCartProps) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const { items, updateQuantity, removeItem, refreshCart, loading, summary } = useCart();

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [dynamicSummary, setDynamicSummary] = useState(summary);
  const [couponLoading, setCouponLoading] = useState(false);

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

  // Listen for cart updates from related products section
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleCartUpdate = (event: Event) => {
      const detail = (event as CustomEvent<{ storeId?: number }>).detail;
      if (!detail?.storeId || detail.storeId === store.id) {
        refreshCart();
      }
    };

    window.addEventListener('store-cart-count-updated', handleCartUpdate);

    return () => {
      window.removeEventListener('store-cart-count-updated', handleCartUpdate);
    };
  }, [store.id, refreshCart]);

  const handleQuantityChange = async (id: number, newQuantity: number, stock: number) => {
    if (newQuantity < 1) newQuantity = 1;
    if (newQuantity > stock) newQuantity = stock;
    await updateQuantity(id, newQuantity);
  };

  const handleRemoveItem = async (id: number) => {
    await removeItem(id);
    await refreshCart();
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();

    if (couponApplied) {
      setCouponApplied(false);
      setCouponCode('');
      setCouponDiscount(0);
      setDynamicSummary(summary);
    } else if (couponCode.trim()) {
      setCouponLoading(true);
      try {
        const response = await fetch(route('api.coupon.validate'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
          },
          body: JSON.stringify({
            store_id: store.id,
            coupon_code: couponCode.trim(),
          }),
        });

        const data = await response.json();

        if (data.valid) {
          setCouponApplied(true);
          setCouponDiscount(data.discount || 0);
          setDynamicSummary({
            ...summary,
            discount: (summary.discount || 0) + (data.discount || 0),
            total: summary.subtotal - ((summary.discount || 0) + (data.discount || 0)) + summary.shipping + summary.tax
          });
          
          if (typeof window !== 'undefined' && (window as any).toast) {
            (window as any).toast.success(data.message || 'Coupon applied successfully!');
          } else {
            alert(data.message || 'Coupon applied successfully!');
          }
        } else {
          if (typeof window !== 'undefined' && (window as any).toast) {
            (window as any).toast.error(data.message || 'Invalid coupon code');
          } else {
            alert(data.message || 'Invalid coupon code');
          }
        }
      } catch (error) {
        console.error('Error validating coupon:', error);
        if (typeof window !== 'undefined' && (window as any).toast) {
          (window as any).toast.error('Error validating coupon. Please try again.');
        } else {
          alert('Error validating coupon. Please try again.');
        }
      } finally {
        setCouponLoading(false);
      }
    } else {
      if (typeof window !== 'undefined' && (window as any).toast) {
        (window as any).toast.error('Please enter a coupon code');
      } else {
        alert('Please enter a coupon code');
      }
    }
  };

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
      {/* Banner & Breadcrumbs - Matching CarsBlog/CarsWishlist style */}
      <section className="bg-[#111827]">
        <div className="container mx-auto px-4 py-8 lg:py-12">
          <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
            <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">
              HOME
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white">SHOPPING CART</span>
          </nav>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-none">
                SHOPPING CART
              </h1>
            </div>
            <div className="text-white/50 text-sm font-bold tracking-[0.1em] uppercase">
              <span className="text-white text-2xl font-black mr-2">{items.reduce((total, item) => total + item.quantity, 0)}</span>
              {items.reduce((total, item) => total + item.quantity, 0) === 1 ? 'ITEM' : 'ITEMS'}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
        <div className="container mx-auto px-4">
          {items.length > 0 ? (
            <>
              <div className="flex flex-col lg:flex-row gap-12 items-start">
                {/* Cart Items (Left) */}
                <div className="w-full lg:w-[65%] xl:w-[70%]">
                  <div className="flex flex-col gap-6">
                    {items.map((item, index) => (
                      <div key={item.id} className="flex flex-col sm:flex-row bg-white border border-gray-200 hover:border-[#CC0000] transition-colors duration-300 rounded-none relative overflow-hidden shadow-sm hover:shadow-lg group">
                        
                        {/* Image Block */}
                        <div className="w-full sm:w-44 aspect-[4/3] sm:aspect-square bg-[#F4F5F7] border-b sm:border-b-0 sm:border-r border-gray-200 flex-shrink-0 flex items-center justify-center p-4 sm:p-6 relative">
                          <Link href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })} className="block w-full h-full">
                            <img
                              src={getImageUrl(item.cover_image)}
                              alt={item.name}
                              className="w-full h-full object-contain mix-blend-multiply group-hover:scale-[1.1] transition-transform duration-500"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://placehold.co/400x400/F4F5F7/111827?text=${encodeURIComponent(item.name)}`;
                              }}
                            />
                          </Link>
                          {item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price)) && (
                            <div className="absolute top-2 left-2 sm:top-4 sm:left-4 bg-[#CC0000] text-white px-2 py-1 sm:px-3 sm:py-1.5 text-[9px] sm:text-[10px] font-bold tracking-[0.1em] uppercase shadow-sm">
                              SALE
                            </div>
                          )}
                        </div>

                        {/* Details Block */}
                        <div className="flex-1 flex flex-col p-4 sm:p-5 md:p-6">
                          
                          {/* Header Row: Category + Title (left) | Variants (right) */}
                          <div className="flex justify-between items-start mb-4 sm:mb-5 gap-3 sm:gap-4">
                            <div className="flex-1 min-w-0">
                              <span className="text-[9px] sm:text-[10px] font-black tracking-[0.15em] sm:tracking-[0.2em] text-[#CC0000] uppercase mb-1 sm:mb-1.5 block">
                                {item.category?.name || 'PERFORMANCE PART'}
                              </span>
                              <Link href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })}>
                                <h3 className="text-sm sm:text-base md:text-lg font-black text-[#111827] uppercase leading-tight hover:text-[#CC0000] transition-colors line-clamp-2">
                                  {item.name}
                                </h3>
                              </Link>
                            </div>

                            {/* Variants — top right */}
                            {(() => {
                              let variants = null;
                              if (item.variants) {
                                if (typeof item.variants === 'object' && item.variants !== null) {
                                  variants = item.variants;
                                } else if (typeof item.variants === 'string') {
                                  try { variants = JSON.parse(item.variants); } catch (e) { variants = null; }
                                }
                              }
                              const hasValidVariants = variants && typeof variants === 'object' && Object.keys(variants).length > 0;
                              return hasValidVariants ? (
                                <div className="flex flex-col gap-1 sm:gap-1.5 shrink-0 items-end">
                                  {Object.entries(variants).map(([key, value]) => (
                                    <span key={key} className="bg-white text-[#111827] border border-gray-200 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] font-bold tracking-[0.1em] uppercase whitespace-nowrap">
                                      {key}: {String(value)}
                                    </span>
                                  ))}
                                </div>
                              ) : null;
                            })()}
                          </div>

                          {/* Bottom Row: Unit Price + Qty (left) | Total + Delete (right) */}
                          <div className="flex flex-col sm:flex-row sm:flex-nowrap justify-between items-start sm:items-end gap-4 mt-auto pt-3 sm:pt-4 border-t border-gray-100">
                            
                            {/* Left: Unit Price + Qty selector */}
                            <div className="flex flex-wrap sm:flex-nowrap items-end gap-4 sm:gap-6 md:gap-10 w-full sm:w-auto">
                              {/* Unit Price */}
                              <div className="flex flex-col gap-1">
                                <span className="text-[9px] sm:text-[10px] font-bold text-gray-400 tracking-[0.1em] uppercase">UNIT PRICE</span>
                                <div className="flex items-baseline gap-1 sm:gap-1.5">
                                  <span className="text-base sm:text-lg font-black text-[#111827] leading-none">
                                    {formatCurrency(parseFloat(String(item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price)) ? item.sale_price : item.price)) as any, storeSettings, currencies)}
                                  </span>
                                  {item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price)) && (
                                    <span className="text-xs sm:text-sm font-bold text-gray-400 line-through">
                                      {formatCurrency(parseFloat(String(item.price)) as any, storeSettings, currencies)}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Qty selector — matches ProductDetail style */}
                              <div className="flex flex-col gap-1">
                                <span className="text-[9px] sm:text-[10px] font-bold text-gray-400 tracking-[0.1em] uppercase">QTY</span>
                                <div className="flex items-center border-2 border-gray-200 bg-white h-[40px] sm:h-[44px] w-[110px] sm:w-[120px]">
                                  <button
                                    onClick={() => handleQuantityChange(item.id, item.quantity - 1, item.stock)}
                                    disabled={loading || item.quantity <= 1}
                                    className="flex-1 flex items-center justify-center hover:bg-gray-100 hover:text-[#CC0000] transition-colors h-full text-[#111827] disabled:opacity-40"
                                  >
                                    <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={3} />
                                  </button>
                                  <div className="w-9 sm:w-10 flex items-center justify-center font-black text-xs sm:text-sm text-[#111827] h-full border-x border-gray-200">
                                    {item.quantity}
                                  </div>
                                  <button
                                    onClick={() => handleQuantityChange(item.id, item.quantity + 1, item.stock)}
                                    disabled={loading || item.quantity >= item.stock}
                                    className="flex-1 flex items-center justify-center hover:bg-gray-100 hover:text-[#CC0000] transition-colors h-full text-[#111827] disabled:opacity-40"
                                  >
                                    <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={3} />
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Right: Total + Delete */}
                            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 w-full sm:w-auto">
                              <div className="text-left sm:text-right">
                                <span className="block text-[9px] sm:text-[10px] font-bold text-gray-400 tracking-[0.1em] uppercase mb-0.5">TOTAL</span>
                                <span className="text-lg sm:text-xl font-black text-[#111827] leading-none">
                                  {formatCurrency((parseFloat(String(item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price)) ? item.sale_price : item.price)) * item.quantity) as any, storeSettings, currencies)}
                                </span>
                              </div>
                              
                              <button
                                onClick={() => handleRemoveItem(item.id)}
                                disabled={loading}
                                className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center bg-white border border-gray-200 text-gray-400 hover:bg-[#CC0000] hover:text-white hover:border-[#CC0000] transition-colors"
                                aria-label="Remove item"
                              >
                                <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} />
                              </button>
                            </div>
                            
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Order Summary (Right) */}
                <div className="w-full lg:w-[35%] xl:w-[30%]">
                  <div className="bg-[#F5F5F5] p-8 lg:sticky lg:top-24">
                    <h2 className="text-lg font-black text-[#111827] uppercase tracking-tight mb-6">
                      ORDER SUMMARY
                    </h2>

                    <div className="space-y-4 mb-6 text-sm border-b border-gray-300 pb-6">
                      <div className="flex justify-between items-center text-[#5A5A5A] font-bold tracking-[0.1em] uppercase">
                        <span>SUBTOTAL</span>
                        <span className="text-[#111827]">{formatCurrency(parseFloat(String(dynamicSummary.subtotal)) as any, storeSettings, currencies)}</span>
                      </div>
                      {dynamicSummary.discount > 0 && (
                        <div className="flex justify-between items-center text-[#CC0000] font-bold tracking-[0.1em] uppercase">
                          <span>DISCOUNT</span>
                          <span>-{formatCurrency(parseFloat(String(dynamicSummary.discount)) as any, storeSettings, currencies)}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center text-[#5A5A5A] font-bold tracking-[0.1em] uppercase">
                        <span>SHIPPING</span>
                        <span className="text-[#111827]">{parseFloat(String(dynamicSummary.shipping)) === 0 ? 'FREE' : formatCurrency(parseFloat(String(dynamicSummary.shipping)) as any, storeSettings, currencies)}</span>
                      </div>
                      <div className="flex justify-between items-center text-[#5A5A5A] font-bold tracking-[0.1em] uppercase">
                        <span>TAX</span>
                        <span className="text-[#111827]">{formatCurrency(parseFloat(String(dynamicSummary.tax)) as any, storeSettings, currencies)}</span>
                      </div>
                    </div>

                    <div className="mb-8 pb-6 border-b border-gray-300">
                      <label className="block text-[10px] font-bold tracking-[0.1em] text-[#111827] uppercase mb-2">
                        PROMO CODE
                      </label>
                      <form onSubmit={handleApplyCoupon} className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="ENTER CODE"
                          disabled={couponApplied || couponLoading}
                          className="flex-1 px-4 py-3 bg-white border border-[#111827] text-[#111827] font-bold text-xs tracking-[0.1em] uppercase placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-[#CC0000] rounded-none disabled:bg-gray-100 disabled:text-gray-500"
                        />
                        <button
                          type="submit"
                          disabled={couponLoading}
                          className={`px-6 py-3 font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none whitespace-nowrap text-white ${
                            couponApplied
                              ? '!bg-[#111827] hover:!bg-black'
                              : '!bg-[#CC0000] hover:!bg-[#A30000]'
                          } ${couponLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {couponLoading ? '...' : couponApplied ? 'REMOVE' : 'APPLY'}
                        </button>
                      </form>
                      {couponApplied && (
                        <div className="mt-2 text-[10px] font-bold tracking-[0.1em] uppercase text-green-600 flex items-center gap-1">
                          <Zap className="w-3 h-3" /> APPLIED SUCCESSFULLY
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-end mb-8">
                      <span className="text-sm font-black text-[#111827] tracking-[0.1em] uppercase">TOTAL</span>
                      <span className="text-3xl font-black text-[#111827] tracking-tight leading-none">
                        {formatCurrency(parseFloat(String(dynamicSummary.total)) as any, storeSettings, currencies)}
                      </span>
                    </div>

                    <div className="space-y-4">
                      <Link
                        href={generateStoreUrl('store.checkout', store)}
                        className="w-full h-[52px] flex items-center justify-center gap-3 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none"
                      >
                        PROCEED TO CHECKOUT
                        <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                      </Link>
                      
                      <Link
                        href={generateStoreUrl('store.products', store)}
                        className="w-full h-[52px] flex items-center justify-center gap-3 bg-white border border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-white font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none"
                      >
                        CONTINUE SHOPPING
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12 md:py-20">
              <div className="bg-white border-2 border-dashed border-gray-300 p-8 md:p-16 max-w-2xl mx-auto">
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gray-100 flex items-center justify-center mx-auto mb-6 md:mb-8">
                  <ShoppingBag className="h-10 w-10 md:h-12 md:w-12 text-gray-400" />
                </div>
                <h2 className="text-2xl md:text-4xl font-black text-black mb-4 md:mb-6 uppercase tracking-tight leading-tight px-4">EMPTY GARAGE</h2>
                <p className="text-base md:text-lg text-gray-600 mb-8 md:mb-10 leading-relaxed px-4">
                  Your cart is empty. Start building your performance setup with premium automotive components.
                </p>
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-flex items-center justify-center px-6 md:px-8 py-3.5 md:py-4 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-xs md:text-sm tracking-[0.1em] uppercase transition-colors group w-full sm:w-auto max-w-sm mx-auto"
                >
                  <Wrench className="h-4 w-4 md:h-5 md:w-5 mr-2" />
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
          title="YOU MAY ALSO NEED"
          subtitle="Complete your setup with these premium automotive parts"
          storeSettings={storeSettings}
          currencies={currencies as any}
        />
      )}
    </StoreLayout>
  );
}

export default function CarsCart(props: CarsCartProps) {
  return (
    <>
      <Head title={`Shopping Cart - ${props.store.name}`} />
      <CartProvider storeId={props.store.id} isLoggedIn={props.isLoggedIn}>
        <CarsCartContent {...props} />
      </CartProvider>
    </>
  );
}