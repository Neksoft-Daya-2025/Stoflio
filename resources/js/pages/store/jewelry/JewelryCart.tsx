import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { JewelryProductCard } from '@/components/store/jewelry';
import { Minus, Plus, Trash2, ShoppingBag, Gem, ArrowRight } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useCart, CartProvider } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';

interface JewelryCartProps {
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
  cartCount?: number;
  wishlistCount?: number;
  relatedProducts?: any[];
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

function JewelryCartContent({
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  relatedProducts = [],
  isLoggedIn = false,
  customPages = [],
}: JewelryCartProps) {
  const { props } = usePage() as any;
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const { items, updateQuantity, removeItem, summary, refreshCart, loading } = useCart();
  const dynamicCartItems = items;
  const dynamicSummary = summary;

  React.useEffect(() => {
    refreshCart();
  }, []);

  React.useEffect(() => {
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
  }, [store.id]);

  const handleQuantityChange = async (id: number, newQuantity: number, stock?: number) => {
    const safeQuantity = Math.max(1, stock !== undefined ? Math.min(newQuantity, stock) : newQuantity);
    await updateQuantity(id, safeQuantity);
  };

  const handleRemoveItem = async (id: number) => {
    await removeItem(id);
    await refreshCart();
  };

  const getItemPrice = (item: any) => {
    const price = parseFloat(item.price as any) || 0;
    const salePrice = parseFloat(item.sale_price as any) || 0;
    return salePrice > 0 && salePrice < price ? salePrice : price;
  };

  const hasDiscount = (item: any) => {
    const price = parseFloat(item.price as any) || 0;
    const salePrice = parseFloat(item.sale_price as any) || 0;
    return salePrice > 0 && salePrice < price;
  };

  const getDiscountPercentage = (item: any) => {
    const price = parseFloat(item.price as any) || 0;
    const salePrice = parseFloat(item.sale_price as any) || 0;
    return price > 0 && salePrice > 0 ? Math.round(((price - salePrice) / price) * 100) : 0;
  };

  const renderVariants = (variants: any) => {
    if (!variants) return null;

    let parsedVariants = variants;
    if (typeof variants === 'string') {
      try {
        parsedVariants = JSON.parse(variants);
      } catch {
        return null;
      }
    }

    if (!parsedVariants || typeof parsedVariants !== 'object' || Object.keys(parsedVariants).length === 0) {
      return null;
    }

    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {Object.entries(parsedVariants).map(([key, value]) => (
          <span key={key} className="border border-[#0D3830]/15 bg-[#EAE0CB] px-3 py-1 text-xs font-medium text-[#0D3830]">
            {key}: {String(value)}
          </span>
        ))}
      </div>
    );
  };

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
      <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
        <div className="container mx-auto px-4 lg:px-12">
          <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
            <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">
              Home
            </Link>
            <span className="h-px w-5 bg-[#0D3830]/25" />
            <span className="font-semibold text-[#0D3830]">Cart</span>
          </div>
        </div>
      </div>

      <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
        <div className="container mx-auto px-4 lg:px-12">
          <div className="grid gap-7 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
            <div className="hidden lg:block" />
            <div className="text-center">
              <h1 className="font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">Shopping Cart</h1>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="border-l border-[#EAE0CB]/25 pl-5 text-left">
                <span className="block font-serif text-3xl text-[#EAE0CB]">{dynamicCartItems.length}</span>
                <span className="mt-1 block text-sm font-semibold text-[#EAE0CB]/65">Cart Items</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-12">
          {dynamicCartItems.length > 0 ? (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[minmax(0,1fr)_360px]">
              <div className="min-w-0">
                <div className="space-y-5">
                  {dynamicCartItems.map((item) => {
                    const productId = item.product_id || item.id;
                    const variants = item.selected_variants || item.variants;
                    const itemTotal = getItemPrice(item) * item.quantity;

                    return (
                      <article key={item.id} className="group border border-[#0D3830]/15 bg-white">
                        <div className="grid gap-0 md:grid-cols-[150px_minmax(0,1fr)] xl:grid-cols-[180px_minmax(0,1fr)]">
                          <div className="relative border-b border-[#0D3830]/10 bg-stone-50 md:border-b-0 md:border-r">
                            <Link href={generateStoreUrl('store.product', store, { id: productId })} className="flex min-h-[170px] items-center justify-center p-4 xl:min-h-[205px] xl:p-5">
                              <img
                                src={getImageUrl(item.cover_image || item.image) || `https://placehold.co/360x360/f8f8f5/0D3830?text=${encodeURIComponent(item.name)}`}
                                alt={item.name}
                                className="max-h-[135px] w-full object-contain transition-transform duration-[1.2s] ease-out group-hover:scale-105 xl:max-h-[165px]"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/360x360/f8f8f5/0D3830?text=${encodeURIComponent(item.name)}`;
                                }}
                              />
                            </Link>

                            {hasDiscount(item) && (
                              <span className="absolute left-4 top-4 bg-[#0D3830] px-3 py-1 text-xs font-medium text-[#EAE0CB]">
                                -{getDiscountPercentage(item)}%
                              </span>
                            )}
                          </div>

                          <div className="flex min-w-0 flex-col justify-center px-5 py-5 xl:px-6">
                            <div className="flex flex-col gap-5 2xl:flex-row 2xl:items-center 2xl:justify-between">
                              <div className="min-w-0">
                                <div className="mb-3 flex flex-wrap items-center gap-2">
                                  <span className="text-[11px] tracking-[0.16em] text-[#0D3830]/60">
                                    {item.category?.name || 'Jewelry'}
                                  </span>
                                </div>

                                <h3 className="font-serif text-2xl leading-tight text-[#0D3830]">
                                  <Link href={generateStoreUrl('store.product', store, { id: productId })} className="transition-opacity hover:opacity-70">
                                    {item.name}
                                  </Link>
                                </h3>

                                {renderVariants(variants)}

                                <div className="mt-4 flex flex-wrap items-center gap-4">
                                  <div className="flex items-baseline gap-2">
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

                                  <div className="text-sm text-[#0D3830]/60">
                                    Item total: <span className="font-semibold text-[#0D3830]">{formatCurrency(itemTotal, storeSettings as any, currencies as any)}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex shrink-0 flex-wrap items-center gap-3 2xl:justify-end">
                                <div className="flex h-11 border border-[#0D3830]/15">
                                  <button
                                    onClick={() => handleQuantityChange(item.id, item.quantity - 1, item.stock)}
                                    className="flex w-11 items-center justify-center text-[#0D3830] transition-colors hover:bg-[#0D3830] hover:text-[#EAE0CB] disabled:cursor-not-allowed disabled:opacity-40"
                                    disabled={loading || item.quantity <= 1}
                                  >
                                    <Minus className="h-4 w-4" />
                                  </button>
                                  <span className="flex min-w-12 items-center justify-center border-x border-[#0D3830]/15 px-4 text-sm font-semibold text-[#0D3830]">
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() => handleQuantityChange(item.id, item.quantity + 1, item.stock)}
                                    className="flex w-11 items-center justify-center text-[#0D3830] transition-colors hover:bg-[#0D3830] hover:text-[#EAE0CB] disabled:cursor-not-allowed disabled:opacity-40"
                                    disabled={loading || (item.stock !== undefined && item.quantity >= item.stock)}
                                  >
                                    <Plus className="h-4 w-4" />
                                  </button>
                                </div>

                                <button
                                  onClick={() => handleRemoveItem(item.id)}
                                  disabled={loading}
                                  className="flex h-11 w-11 items-center justify-center border border-[#0D3830]/15 text-[#0D3830] transition-colors hover:bg-[#0D3830] hover:text-[#EAE0CB] disabled:cursor-not-allowed disabled:opacity-50"
                                  title="Remove item"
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
              </div>

              <aside className="min-w-0">
                <div className="border border-[#0D3830]/15 bg-white lg:sticky lg:top-6">
                  <div className="border-b border-[#0D3830]/10 p-6">
                    <h2 className="font-serif text-3xl text-[#0D3830]">Order Summary</h2>
                    <p className="mt-2 text-sm text-slate-600">
                      {dynamicCartItems.length} item{dynamicCartItems.length !== 1 ? 's' : ''} in your jewelry order.
                    </p>
                  </div>

                  <div className="space-y-4 p-6">
                    <div>
                      <label className="mb-3 block text-sm font-semibold text-[#0D3830]/60">
                        Coupon Code
                      </label>
                      <div className="flex flex-col border border-[#0D3830]/15 sm:flex-row lg:flex-col xl:flex-row">
                        <input
                          type="text"
                          placeholder="Enter code"
                          className="min-w-0 flex-1 border-0 bg-white px-4 py-3 text-sm text-[#0D3830] placeholder:text-slate-400 focus:ring-0"
                        />
                        <button
                          type="button"
                          className="border-t border-[#0D3830]/15 bg-[#0D3830] px-5 py-3 text-sm font-semibold text-[#EAE0CB] transition-colors hover:bg-[#EAE0CB] hover:text-[#0D3830] sm:border-l sm:border-t-0 lg:border-l-0 lg:border-t xl:border-l xl:border-t-0"
                        >
                          Apply
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-[#0D3830]/10 pt-5" />

                    <div className="flex justify-between text-sm text-slate-600">
                      <span>Subtotal</span>
                      <span className="font-semibold text-[#0D3830]">{formatCurrency(dynamicSummary.subtotal, storeSettings as any, currencies as any)}</span>
                    </div>

                    {dynamicSummary.discount > 0 && (
                      <div className="flex justify-between text-sm text-slate-600">
                        <span>Discount</span>
                        <span className="font-semibold text-[#0D3830]">-{formatCurrency(dynamicSummary.discount, storeSettings as any, currencies as any)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-sm text-slate-600">
                      <span>Shipping</span>
                      <span className="font-semibold text-[#0D3830]">
                        {dynamicSummary.shipping === 0 ? 'Free' : formatCurrency(dynamicSummary.shipping, storeSettings as any, currencies as any)}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm text-slate-600">
                      <span>Tax</span>
                      <span className="font-semibold text-[#0D3830]">{formatCurrency(dynamicSummary.tax, storeSettings as any, currencies as any)}</span>
                    </div>

                    <div className="flex justify-between border-t border-[#0D3830]/10 pt-5">
                      <span className="text-sm font-semibold tracking-[0.14em] text-[#0D3830]/60">Total</span>
                      <span className="font-serif text-3xl text-[#0D3830]">{formatCurrency(dynamicSummary.total, storeSettings as any, currencies as any)}</span>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[#0D3830]/10 p-6">
                    <Link
                      href={generateStoreUrl('store.checkout', store)}
                      className="flex w-full items-center justify-center bg-[#0D3830] px-6 py-4 text-sm font-semibold text-[#EAE0CB] transition-colors hover:bg-[#EAE0CB] hover:text-[#0D3830]"
                    >
                      <ArrowRight className="mr-2 h-5 w-5" />
                      Secure Checkout
                    </Link>

                    <Link
                      href={generateStoreUrl('store.products', store)}
                      className="flex w-full items-center justify-center border border-[#0D3830] px-6 py-4 text-sm font-semibold text-[#0D3830] transition-colors hover:bg-[#0D3830] hover:text-[#EAE0CB]"
                    >
                      <Gem className="mr-2 h-5 w-5" />
                      Continue Shopping
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl border border-[#0D3830]/15 bg-white px-8 py-14 text-center shadow-[0_22px_55px_rgba(13,56,48,0.08)]">
              <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center bg-[#EAE0CB] text-[#0D3830]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h2 className="font-serif text-3xl text-[#0D3830]">Your cart is empty</h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-slate-600">
                Add fine jewelry pieces to your cart before moving to checkout.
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
                Discover more refined pieces selected for your jewelry collection.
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
                    category: product.category,
                    average_rating: product.average_rating,
                    total_reviews: product.total_reviews,
                  }}
                  storeSettings={storeSettings}
                  currencies={currencies}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </StoreLayout>
  );
}

const JewelryCart = (props: JewelryCartProps) => {
  return (
    <>
      <Head title={`Shopping Cart - ${props.store.name}`} />
      <CartProvider storeId={props.store.id} isLoggedIn={!!props.isLoggedIn}>
        <JewelryCartContent {...props} />
      </CartProvider>
    </>
  );
};

export default JewelryCart;
