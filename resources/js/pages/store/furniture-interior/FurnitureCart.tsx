import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ShoppingCart, Minus, Plus, Trash2, ArrowLeft, Heart } from 'lucide-react';
import { useCart, CartProvider } from '@/contexts/CartContext';
import { useWishlist, WishlistProvider } from '@/contexts/WishlistContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import FurnitureProductCard from '@/components/store/furniture-interior/FurnitureProductCard';

interface FurnitureCartProps {
  store: any;
  storeContent?: any;
  customPages?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  cartItems?: any[];
  cartSummary?: any;
  relatedProducts?: any[];
}

function FurnitureCartContent({
  store,
  storeContent,
  customPages = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  relatedProducts = [],
}: FurnitureCartProps) {
  const { props } = usePage();
  const storeSettings = (props.storeSettings || {}) as any;
  const currencies = (props.currencies || []) as any[];

  const { items, updateQuantity, removeItem, refreshCart, loading, summary } = useCart();
  const { isInWishlist, toggleWishlist, loading: wishlistLoading } = useWishlist();

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [dynamicSummary, setDynamicSummary] = useState(summary);
  const [couponLoading, setCouponLoading] = useState(false);

  const handleWishlistToggle = async (productId: number) => {
    await toggleWishlist(productId);
  };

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
      // Remove coupon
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
          
          // Show success message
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
      cartCount={cartCount}
      wishlistCount={wishlistCount}
      isLoggedIn={isLoggedIn}
      customPages={customPages.length > 0 ? customPages : undefined}
      storeContent={storeContent}
      storeId={store.id}
      theme={store.theme || 'furniture-interior'}
    >
      <main className="min-h-screen bg-white">
        {/* Breadcrumb Navigation */}
        <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <nav className="flex min-w-0 items-center text-sm font-light overflow-x-auto no-scrollbar">
              <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors whitespace-nowrap">
                Home
              </Link>
              <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
              <span className="text-[#2C2A28] font-light shrink min-w-0">
                Shopping Cart
              </span>
            </nav>
          </div>
        </section>

        {/* Banner Section */}
        <section className="bg-[#2C2A28] py-10 sm:py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12 text-center">
            <h1 className="break-words font-serif text-2xl text-[#F5F2EC] max-w-4xl mx-auto mb-3 sm:mb-4 sm:text-3xl lg:text-5xl">
              Shopping Cart
            </h1>
            {items.length > 0 ? (
              <p className="text-[#F5F2EC]/70 text-base font-light max-w-2xl mx-auto break-words sm:text-lg">
                {items.length} - curated {items.length === 1 ? 'piece' : 'pieces'} ready for your space
              </p>
            ) : (
              <p className="text-[#F5F2EC]/70 text-base font-light max-w-2xl mx-auto break-words sm:text-lg">
                Your furniture collection awaits
              </p>
            )}
          </div>
        </section>

        {/* Main Cart Content */}
        <section className="py-10 sm:py-16 lg:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            {items.length > 0 ? (
              <div className="grid min-w-0 lg:grid-cols-3 gap-8 lg:gap-12">
                <div className="lg:col-span-2 space-y-6">
                  {items.map((item) => (
                    <article key={item.id} className="group min-w-0 max-w-full bg-white rounded-2xl border border-[#E8E4DE] hover:border-[#9A7E64]/40 hover:shadow-xl hover:shadow-[#2C2A28]/5 transition-all duration-500 overflow-hidden">
                      <div className="flex min-w-0 max-w-full flex-col md:flex-row">
                        
                        {/* Left - Product Image */}
                        <div className="relative w-full md:w-64 aspect-[5/4] md:aspect-square overflow-hidden bg-[#F5F2EC] shrink-0">
                          <Link href={generateStoreUrl('store.product', store, { id: item.product_id })} className="block w-full h-full">
                            <img
                              src={item.cover_image ? getImageUrl(item.cover_image) : `/storage/products/furniture-${item.id || 'default'}.jpg`}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://placehold.co/600x600/F5F2EC/2C2A28?text=${encodeURIComponent(item.name)}`;
                              }}
                              alt={item.name}
                              className="w-full h-full max-w-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                          </Link>
                          
                          {/* Floating Badges */}
                          <div className="absolute top-4 left-4 flex flex-col gap-2">
                            {(() => {
                              const hasDiscount = item.sale_price && parseFloat(String(item.sale_price)) > 0 && parseFloat(String(item.sale_price)) < parseFloat(String(item.price));
                              return hasDiscount ? (
                                <div className="bg-[#9A7E64] text-white px-2.5 py-1 rounded-full text-xs font-medium shadow-lg">
                                  -{Math.round(((parseFloat(String(item.price)) - parseFloat(String(item.sale_price))) / parseFloat(String(item.price))) * 100)}%
                                </div>
                              ) : null;
                            })()}
                          </div>

                          {/* Variants Indicator */}
                          {(() => {
                            let variants = null;
                            if (item.variants) {
                              if (typeof item.variants === 'object' && item.variants !== null) {
                                variants = item.variants;
                              } else if (typeof item.variants === 'string') {
                                try {
                                  variants = JSON.parse(item.variants);
                                } catch (e) {
                                  variants = null;
                                }
                              }
                            }
                            const hasValidVariants = variants && typeof variants === 'object' && Object.keys(variants).length > 0;
                            return hasValidVariants ? (
                              <div className="absolute top-4 right-4 bg-[#2C2A28] text-white px-2.5 py-1 rounded-full text-xs font-medium shadow-lg">
                                Options
                              </div>
                            ) : null;
                          })()}
                        </div>

                        {/* Right - Product Details */}
                        <div className="min-w-0 flex-1 p-4 sm:p-6 flex flex-col">
                          
                          {/* Header Row */}
                          <div className="flex min-w-0 items-start justify-between mb-4 gap-3">
                            <div className="min-w-0 flex-1 pr-0 sm:pr-4">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs text-[#9A7E64] bg-[#F5F2EC] px-3 py-1 rounded-full font-medium">
                                  {item.category?.name || 'Furniture'}
                                </span>
                              </div>
                              
                              <Link href={generateStoreUrl('store.product', store, { id: item.product_id })}>
                                <h3 className="break-words text-lg font-serif text-[#2C2A28] leading-tight mb-3 group-hover:text-[#9A7E64] transition-colors duration-500 cursor-pointer">
                                  {item.name}
                                </h3>
                              </Link>
                              
                              {/* Stock Status */}
                              <div className="flex items-center gap-2 mb-3">
                                {item.stock > 0 ? (
                                  <>
                                    <div className="w-2 h-2 bg-[#9A7E64] rounded-full"></div>
                                    <span className="text-sm text-[#2C2A28]/70 font-light">
                                      In Stock ({item.stock} available)
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-2 h-2 bg-[#9A7E64]/40 rounded-full"></div>
                                    <span className="text-sm text-[#2C2A28]/50 font-light">
                                      Made to Order
                                    </span>
                                  </>
                                )}
                              </div>

                              {/* Variant Details */}
                              {(() => {
                                let variants = null;
                                if (item.variants) {
                                  if (typeof item.variants === 'object' && item.variants !== null) {
                                    variants = item.variants;
                                  } else if (typeof item.variants === 'string') {
                                    try {
                                      variants = JSON.parse(item.variants);
                                    } catch (e) {
                                      variants = null;
                                    }
                                  }
                                }
                                
                                if (!variants || typeof variants !== 'object' || Object.keys(variants).length === 0) return null;
                                
                                return (
                                  <div className="mb-4">
                                    <div className="flex flex-wrap gap-2">
                                      {Object.entries(variants).map(([key, value]: [string, any]) => (
                                        <span key={key} className="text-xs text-[#2C2A28] bg-[#F5F2EC] px-2 py-1 rounded-full font-medium border border-[#2C2A28]/10">
                                          {key}: {value}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="flex shrink-0 items-center gap-2">
                              {/* Wishlist Button */}
                              <button
                                onClick={() => handleWishlistToggle(item.product_id)}
                                disabled={wishlistLoading}
                                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-500 shadow-md border border-[#2C2A28]/10 ${isInWishlist(item.product_id) ? 'bg-[#9A7E64] text-white' : 'bg-[#F5F2EC] text-[#2C2A28] hover:bg-[#9A7E64] hover:text-white'} ${wishlistLoading ? 'cursor-not-allowed opacity-50' : ''}`}
                                aria-label={isInWishlist(item.product_id) ? "Remove from wishlist" : "Add to wishlist"}
                              >
                                <Heart className={`w-4 h-4 transition-colors ${isInWishlist(item.product_id) ? 'fill-current' : ''}`} />
                              </button>
                              {/* Remove Button */}
                              <button
                                onClick={() => handleRemoveItem(item.id)}
                                disabled={loading}
                                className={`w-10 h-10 rounded-full bg-[#F5F2EC] text-[#2C2A28] hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors duration-500 shadow-md border border-[#2C2A28]/10 ${loading ? 'cursor-not-allowed opacity-50' : ''}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Pricing Section */}
                          <div className="border-t border-[#E8E4DE] pt-4 mt-auto">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                              
                              {/* Price Display */}
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
                                  {(() => {
                                    const hasDiscount = item.sale_price && parseFloat(String(item.sale_price)) > 0 && parseFloat(String(item.sale_price)) < parseFloat(String(item.price));

                                    if (hasDiscount) {
                                      return (
                                        <>
                                          <span className="text-xl font-serif text-[#2C2A28]">
                                            {formatCurrency(parseFloat(String(item.sale_price)) as any, storeSettings, currencies)}
                                          </span>
                                          <span className="text-base text-[#2C2A28]/40 line-through font-light">
                                            {formatCurrency(parseFloat(String(item.price)) as any, storeSettings, currencies)}
                                          </span>
                                          <span className="bg-[#9A7E64]/20 text-[#9A7E64] text-sm font-medium px-3 py-1 rounded-full">
                                            Save {formatCurrency((parseFloat(String(item.price)) - parseFloat(String(item.sale_price))) as any, storeSettings, currencies)}
                                          </span>
                                        </>
                                      );
                                    } else {
                                      return (
                                        <span className="text-xl font-serif text-[#2C2A28]">
                                          {formatCurrency(parseFloat(String(item.price)) as any, storeSettings, currencies)}
                                        </span>
                                      );
                                    }
                                  })()}
                                </div>
                              </div>

                              {/* Quantity & Total Controls */}
                              <div className="flex min-w-0 items-center gap-4">
                                
                                {/* Quantity Selector */}
                                <div className="flex items-center bg-[#F5F2EC] rounded-full border border-[#2C2A28]/20 overflow-hidden">
                                  <button
                                    onClick={() => handleQuantityChange(item.id, item.quantity - 1, item.stock)}
                                    disabled={loading || item.quantity <= 1}
                                    className="w-10 h-10 bg-transparent text-[#2C2A28] hover:bg-[#9A7E64] hover:text-white flex items-center justify-center transition-colors duration-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <Minus className="w-4 h-4" />
                                  </button>
                                  <span className="w-14 text-center py-2 font-medium text-[#2C2A28]">{item.quantity}</span>
                                  <button
                                    onClick={() => handleQuantityChange(item.id, item.quantity + 1, item.stock)}
                                    disabled={loading || item.quantity >= item.stock}
                                    className="w-10 h-10 bg-transparent text-[#2C2A28] hover:bg-[#9A7E64] hover:text-white flex items-center justify-center transition-colors duration-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                </div>
                                
                                {/* Item Total */}
                                <div className="text-right">
                                  <p className="text-xs text-[#2C2A28]/60 font-light mb-1">Total</p>
                                  <div className="text-lg font-serif text-[#2C2A28]">
                                    {formatCurrency((parseFloat(String(item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price)) ? item.sale_price : item.price)) * item.quantity) as any, storeSettings, currencies)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="min-w-0 lg:col-span-1">
                  <div className="bg-[#F5F2EC]/50 rounded-[2rem] p-5 sm:p-8 shadow-lg border border-[#2C2A28]/10 sticky top-6">
                    <h2 className="text-xl sm:text-2xl font-serif text-[#2C2A28] mb-6 sm:mb-8 text-center">Order Summary</h2>

                    {/* Coupon Section - At Top */}
                    <div className="mb-8 pb-6 border-b border-[#2C2A28]/10">
                      <label className="block text-sm font-medium text-[#2C2A28] mb-3">
                        Coupon Code
                      </label>
                      <form onSubmit={handleApplyCoupon} className="space-y-3">
                        <div className="flex min-w-0 rounded-full border border-[#2C2A28]/20 overflow-hidden bg-white">
                          <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            placeholder="Enter coupon code"
                            disabled={couponApplied || couponLoading}
                            className="min-w-0 flex-1 px-4 py-3 border-0 bg-transparent text-[#2C2A28] placeholder:text-[#2C2A28]/50 focus:ring-0 font-light text-sm sm:px-5"
                          />
                          <button
                            type="submit"
                            disabled={couponLoading}
                            className={`shrink-0 px-4 py-3 font-light text-sm transition-all duration-500 sm:px-6 ${couponApplied ? 'bg-red-500 hover:bg-red-600 text-white' : '!bg-[#2C2A28] hover:!bg-[#9A7E64] text-white'} ${couponLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            {couponLoading ? 'Applying...' : couponApplied ? 'Remove' : 'Apply'}
                          </button>
                        </div>
                        {couponApplied && (
                          <div className="flex items-center gap-2 text-sm text-[#9A7E64] font-medium bg-[#9A7E64]/10 px-4 py-2 rounded-full">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Coupon applied successfully!
                          </div>
                        )}
                      </form>
                    </div>

                    <div className="space-y-5 mb-8">
                      <div className="flex justify-between items-center">
                        <span className="text-[#2C2A28]/60 font-light">Subtotal</span>
                        <span className="font-medium text-[#2C2A28]">{formatCurrency(dynamicSummary.subtotal, storeSettings, currencies)}</span>
                      </div>
                      {dynamicSummary.discount > 0 && (
                        <div className="flex justify-between items-center text-[#9A7E64]">
                          <span className="font-light">Discount</span>
                          <span className="font-medium">-{formatCurrency(dynamicSummary.discount, storeSettings, currencies)}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-[#2C2A28]/60 font-light">Shipping</span>
                        <span className="font-medium text-[#2C2A28]">
                          {dynamicSummary.shipping === 0 ? 'Free' : formatCurrency(dynamicSummary.shipping, storeSettings, currencies)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[#2C2A28]/60 font-light">Tax</span>
                        <span className="font-medium text-[#2C2A28]">{formatCurrency(dynamicSummary.tax, storeSettings, currencies)}</span>
                      </div>
                      <div className="border-t border-[#2C2A28]/20 pt-5">
                        <div className="flex justify-between items-center">
                          <span className="text-lg font-serif text-[#2C2A28]">Total</span>
                          <span className="text-2xl font-serif text-[#2C2A28]">{formatCurrency(dynamicSummary.total, storeSettings, currencies)}</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      href={generateStoreUrl('store.checkout', store)}
                      className="w-full bg-[#2C2A28] text-white px-8 py-4 rounded-full font-light hover:bg-[#9A7E64] transition-colors duration-500 flex items-center justify-center gap-3 mb-4 shadow-lg"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      <span>Proceed to Checkout</span>
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </Link>

                    <Link
                      href={generateStoreUrl('store.products', store)}
                      className="w-full border border-[#2C2A28]/30 text-[#2C2A28] px-8 py-4 rounded-full font-light hover:bg-[#2C2A28] hover:text-white transition-colors duration-500 flex items-center justify-center gap-3 shadow-sm"
                    >
                      <ArrowLeft className="w-5 h-5" />
                      <span>Continue Shopping</span>
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 sm:py-20 bg-[#F5F2EC]/30 rounded-[2rem] border border-[#2C2A28]/5 px-4">
                <div className="w-24 h-24 sm:w-32 sm:h-32 bg-[#9A7E64]/20 rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8">
                  <ShoppingCart className="w-12 h-12 sm:w-16 sm:h-16 text-[#9A7E64]" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif text-[#2C2A28] mb-4">Your cart is empty</h2>
                <p className="text-[#2C2A28]/60 font-light text-base sm:text-lg mb-8 max-w-md mx-auto leading-relaxed">
                  Discover our beautiful furniture collection and start creating your dream space
                </p>
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-flex items-center gap-3 bg-[#2C2A28] text-white px-10 py-4 rounded-full font-light hover:bg-[#9A7E64] transition-colors duration-500 shadow-lg"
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
          <section className="bg-[#F5F2EC]/50 py-10 sm:py-16 lg:py-24">
            <div className="container mx-auto px-4 sm:px-6 lg:px-12">
              <div className="text-center mb-10 sm:mb-16">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif text-[#2C2A28] mb-4">You Might Also Love</h2>
                <p className="text-[#2C2A28]/60 font-light text-base sm:text-lg max-w-2xl mx-auto">
                  Discover more beautiful pieces to complete your collection
                </p>
              </div>
              <div className="grid min-w-0 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8">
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
    </StoreLayout>
  );
}

export default function FurnitureCart(props: FurnitureCartProps) {
  return (
    <>
      <Head title={`Shopping Cart - ${props.store.name}`} />
      <CartProvider storeId={props.store.id} isLoggedIn={!!props.isLoggedIn}>
        <WishlistProvider>
          <FurnitureCartContent {...props} />
        </WishlistProvider>
      </CartProvider>
    </>
  );
}