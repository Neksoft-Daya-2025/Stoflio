import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import WatchesRelatedProducts from '@/components/store/watches/WatchesRelatedProducts';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { useCart } from '@/contexts/CartContext';
import { CartProvider } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';

interface WatchesCartProps {
  store: any;
  storeContent?: any;
  cartItems: any[];
  relatedProducts?: any[];
  cartSummary: {
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
  };
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

function WatchesCartContent({
  store = {},
  storeContent,
  relatedProducts = [],
  cartItems = [],
  cartSummary = { subtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0 },
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: WatchesCartProps) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const { items, updateQuantity, removeItem, summary, refreshCart } = useCart();
  const dynamicCartItems = items;
  const dynamicSummary = summary;

  const handleQuantityChange = async (id: number, newQuantity: number, stock: number) => {
    if (newQuantity < 1) newQuantity = 1;
    if (newQuantity > stock) newQuantity = stock;
    await updateQuantity(id, newQuantity);
  };

  const handleRemoveItem = async (id: number) => {
    await removeItem(id);
    await refreshCart();
  };

  const renderVariants = (variants: any) => {
    if (!variants) return null;
    let variantObj = variants;
    if (typeof variants === 'string') {
      try {
        variantObj = JSON.parse(variants);
      } catch (e) {
        return null;
      }
    }

    if (!variantObj || typeof variantObj !== 'object' || Array.isArray(variantObj)) return null;

    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {Object.entries(variantObj).map(([key, value]: [string, any]) => (
          <span key={key} className="inline-flex items-center rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-2.5 py-1 text-xs font-semibold text-[#0A192F]">
            {key}: {value}
          </span>
        ))}
      </div>
    );
  };

  const getActivePrice = (item: any) => {
    const price = Number(item.price || 0);
    const salePrice = Number(item.sale_price || 0);
    return salePrice > 0 && salePrice < price ? salePrice : price;
  };

  const getProductSku = (item: any) => item.sku || item.product?.sku || item.product_sku || `#${item.product_id || item.id}`;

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
      <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
        <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
          <nav className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
            <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
              Home
            </Link>
            <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
              <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
            </span>
            <span className="font-medium text-[#0A192F]">Cart</span>
          </nav>
        </div>
      </section>

      <section className="bg-[#0A192F] py-16 text-white lg:py-20">
        <div className="container mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
            <div>
              <h1 className="font-serif text-5xl leading-tight tracking-tight text-[#C39F6F] md:text-6xl">Cart</h1>
            </div>
            <div className="border-l border-[#C39F6F] pl-6">
              <span className="block font-serif text-4xl text-[#C39F6F]">{dynamicCartItems.length}</span>
              <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">
                Selected Timepieces
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden bg-white py-14 lg:py-20">
        <div className="container mx-auto max-w-[1480px] px-3 sm:px-8 lg:px-12">
          {dynamicCartItems.length > 0 ? (
            <div className="grid min-w-0 gap-8 2xl:grid-cols-[minmax(0,1fr)_360px] 2xl:items-start">
              <div className="min-w-0 overflow-hidden rounded-sm border border-[#CAD5E2] bg-white shadow-[0_18px_45px_rgba(10,25,47,0.05)]">
                <div className="hidden grid-cols-[minmax(320px,1fr)_120px_140px_120px_48px] gap-x-4 border-b border-[#CAD5E2] bg-[#F0F4F8] px-5 py-4 text-xs font-bold tracking-[0.18em] text-[#64748B] xl:grid">
                  <span>Timepiece</span>
                  <span className="text-center">Price</span>
                  <span className="text-center">Quantity</span>
                  <span className="text-center">Total</span>
                  <span />
                </div>

                {dynamicCartItems.map((item, index) => {
                  const activePrice = getActivePrice(item);
                  const stock = Number(item.stock || 999999);

                  return (
                    <div
                      key={item.id}
                      className={`group grid min-w-0 max-w-full gap-5 overflow-hidden px-4 py-5 transition-colors hover:bg-[#F0F4F8]/55 sm:px-5 sm:py-6 xl:grid-cols-[minmax(320px,1fr)_120px_140px_120px_48px] xl:items-center ${
                        index !== 0 ? 'border-t border-[#CAD5E2]' : ''
                      }`}
                    >
                      <div className="grid min-w-0 grid-cols-[80px_minmax(0,1fr)] gap-3 sm:grid-cols-[96px_minmax(0,1fr)] sm:gap-4">
                        <Link
                          href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })}
                          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-sm bg-[#F0F4F8] p-2 sm:h-24 sm:w-24 sm:p-3"
                        >
                          <img
                            src={getImageUrl(item.cover_image) || '/placeholder.jpg'}
                            alt={item.name}
                            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://placehold.co/160x160/f0f4f8/0a192f?text=${encodeURIComponent(item.name)}`;
                            }}
                          />
                        </Link>

                        <div className="min-w-0">
                          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-[#64748B] sm:text-sm">
                            <span>{item.category?.name || 'Timepiece'}</span>
                            <span className="h-px w-5 bg-[#C39F6F]" />
                            <span className="break-all">SKU {getProductSku(item)}</span>
                          </div>
                          <Link href={generateStoreUrl('store.product', store, { id: item.product_id || item.id })}>
                            <h2 className="mt-2 font-serif text-xl leading-tight text-[#0A192F] transition-colors group-hover:text-[#C39F6F] sm:text-2xl">
                              {item.name}
                            </h2>
                          </Link>
                          {renderVariants(item.variants)}
                          <span className="mt-3 inline-flex text-sm font-semibold text-[#64748B] xl:hidden">
                            {stock === 999999 ? 'Available' : `${stock} available`}
                          </span>
                        </div>
                      </div>

                      <div className="grid min-w-0 grid-cols-[96px_minmax(0,1fr)] items-end gap-4 border-t border-[#CAD5E2]/70 pt-4 xl:block xl:border-t-0 xl:pt-0 xl:text-center">
                        <span className="text-xs font-bold tracking-[0.18em] text-[#64748B] xl:hidden">Price</span>
                        <div className="min-w-0 text-right xl:flex xl:flex-col xl:items-center xl:text-center">
                          <span className="block break-words font-serif text-xl text-[#0A192F] sm:text-2xl">
                            {formatCurrency(activePrice, storeSettings as any, currencies as any)}
                          </span>
                          {item.sale_price && Number(item.sale_price) < Number(item.price) && (
                            <span className="mt-1 block break-words text-sm text-[#64748B] line-through">
                              {formatCurrency(item.price, storeSettings as any, currencies as any)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid min-w-0 grid-cols-[96px_minmax(0,1fr)] items-center gap-4 xl:flex xl:justify-center">
                        <span className="text-xs font-bold tracking-[0.18em] text-[#64748B] xl:hidden">Quantity</span>
                        <div className="inline-flex justify-self-end rounded-sm border border-[#CAD5E2] bg-white xl:justify-self-auto">
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1, stock)}
                            className="flex h-10 w-10 items-center justify-center text-[#0A192F] transition-colors hover:bg-[#0A192F] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="flex h-10 w-12 items-center justify-center border-x border-[#CAD5E2] text-sm font-bold text-[#0A192F]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1, stock)}
                            className="flex h-10 w-10 items-center justify-center text-[#0A192F] transition-colors hover:bg-[#0A192F] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                            disabled={item.quantity >= stock}
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid min-w-0 grid-cols-[96px_minmax(0,1fr)] items-end gap-4 xl:block xl:text-center">
                        <span className="text-xs font-bold tracking-[0.18em] text-[#64748B] xl:hidden">Total</span>
                        <span className="block min-w-0 break-words text-right font-serif text-xl text-[#C39F6F] sm:text-2xl xl:text-center">
                          {formatCurrency(activePrice * item.quantity, storeSettings as any, currencies as any)}
                        </span>
                      </div>

                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="flex h-11 w-full items-center justify-center rounded-sm border border-[#CAD5E2] bg-white text-[#64748B] transition-all duration-200 hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white xl:w-11 xl:justify-self-center"
                        title="Remove timepiece"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <aside className="rounded-sm bg-[#0A192F] p-6 text-white shadow-[0_24px_60px_rgba(10,25,47,0.20)] 2xl:sticky 2xl:top-8">
                <div className="border-b border-white/15 pb-6">
                  <h2 className="mt-2 font-serif text-3xl text-[#C39F6F]">Order Summary</h2>
                </div>

                <div className="border-b border-white/15 py-6">
                  <label className="text-xs font-bold tracking-[0.18em] text-[#B8C2CF]">Promo Code</label>
                  <div className="mt-3 flex flex-col overflow-hidden rounded-sm border border-white/20 bg-white/5 sm:flex-row">
                    <input
                      type="text"
                      placeholder="Enter code"
                      className="min-w-0 flex-1 border-0 bg-transparent px-4 py-3 text-sm text-white placeholder:text-[#B8C2CF] focus:ring-0"
                    />
                    <button className="border-t border-white/20 bg-[#C39F6F] px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#0A192F] transition-colors duration-300 hover:bg-white sm:border-l sm:border-t-0">
                      Apply
                    </button>
                  </div>
                </div>

                <div className="space-y-4 py-6">
                  <div className="flex justify-between gap-4 text-sm text-[#B8C2CF]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-white">{formatCurrency(dynamicSummary.subtotal, storeSettings as any, currencies as any)}</span>
                  </div>

                  {dynamicSummary.discount > 0 && (
                    <div className="flex justify-between gap-4 text-sm text-[#C39F6F]">
                      <span>Discount</span>
                      <span className="font-semibold">-{formatCurrency(dynamicSummary.discount, storeSettings as any, currencies as any)}</span>
                    </div>
                  )}

                  <div className="flex justify-between gap-4 text-sm text-[#B8C2CF]">
                    <span>Shipping</span>
                    <span className="font-semibold text-white">
                      {dynamicSummary.shipping === 0 ? 'Free' : formatCurrency(dynamicSummary.shipping, storeSettings as any, currencies as any)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4 text-sm text-[#B8C2CF]">
                    <span>Tax</span>
                    <span className="font-semibold text-white">{formatCurrency(dynamicSummary.tax, storeSettings as any, currencies as any)}</span>
                  </div>

                  <div className="flex justify-between gap-4 border-t border-white/15 pt-5 font-serif text-2xl">
                    <span>Total</span>
                    <span className="text-[#C39F6F]">{formatCurrency(dynamicSummary.total, storeSettings as any, currencies as any)}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Link
                    href={generateStoreUrl('store.checkout', store)}
                    className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#C39F6F] px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-[#0A192F] transition-colors duration-300 hover:bg-white"
                  >
                    Secure Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <Link
                    href={generateStoreUrl('store.products', store)}
                    className="flex w-full items-center justify-center rounded-sm border border-white/25 px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:border-[#C39F6F] hover:text-[#C39F6F]"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </aside>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl rounded-sm border border-[#CAD5E2] bg-white p-8 text-center shadow-[0_18px_45px_rgba(10,25,47,0.06)] sm:p-12">
              <div className="mb-6 flex items-center justify-center gap-4">
                <div className="h-[2px] w-8 bg-[#C39F6F]"></div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C39F6F]">Cart Status</span>
                <div className="h-[2px] w-8 bg-[#C39F6F]"></div>
              </div>

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F] shadow-[0_18px_40px_rgba(10,25,47,0.18)]">
                <ShoppingBag className="h-9 w-9" />
              </div>

              <h2 className="mt-8 font-serif text-3xl text-[#0A192F] sm:text-4xl">Your cart is empty</h2>
              <p className="mx-auto mt-4 max-w-xl text-sm font-light leading-8 text-[#64748B]">
                Discover precision-built watches and add your favorite timepieces to begin a refined checkout experience.
              </p>

              <Link
                href={generateStoreUrl('store.products', store)}
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-sm bg-[#0A192F] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#C39F6F]"
              >
                Explore Timepieces
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <WatchesRelatedProducts
          products={relatedProducts as any}
          title="Complete Your Collection"
          subtitle="More precision timepieces selected to pair with your cart choices"
          storeSettings={storeSettings}
          currencies={currencies}
        />
      )}
    </StoreLayout>
  );
}

export default function WatchesCart(props: WatchesCartProps) {
  return (
    <>
      <Head title={`Shopping Cart - ${props.store.name}`} />
      <CartProvider storeId={props.store.id} isLoggedIn={!!props.isLoggedIn}>
        <WatchesCartContent {...props} />
      </CartProvider>
    </>
  );
}
