import React, { useState, useEffect, useRef } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import PerfumeProductCard from '@/components/store/perfume-fragrances/PerfumeProductCard';
import { useCart, CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { Minus, Plus, Trash2, ShoppingCart, ArrowRight } from 'lucide-react';

interface PerfumeCartProps {
  store: any;
  cartItems?: any[];
  cartSummary?: any;
  relatedProducts?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  storeContent?: any;
  customPages?: Array<{ id: number; name: string; href: string }>;
}

function PerfumeCartBody({
  store,
  relatedProducts = [],
  storeContent = {},
}: {
  store: any;
  relatedProducts: any[];
  storeContent: any;
}) {
  const { props } = usePage<any>();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const { items, updateQuantity, removeItem, refreshCart, loading, summary } = useCart();
  const initialRefresh = useRef(refreshCart);

  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSubmitting, setCouponSubmitting] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponTotal, setCouponTotal] = useState<number | null>(null);

  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  useEffect(() => {
    initialRefresh.current();
  }, []);

  const displayDiscount = couponApplied ? couponDiscount : summary.discount || 0;
  const displayTotal = couponApplied && couponTotal !== null ? couponTotal : summary.total || 0;

  const handleQuantityChange = async (id: number, qty: number, stock: number) => {
    const next = Math.min(Math.max(qty, 1), stock || 1);
    await updateQuantity(id, next);
  };

  const handleRemove = async (id: number) => {
    await removeItem(id);
    await refreshCart();
  };

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (couponApplied) {
      setCouponApplied(false);
      setCouponCode('');
      setCouponDiscount(0);
      setCouponTotal(null);
      setCouponMessage('');
      setCouponError('');
      return;
    }
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    setCouponSubmitting(true);
    setCouponMessage('');
    setCouponError('');
    try {
      const res = await fetch(route('api.coupon.validate'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({ store_id: store.id, coupon_code: couponCode.trim() }),
      });
      const data = await res.json();
      if (data.valid) {
        setCouponApplied(true);
        setCouponDiscount(Number(data.discount) || 0);
        setCouponTotal(Number(data.new_total) || null);
        setCouponMessage(data.message || 'Coupon applied successfully.');
      } else {
        setCouponError(data.message || 'Coupon could not be applied.');
      }
    } catch {
      setCouponError('Error validating coupon. Please try again.');
    } finally {
      setCouponSubmitting(false);
    }
  };

  const getUnitPrice = (item: any) => {
    const price = parseFloat(String(item.price || 0));
    const sale = item.sale_price ? parseFloat(String(item.sale_price)) : null;
    return sale && sale < price ? sale : price;
  };

  const hasSale = (item: any) =>
    item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price));

  const parseVariants = (item: any) => {
    const v = item.selected_variants || item.variants;
    if (!v) return {};
    if (typeof v === 'string') {
      try { return JSON.parse(v); } catch { return {}; }
    }
    return typeof v === 'object' && !Array.isArray(v) ? v : {};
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
              <span className="text-[var(--primary)] font-medium">Shopping Cart</span>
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
                Shopping Cart
              </h1>
              <div className="md:absolute md:right-0 flex items-end justify-center gap-8 md:pb-1">
                <div className="text-center md:text-left">
                  <span className="block font-serif text-3xl leading-none text-[#F5EDE6]">
                    {items.length}
                  </span>
                  <span className="mt-1.5 block text-xs font-medium tracking-wide text-[#F5EDE6]/65 uppercase">
                    {items.length === 1 ? 'Item' : 'Items'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Cart Content ── */}
      <section className="py-10 lg:py-16">
        <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
          <div className="max-w-[1400px] mx-auto">

            {items.length > 0 ? (
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">

                {/* ── Items ── */}
                <div className="space-y-4">
                  {items.map((item) => {
                    const unitPrice = getUnitPrice(item);
                    const variants = parseVariants(item);
                    const isOutOfStock = item.stock <= 0 || item.is_active === false;
                    const productId = item.product_id || item.id;

                    return (
                      <article
                        key={item.id}
                        className="group grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-0 rounded-sm border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
                      >
                        {/* Image */}
                        <Link
                          href={generateStoreUrl('store.product', store, { id: productId })}
                          className="relative overflow-hidden bg-[#F5EDE6] block self-stretch aspect-[4/3] sm:aspect-auto sm:h-full"
                        >
                          <img
                            src={getImageUrl(item.cover_image)}
                            alt={item.name}
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/400x533/F5EDE6/B5603E?text=${encodeURIComponent(item.name)}`;
                            }}
                          />
                          {isOutOfStock && <div className="absolute inset-0 bg-white/30" />}
                          {/* Badges */}
                          <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                            {isOutOfStock && (
                              <span className="bg-black/80 text-white px-2.5 py-0.5 text-[10px] font-bold tracking-[0.15em] uppercase rounded-sm">
                                Sold Out
                              </span>
                            )}
                            {hasSale(item) && !isOutOfStock && (
                              <span className="bg-[var(--primary)] text-white px-2.5 py-0.5 text-[10px] font-bold tracking-[0.15em] uppercase rounded-sm">
                                -{Math.round(((parseFloat(String(item.price)) - parseFloat(String(item.sale_price))) / parseFloat(String(item.price))) * 100)}%
                              </span>
                            )}
                          </div>
                        </Link>

                        {/* Details */}
                        <div className="flex flex-col p-5 sm:p-6 bg-white min-h-[200px]">
                          {/* Top: category (left) + variants (right) + name */}
                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-3 mb-2">
                              {item.category?.name && (
                                <span className="text-xs font-semibold tracking-[0.1em] uppercase text-[#E8825A]">
                                  {item.category.name}
                                </span>
                              )}
                              {Object.keys(variants).length > 0 && (
                                <div className="flex flex-wrap justify-end gap-1.5 shrink-0">
                                  {Object.entries(variants).map(([key, value]) => (
                                    <span
                                      key={key}
                                      className="border border-[var(--primary)]/20 bg-[#F5EDE6] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--primary)] rounded-sm whitespace-nowrap"
                                    >
                                      {key}: {String(value)}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                            <Link href={generateStoreUrl('store.product', store, { id: productId })}>
                              <h3 className="font-serif text-xl leading-tight text-[#1A1A1A] mb-3 group-hover:text-[var(--primary)] transition-colors duration-300">
                                {item.name}
                              </h3>
                            </Link>
                          </div>

                          {/* Divider */}
                          <div className="w-full h-px bg-gray-100 my-4" />

                          {/* Bottom: price row + qty/total/delete row */}
                          <div className="space-y-4">
                            {/* Price */}
                            <div className="flex items-baseline gap-3">
                              <span className="text-xl font-semibold text-[#1A1A1A] leading-none">
                                {formatCurrency(hasSale(item) ? item.sale_price : item.price, storeSettings, currencies)}
                              </span>
                              {hasSale(item) && (
                                <span className="text-sm text-gray-400 line-through">
                                  {formatCurrency(item.price, storeSettings, currencies)}
                                </span>
                              )}
                            </div>

                            {/* Qty · Item total · Delete */}
                            <div className="flex items-center justify-between gap-3">
                              {/* Qty stepper */}
                              <div className="flex items-center border border-[var(--primary)]/20 rounded-sm overflow-hidden">
                                <button
                                  onClick={() => handleQuantityChange(item.id, item.quantity - 1, item.stock)}
                                  disabled={loading || item.quantity <= 1}
                                  className="flex h-9 w-9 items-center justify-center text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="flex h-9 w-10 items-center justify-center border-x border-[var(--primary)]/20 text-sm font-semibold text-[#1A1A1A]">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => handleQuantityChange(item.id, item.quantity + 1, item.stock)}
                                  disabled={loading || item.quantity >= item.stock}
                                  className="flex h-9 w-9 items-center justify-center text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              {/* Item total */}
                              <div className="flex flex-col items-end">
                                <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-gray-400 mb-0.5">Total</span>
                                <span className="text-base font-semibold text-[var(--primary)]">
                                  {formatCurrency(unitPrice * item.quantity, storeSettings, currencies)}
                                </span>
                              </div>

                              {/* Delete */}
                              <button
                                onClick={() => handleRemove(item.id)}
                                disabled={loading}
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[var(--primary)]/30 text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-all duration-500 disabled:opacity-50"
                                aria-label="Remove item"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* ── Order Summary ── */}
                <aside className="lg:sticky lg:top-8 lg:self-start">
                  <div className="rounded-sm border border-[var(--primary)]/15 bg-[#F5EDE6] p-6 sm:p-8">
                    <h2 className="font-serif text-3xl text-[var(--primary)] mb-6">Order Summary</h2>

                    {/* Coupon */}
                    <div className="mb-6 pb-6 border-b border-[var(--primary)]/15">
                      <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">
                        Coupon Code
                      </label>
                      <form onSubmit={handleCoupon} className="flex">
                        <input
                          type="text"
                          value={couponCode}
                          onChange={(e) => { setCouponCode(e.target.value); setCouponError(''); setCouponMessage(''); }}
                          placeholder="Enter code"
                          disabled={couponApplied || couponSubmitting}
                          className="min-w-0 flex-1 rounded-l-sm border border-r-0 border-[var(--primary)]/20 bg-white px-4 py-3 text-sm text-[#1A1A1A] placeholder:text-gray-400 focus:border-[var(--primary)] focus:outline-none disabled:bg-[#F5EDE6]"
                        />
                        <button
                          type="submit"
                          disabled={couponSubmitting}
                          className="rounded-r-sm px-5 py-3 text-[11px] font-bold uppercase tracking-[0.15em] text-white !bg-[var(--primary)] border !border-[var(--primary)] hover:!bg-transparent hover:!text-[var(--primary)] transition-all duration-500 disabled:opacity-60"
                        >
                          {couponSubmitting ? '...' : couponApplied ? 'Remove' : 'Apply'}
                        </button>
                      </form>
                      {couponMessage && <p className="mt-2 text-xs font-medium text-[var(--primary)]">{couponMessage}</p>}
                      {couponError && <p className="mt-2 text-xs font-medium text-red-600">{couponError}</p>}
                    </div>

                    {/* Summary rows */}
                    <div className="space-y-4 text-sm mb-6">
                      <div className="flex justify-between gap-4">
                        <span className="text-gray-500">Subtotal</span>
                        <span className="font-semibold text-[#1A1A1A]">{formatCurrency(summary.subtotal || 0, storeSettings, currencies)}</span>
                      </div>
                      {displayDiscount > 0 && (
                        <div className="flex justify-between gap-4">
                          <span className="text-gray-500">Discount</span>
                          <span className="font-semibold text-[var(--primary)]">-{formatCurrency(displayDiscount, storeSettings, currencies)}</span>
                        </div>
                      )}
                      <div className="flex justify-between gap-4">
                        <span className="text-gray-500">Shipping</span>
                        <span className="font-semibold text-[#1A1A1A]">
                          {(summary.shipping || 0) === 0 ? 'Free' : formatCurrency(summary.shipping || 0, storeSettings, currencies)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-gray-500">Tax</span>
                        <span className="font-semibold text-[#1A1A1A]">{formatCurrency(summary.tax || 0, storeSettings, currencies)}</span>
                      </div>
                      <div className="border-t border-[var(--primary)]/15 pt-5 flex justify-between items-center">
                        <span className="font-serif text-2xl text-[#1A1A1A]">Total</span>
                        <span className="font-serif text-2xl text-[var(--primary)]">{formatCurrency(displayTotal, storeSettings, currencies)}</span>
                      </div>
                    </div>

                    {/* Buttons */}
                    <div className="space-y-3">
                      <Link
                        href={generateStoreUrl('store.checkout', store)}
                        className="flex w-full items-center justify-center gap-2 rounded-sm bg-[var(--primary)] px-6 py-4 text-[11px] font-bold uppercase tracking-[0.15em] text-white hover:bg-transparent hover:text-[var(--primary)] border border-[var(--primary)] transition-all duration-500"
                      >
                        Proceed to Checkout
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href={generateStoreUrl('store.products', store)}
                        className="flex w-full items-center justify-center rounded-sm border border-[var(--primary)] px-6 py-4 text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white transition-all duration-500"
                      >
                        Continue Shopping
                      </Link>
                    </div>
                  </div>
                </aside>
              </div>
            ) : (
              /* ── Empty State ── */
              <div className="mx-auto max-w-2xl border border-[var(--primary)]/15 bg-[#F5EDE6] px-8 py-20 text-center rounded-sm">
                <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center border border-[var(--primary)] text-[var(--primary)] rounded-sm">
                  <ShoppingCart className="h-7 w-7" />
                </div>
                <h2 className="font-serif text-4xl text-[var(--primary)] mb-4">Your cart is empty</h2>
                <p className="mx-auto max-w-md text-sm font-light leading-7 text-gray-500 mb-8">
                  Discover our exquisite fragrance collection and add your favourites to cart.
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

function PerfumeCartPage({
  store = {},
  relatedProducts = [],
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: PerfumeCartProps) {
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
      <PerfumeCartBody store={store} relatedProducts={relatedProducts} storeContent={storeContent} />
    </StoreLayout>
  );
}

export default function PerfumeCart(props: PerfumeCartProps) {
  return (
    <>
      <Head title={`Shopping Cart - ${props.store?.name || 'Store'}`} />
      <CartProvider storeId={props.store?.id} isLoggedIn={!!props.isLoggedIn}>
        <WishlistProvider>
          <PerfumeCartPage {...props} />
        </WishlistProvider>
      </CartProvider>
    </>
  );
}
