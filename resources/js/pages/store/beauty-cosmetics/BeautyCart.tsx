import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Minus, Plus, Trash2, ShoppingBag, CreditCard } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { BeautyProductCard } from '@/components/store/beauty-cosmetics';

interface BeautyCartProps {
  store: any;
  storeContent?: any;
  cartItems: any[];
  cartSummary: {
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
  };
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

function BeautyCartContent({
  store = {},
  storeContent,
  cartItems = [],
  cartSummary = { subtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0 },
  relatedProducts = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BeautyCartProps) {
  const { props } = usePage() as any;
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];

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
            <span className="font-semibold text-gray-900">Cart</span>
          </div>
        </div>
      </div>

      <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
        <div className="container mx-auto px-4 lg:px-8">
          <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">Beauty Bag</h1>
        </div>
      </section>

      <BeautyCartBody
        store={store}
        storeSettings={storeSettings}
        currencies={currencies}
        relatedProducts={relatedProducts}
      />
      </div>
    </StoreLayout>
  );
}

function BeautyCartBody({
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
  const { items, updateQuantity, removeItem, summary, refreshCart, loading } = useCart();
  const [couponCode, setCouponCode] = React.useState('');
  const [couponApplied, setCouponApplied] = React.useState(false);
  const [couponMessage, setCouponMessage] = React.useState('');
  const [dynamicSummary, setDynamicSummary] = React.useState(summary);

  React.useEffect(() => {
    refreshCart();
  }, []);

  React.useEffect(() => {
    setDynamicSummary(summary);
    if (couponApplied) {
      setCouponApplied(false);
      setCouponCode('');
      setCouponMessage('');
    }
  }, [summary]);

  const handleQuantityChange = async (id: number, newQuantity: number, stock: number) => {
    const safeQuantity = Math.max(1, Math.min(newQuantity, stock || newQuantity));
    await updateQuantity(id, safeQuantity);
  };

  const handleRemoveItem = async (id: number) => {
    await removeItem(id);
  };

  const getUnitPrice = (item: any) => {
    const price = parseFloat(String(item.price || 0));
    const salePrice = item.sale_price ? parseFloat(String(item.sale_price)) : null;
    return salePrice && salePrice < price ? salePrice : price;
  };

  const handleApplyCoupon = async (event: React.FormEvent) => {
    event.preventDefault();

    if (couponApplied) {
      setCouponApplied(false);
      setCouponCode('');
      setCouponMessage('');
      setDynamicSummary(summary);
      return;
    }

    const trimmedCode = couponCode.trim();
    if (!trimmedCode) {
      setCouponMessage('Please enter a coupon code.');
      return;
    }

    try {
      const response = await fetch(route('api.coupon.validate'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          store_id: store.id,
          coupon_code: trimmedCode,
        }),
      });

      const data = await response.json();

      if (data.valid) {
        setCouponApplied(true);
        setCouponMessage(data.message || 'Coupon applied successfully.');
        setDynamicSummary({
          ...summary,
          discount: data.discount || 0,
          total: data.new_total ?? summary.subtotal - (data.discount || 0) + summary.shipping + summary.tax,
        });
      } else {
        setCouponMessage(data.message || 'Coupon could not be applied.');
      }
    } catch (error) {
      setCouponMessage('Error validating coupon. Please try again.');
    }
  };

  const displaySummary = couponApplied ? dynamicSummary : summary;

  return (
    <>
    <section className="bg-white py-14 lg:py-20">
      <div className="container mx-auto px-4 lg:px-8">
        {items.length > 0 ? (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
            <div>
              <div className="mb-10">
                <div className="max-w-2xl">
                  <h2 className="font-serif text-3xl leading-tight text-gray-900 md:text-4xl">Your Beauty Selections</h2>
                </div>
              </div>

              <div className="space-y-5">
                {items.map((item) => {
                  const unitPrice = getUnitPrice(item);
                  const hasSale = !!(item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price)));

                  return (
                    <article
                      key={item.id}
                      className={`rounded-2xl border border-[var(--primary-light)] bg-white p-4 transition-all duration-300 hover:border-[var(--primary-light)] hover:shadow-lg ${loading ? 'opacity-60' : ''}`}
                    >
                      <div className="grid gap-5 md:grid-cols-[132px_1fr]">
                        <Link href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })} className="flex h-36 w-full items-center justify-center rounded-xl bg-stone-50 p-4 md:h-full">
                          <img
                            src={getImageUrl(item.cover_image)}
                            alt={item.name}
                            className="max-h-full max-w-full object-contain"
                            onError={(event) => {
                              (event.target as HTMLImageElement).src = `https://placehold.co/420x420/fdf2f8/be185d?text=${encodeURIComponent(item.name)}`;
                            }}
                          />
                        </Link>

                        <div className="flex flex-col">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="mb-2 flex flex-wrap items-center gap-2">
                                {item.category?.name && (
                                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--primary-light)]0">{item.category.name}</span>
                                )}
                                {item.variants && Object.entries(item.variants).length > 0 && (
                                  Object.entries(item.variants).map(([key, value]) => (
                                    <span key={key} className="rounded-md border border-[var(--primary-light)] bg-[#FFFAFA] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-gray-500">
                                      {key}: {String(value)}
                                    </span>
                                  ))
                                )}
                              </div>
                              <h3 className="font-serif text-2xl leading-tight text-gray-900">{item.name}</h3>
                            </div>
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              disabled={loading}
                              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--primary-light)] bg-white text-[var(--primary)] transition-colors duration-300 hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-5 grid gap-4 border-t border-[var(--primary-light)] pt-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                            <div>
                              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">Unit Price</span>
                              <div className="mt-1 flex flex-wrap items-baseline gap-2">
                                {hasSale ? (
                                  <>
                                    <span className="text-lg font-bold text-[var(--primary)]">{formatCurrency(item.sale_price, storeSettings, currencies)}</span>
                                    <span className="text-sm font-medium text-gray-400 line-through">{formatCurrency(item.price, storeSettings, currencies)}</span>
                                  </>
                                ) : (
                                  <span className="text-lg font-bold text-gray-900">{formatCurrency(item.price, storeSettings, currencies)}</span>
                                )}
                              </div>
                            </div>

                            <div>
                              <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">Qty</span>
                              <div className="inline-flex items-center rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA]">
                                <button
                                  onClick={() => handleQuantityChange(item.id, item.quantity - 1, item.stock)}
                                  className="flex h-10 w-10 items-center justify-center text-[var(--primary)] transition-colors hover:bg-white"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                <span className="min-w-10 text-center text-sm font-bold text-gray-900">{item.quantity}</span>
                                <button
                                  onClick={() => handleQuantityChange(item.id, item.quantity + 1, item.stock)}
                                  className="flex h-10 w-10 items-center justify-center text-[var(--primary)] transition-colors hover:bg-white"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <div className="sm:text-right">
                              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">Item Total</span>
                              <span className="mt-1 block text-xl font-bold text-gray-900">{formatCurrency(unitPrice * item.quantity, storeSettings, currencies)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <aside>
              <div className="mb-6 flex justify-end">
                <div className="flex w-fit items-center gap-3 border-b border-[var(--primary-light)] pb-2">
                  <span className="font-serif text-4xl leading-none text-[var(--primary)]">{items.length}</span>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
                    {items.length === 1 ? 'Cart Item' : 'Cart Items'}
                  </span>
                </div>
              </div>
              <div className="sticky top-8 rounded-2xl border border-[var(--primary-light)] bg-[#FFFAFA] p-6 shadow-lg">
                <h2 className="font-serif text-3xl text-gray-900">Order Summary</h2>

                <div className="mt-6 space-y-4">
                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(displaySummary.subtotal, storeSettings, currencies)}</span>
                  </div>

                  {displaySummary.discount > 0 && (
                    <div className="flex justify-between gap-4 text-sm">
                      <span className="text-gray-500">Discount</span>
                      <span className="font-semibold text-[var(--primary)]">-{formatCurrency(displaySummary.discount, storeSettings, currencies)}</span>
                    </div>
                  )}

                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-gray-500">Shipping</span>
                    <span className="font-semibold text-gray-900">{displaySummary.shipping === 0 ? 'Free' : formatCurrency(displaySummary.shipping, storeSettings, currencies)}</span>
                  </div>

                  <div className="flex justify-between gap-4 text-sm">
                    <span className="text-gray-500">Tax</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(displaySummary.tax, storeSettings, currencies)}</span>
                  </div>

                  <div className="border-t border-[var(--primary-light)] pt-5">
                    <form onSubmit={handleApplyCoupon}>
                      <label htmlFor="beauty-cart-coupon" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                        Coupon Code
                      </label>
                      <div className="flex">
                        <input
                          id="beauty-cart-coupon"
                          type="text"
                          value={couponCode}
                          onChange={(event) => setCouponCode(event.target.value)}
                          disabled={couponApplied}
                          placeholder="Enter code"
                          className="min-w-0 flex-1 rounded-l-lg border border-r-0 border-[var(--primary-light)] bg-white px-4 py-3 text-sm font-medium text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[var(--primary)] disabled:bg-[var(--primary-light)]"
                        />
                        <button
                          type="submit"
                          className={`rounded-r-lg px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors duration-300 ${
                            couponApplied ? '!bg-gray-700 hover:!bg-gray-800' : '!bg-[var(--primary)] hover:!bg-[var(--primary)]'
                          }`}
                        >
                          {couponApplied ? 'Remove' : 'Apply'}
                        </button>
                      </div>
                    </form>
                    {couponMessage && (
                      <p className={`mt-2 text-xs font-medium ${couponApplied ? 'text-[var(--primary)]' : 'text-gray-500'}`}>
                        {couponMessage}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[var(--primary-light)] pt-5">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-serif text-2xl text-gray-900">Total</span>
                      <span className="text-2xl font-bold text-[var(--primary)]">{formatCurrency(displaySummary.total, storeSettings, currencies)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-7 space-y-3">
                  <Link
                    href={generateStoreUrl('store.checkout', store)}
                    className="flex w-full items-center justify-center gap-2 rounded-lg !bg-[var(--primary)] px-5 py-4 text-sm font-bold uppercase tracking-[0.16em] !text-white transition-colors duration-300 hover:!bg-[var(--primary)]"
                  >
                    <CreditCard className="h-4 w-4" />
                    Checkout
                  </Link>
                  <Link
                    href={generateStoreUrl('store.products', store)}
                    className="flex w-full items-center justify-center rounded-lg border border-[var(--primary-light)] bg-white px-5 py-4 text-sm font-bold uppercase tracking-[0.16em] text-[var(--primary)] transition-colors duration-300 hover:border-[var(--primary)] hover:bg-[var(--primary-light)]"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--primary-light)] bg-[#FFFAFA] px-6 py-20 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-[var(--primary)]">
              <ShoppingBag className="h-10 w-10" />
            </div>
            <h2 className="mb-4 font-serif text-3xl text-gray-900">Your beauty bag is empty</h2>
            <p className="mx-auto mb-8 max-w-md text-sm leading-6 text-gray-500">
              Discover beauty products and start building your perfect routine.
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
            <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">More beauty essentials selected to pair with your cart picks.</p>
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
                  image: product.image,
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
        </div>
      </section>
    )}
    </>
  );
}

export default function BeautyCart(props: BeautyCartProps) {
  return (
    <>
      <Head title={`Shopping Cart - ${props.store.name}`} />
      <BeautyCartContent {...props} />
    </>
  );
}
