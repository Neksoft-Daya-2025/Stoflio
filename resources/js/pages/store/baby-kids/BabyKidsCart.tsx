import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { useCart, CartProvider } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import BabyKidsProductCard from '@/components/store/baby-kids/BabyKidsProductCard';

interface BabyKidsCartProps {
  store: any;
  storeContent?: any;
  cartItems?: any[];
  cartSummary?: any;
  relatedProducts?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

function BabyKidsCartContent({
  store = {},
  storeContent,
  cartItems = [],
  cartSummary,
  relatedProducts = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BabyKidsCartProps) {
  const { items, updateQuantity, removeItem, refreshCart, loading, summary } = useCart();
  const { props } = usePage();
  const storeSlug = (props.store as any)?.slug || props.theme || 'baby-kids';
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];
  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';

  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [dynamicSummary, setDynamicSummary] = useState(summary);

  useEffect(() => {
    refreshCart();
  }, []);

  useEffect(() => {
    setDynamicSummary(summary);
    if (couponApplied) {
      setCouponApplied(false);
      setCouponCode('');
    }
  }, [summary]);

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
    }
  };

  return (
    <div style={{ '--primary': primaryColor } as React.CSSProperties}>
      {/* Breadcrumb Section */}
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
            <span className="text-[#342A45] font-bold">Shopping Cart</span>
          </nav>
        </div>
      </section>

      {/* Banner Section */}
      <section className="bg-[var(--primary)] py-12 lg:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-6">
              Shopping Cart
            </h1>
            
            <div className="mt-6 flex items-center justify-center gap-6 text-sm sm:text-base">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-lg">{items.length}</span>
                <span className="text-white/90 font-medium">{items.length === 1 ? 'Item' : 'Items'}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="bg-[#EFECF3] py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12">
          {items.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
              {/* Cart Items */}
              <div className="lg:col-span-2">
                <div className="space-y-6">
                  {items.map((item) => {
                    const itemPrice = (item.sale_price && parseFloat(item.sale_price as any) < parseFloat(item.price as any) ? item.sale_price : item.price);
                    const itemSubtotal = itemPrice * item.quantity;

                    return (
                      <div key={item.id} className="group relative flex flex-col sm:flex-row gap-5 sm:gap-6 p-4 sm:p-5 bg-white rounded-3xl border border-[#EAE4F2] transition-all duration-300 hover:shadow-md hover:border-[#CDC4D9]">
                        
                        {/* Product Image */}
                        <Link 
                          href={generateStoreUrl('store.product', store, { id: item.product_id })}
                          className="relative w-full sm:w-36 aspect-square sm:aspect-auto sm:h-36 shrink-0 overflow-hidden bg-[#EFECF3] rounded-2xl border border-[#EAE4F2]"
                        >
                          <img
                            src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/400x400/F5F8F9/5A8B9C?text=${encodeURIComponent(item.name)}`}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/400x400/F5F8F9/5A8B9C?text=${encodeURIComponent(item.name)}`;
                            }}
                          />
                          {/* Discount Badge */}
                          {item.sale_price && parseFloat(item.sale_price as any) < parseFloat(item.price as any) && (
                            <div className="absolute top-2 left-2 bg-[#917EAD] text-white text-[10px] font-extrabold px-2 py-1 rounded-xl shadow-sm">
                              -{Math.round(((parseFloat(item.price as any) - parseFloat(item.sale_price as any)) / parseFloat(item.price as any)) * 100)}%
                            </div>
                          )}
                        </Link>

                        {/* Product Info & Controls */}
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          {/* Top: Title & Remove */}
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <span className="text-[#837398] text-xs font-bold mb-1 block">
                                {item.category?.name || 'Product'}
                              </span>
                              <Link href={generateStoreUrl('store.product', store, { id: item.product_id })}>
                                <h3 className="text-lg sm:text-xl font-extrabold text-[#342A45] leading-tight line-clamp-2 group-hover:text-[#917EAD] transition-colors duration-300">
                                  {item.name}
                                </h3>
                              </Link>
                            </div>
                            
                            {/* Remove Button */}
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              className="w-8 h-8 shrink-0 rounded-xl flex items-center justify-center transition-all duration-300 bg-[#EFECF3] text-[#A99CB8] hover:bg-red-50 hover:text-red-500"
                              title="Remove item"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>

                          {/* Variants */}
                          {item.variants && Object.entries(item.variants).length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {Object.entries(item.variants).map(([key, value]) => (
                                <span key={key} className="inline-block bg-[#EFECF3] text-[#837398] px-3 py-1 rounded-lg text-xs font-bold">
                                  {key}: <span className="text-[#342A45]">{String(value)}</span>
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Bottom: Price & Quantity */}
                          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mt-5 pt-4 sm:pt-0 border-t border-[#EAE4F2] sm:border-t-0">
                            {/* Price */}
                            <div className="flex flex-col">
                              <span className="text-xs font-bold text-[#A99CB8] mb-1 hidden sm:block">Price</span>
                              <div className="flex items-baseline gap-2">
                                {item.sale_price && parseFloat(item.sale_price as any) < parseFloat(item.price as any) ? (
                                  <>
                                    <span className="text-xl sm:text-2xl font-black text-[#917EAD] leading-none">
                                      {formatCurrency(item.sale_price as any, storeSettings as any, currencies as any)}
                                    </span>
                                    <span className="text-sm text-[#A99CB8] line-through font-bold">
                                      {formatCurrency(item.price as any, storeSettings as any, currencies as any)}
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-xl sm:text-2xl font-black text-[#917EAD] leading-none">
                                    {formatCurrency(item.price as any, storeSettings as any, currencies as any)}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                              {/* Quantity Control */}
                              <div className="flex flex-col items-start">
                                <span className="text-xs font-bold text-[#A99CB8] mb-1 hidden sm:block">Quantity</span>
                                <div className="inline-flex items-center rounded-xl bg-[#EFECF3] border border-[#EAE4F2] p-1">
                                  <button
                                    onClick={() => handleQuantityChange(item.id, item.quantity - 1, item.stock)}
                                    disabled={item.quantity <= 1 || loading}
                                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-white text-[#917EAD] hover:bg-[#EAE4F2] transition-colors disabled:opacity-40 shadow-sm"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 12H4" /></svg>
                                  </button>
                                  <span className="w-10 text-center text-sm font-black text-[#342A45]">
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() => handleQuantityChange(item.id, item.quantity + 1, item.stock)}
                                    disabled={item.quantity >= item.stock || loading}
                                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-white text-[#917EAD] hover:bg-[#EAE4F2] transition-colors disabled:opacity-40 shadow-sm"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                                  </button>
                                </div>
                              </div>

                              {/* Item Total */}
                              <div className="flex flex-col items-end">
                                <span className="text-xs font-bold text-[#A99CB8] mb-1 hidden sm:block">Total</span>
                                <span className="text-xl font-black text-[#342A45]">
                                  {formatCurrency(itemSubtotal as any, storeSettings as any, currencies as any)}
                                </span>
                              </div>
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
                <div className="bg-white rounded-3xl border-2 border-[#EAE4F2] shadow-[0_8px_30px_rgba(90,139,156,0.12)] p-6 sm:p-8 lg:sticky lg:top-8">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#342A45] mb-6 sm:mb-8 text-center tracking-tight">
                    Order Summary
                  </h2>

                  {/* Coupon Section */}
                  <div className="mb-6 pb-6 border-b border-[#EAE4F2]">
                    <label className="block text-sm font-bold text-[#342A45] mb-3">
                      Coupon Code
                    </label>
                    <form onSubmit={handleApplyCoupon} className="space-y-3">
                      <div className="flex flex-col sm:flex-row rounded-2xl border-2 border-[#EAE4F2] overflow-hidden bg-white focus-within:border-[#917EAD] transition-colors duration-300">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Enter code"
                          disabled={couponApplied}
                          className="flex-1 px-4 py-3 border-0 bg-transparent text-[#342A45] placeholder:text-[#A99CB8] focus:ring-0 font-medium text-sm disabled:bg-gray-50 disabled:cursor-not-allowed"
                        />
                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full sm:w-auto sm:min-w-[96px] px-5 py-3 font-bold text-sm tracking-wide transition-all duration-300 !bg-[#917EAD] !hover:bg-[#7A6894] text-white shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {couponApplied ? 'Remove' : 'Apply'}
                        </button>
                      </div>
                      {couponApplied && (
                        <div className="flex items-center gap-2 text-sm text-[#917EAD] font-bold bg-[#EFECF3] px-4 py-2 rounded-2xl border border-[#EAE4F2]">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          Coupon applied!
                        </div>
                      )}
                    </form>
                  </div>

                  {/* Summary Details */}
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-[#837398] font-medium">Subtotal</span>
                      <span className="font-bold text-[#342A45]">
                        {formatCurrency(dynamicSummary.subtotal as any, storeSettings as any, currencies as any)}
                      </span>
                    </div>

                    {dynamicSummary.discount > 0 && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-[#837398] font-medium">Discount</span>
                        <span className="font-bold text-[#917EAD]">
                          -{formatCurrency(dynamicSummary.discount as any, storeSettings as any, currencies as any)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-sm">
                      <span className="text-[#837398] font-medium">Shipping</span>
                      <span className="font-bold text-[#342A45]">
                        {dynamicSummary.shipping === 0 ? 'Free' : formatCurrency(dynamicSummary.shipping as any, storeSettings as any, currencies as any)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-sm">
                      <span className="text-[#837398] font-medium">Tax</span>
                      <span className="font-bold text-[#342A45]">
                        {formatCurrency(dynamicSummary.tax as any, storeSettings as any, currencies as any)}
                      </span>
                    </div>

                    <div className="border-t-2 border-[#EAE4F2] pt-5 mt-2">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-extrabold text-[#342A45]">Total</span>
                        <span className="text-2xl font-black text-[#917EAD]">
                          {formatCurrency(dynamicSummary.total as any, storeSettings as any, currencies as any)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <Link
                      href={generateStoreUrl('store.checkout', store)}
                      className="w-full bg-[#917EAD] hover:bg-[#7A6894] text-white px-6 py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 shadow-md hover:shadow-lg"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      <span>Proceed to Checkout</span>
                    </Link>

                    <Link
                      href={generateStoreUrl('store.products', store)}
                      className="w-full border-2 border-[#EAE4F2] text-[#917EAD] px-6 py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 hover:border-[#917EAD] hover:bg-[#EFECF3]"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                      <span>Continue Shopping</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-xl mx-auto rounded-3xl border-2 border-[#EAE4F2] bg-white px-8 py-24 text-center shadow-sm">
              <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#EFECF3] text-[#917EAD]">
                <svg className="h-10 w-10" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                </svg>
              </div>
              <h2 className="text-3xl font-extrabold text-[#342A45] mb-3 tracking-tight">Your Cart is Empty</h2>
              <p className="text-base text-[#837398] font-medium mb-8 leading-relaxed">
                Start adding amazing products for your little ones!
              </p>
              <Link
                href={generateStoreUrl('store.products', store)}
                className="inline-flex items-center justify-center bg-[#917EAD] hover:bg-[#7A6894] text-white px-10 py-4 rounded-2xl font-bold text-sm transition-all duration-300 shadow-md hover:shadow-lg"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16m-7 6h7" />
                </svg>
                <span>Browse Products</span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="bg-white py-16 lg:py-20 border-t border-[#EAE4F2]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="text-center mb-12 max-w-3xl mx-auto">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#342A45] leading-[1.1] tracking-tight mb-5">
                You Might Also Love
              </h2>
              <p className="text-base sm:text-lg text-[#837398] font-medium leading-relaxed">
                Complete your shopping with these amazing products
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.slice(0, 4).map((product: any) => (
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

export default function BabyKidsCart(props: BabyKidsCartProps) {
  return (
    <StoreLayout
      storeName={props.store.name}
      logo={props.store.logo}
      cartCount={props.cartCount}
      wishlistCount={props.wishlistCount}
      isLoggedIn={props.isLoggedIn ?? false}
      userName={props.userName}
      customPages={props.customPages}
      storeId={props.store.id}
      storeContent={props.storeContent}
      theme="baby-kids"
      store={props.store}
    >
      <Head title={`Shopping Cart - ${props.store.name}`} />
      <BabyKidsCartContent {...props} />
    </StoreLayout>
  );
}
