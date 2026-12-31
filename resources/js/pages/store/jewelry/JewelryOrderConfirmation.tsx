import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { CheckCircle, Clock, MessageCircle, Package, Shield, Star, Truck } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  cover_image: string;
  variants?: any;
}

interface Order {
  id: number;
  order_number: string;
  status: string;
  total: number;
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  payment_method?: string;
  items: OrderItem[];
  shipping_address: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  created_at: string;
}

interface JewelryOrderConfirmationProps {
  order: Order;
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  whatsappRedirectUrl?: string;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

function JewelryOrderConfirmation({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  whatsappRedirectUrl,
  customPages = [],
}: JewelryOrderConfirmationProps) {
  const { props } = usePage() as any;
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];
  const [showWhatsAppPrompt, setShowWhatsAppPrompt] = useState(false);

  const orderDate = new Date(order.created_at || Date.now()).toLocaleDateString();
  const orderNumber = order.order_number || String(order.id || 'N/A');

  const renderVariants = (variants: any) => {
    if (!variants) return null;

    let parsedVariants = variants;
    if (typeof variants === 'string') {
      try {
        parsedVariants = JSON.parse(variants);
      } catch (e) {
        return null;
      }
    }

    if (!parsedVariants || typeof parsedVariants !== 'object' || Object.keys(parsedVariants).length === 0) {
      return null;
    }

    return (
      <div className="mt-2 flex flex-wrap gap-2">
        {Object.entries(parsedVariants).map(([key, value]) => (
          <span key={key} className="border border-[#0D3830]/15 bg-[#EAE0CB]/55 px-2.5 py-1 text-xs italic text-[#0D3830]/70">
            {key}: {String(value)}
          </span>
        ))}
      </div>
    );
  };

  useEffect(() => {
    if (whatsappRedirectUrl && (order?.payment_method === 'WhatsApp' || order?.payment_method === 'whatsapp')) {
      window.open(whatsappRedirectUrl, '_blank');
      setShowWhatsAppPrompt(true);
    }
  }, [whatsappRedirectUrl, order?.payment_method]);

  const handleWhatsAppClick = () => {
    if (whatsappRedirectUrl) {
      window.open(whatsappRedirectUrl, '_blank');
    }
  };

  return (
    <>
      <Head title={`Order Confirmation - ${store.name}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        storeId={store.id}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        userName={userName}
        customPages={customPages}
        storeContent={storeContent}
        theme={store.theme}
      >
        <div className="bg-white">
          <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
                <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">Home</Link>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                <span className="font-semibold text-[#0D3830]">Order Confirmation</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="mx-auto max-w-4xl text-center">
                <h1 className="font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">Order Confirmed</h1>
              </div>
            </div>
          </section>

          {showWhatsAppPrompt && whatsappRedirectUrl && (
            <section className="border-b border-[#0D3830]/10 bg-white py-8">
              <div className="container mx-auto px-4 lg:px-12">
                <div className="mx-auto flex max-w-5xl flex-col gap-5 border border-[#0D3830]/15 bg-[#EAE0CB]/45 p-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#0D3830]/20 bg-white">
                      <MessageCircle className="h-5 w-5 text-[#0D3830]" />
                    </div>
                    <div>
                      <h2 className="font-serif text-2xl text-[#0D3830]">Opening WhatsApp</h2>
                      <p className="mt-1 text-sm leading-6 text-[#0D3830]/65">Your order confirmation opens in WhatsApp automatically.</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={handleWhatsAppClick}
                      className="border border-[#0D3830] bg-[#0D3830] px-5 py-3 text-sm font-semibold text-[#EAE0CB] transition-colors hover:bg-[#082A25]"
                    >
                      Open Now
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowWhatsAppPrompt(false)}
                      className="border border-[#0D3830]/25 px-5 py-3 text-sm font-semibold text-[#0D3830] transition-colors hover:bg-white"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          <main className="py-14 lg:py-20">
            <div className="container mx-auto px-4 lg:px-12">
              <section className="mx-auto max-w-5xl border border-[#0D3830]/15 bg-white">
                <div className="grid border-b border-[#0D3830]/10 lg:grid-cols-[1fr_342px]">
                  <div className="p-6 lg:p-8">
                    <h2 className="font-serif text-3xl leading-tight text-[#0D3830] md:text-4xl">Thank you, your order is confirmed.</h2>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-[#0D3830]/65">
                      We have received your jewelry order and saved the confirmation details.
                    </p>
                  </div>
                  <div className="border-t border-[#0D3830]/10 bg-[#EAE0CB]/45 p-6 lg:border-l lg:border-t-0 lg:p-8">
                    <span className="block text-sm font-semibold text-[#0D3830]/55">Order Number</span>
                    <span className="mt-2 block whitespace-nowrap font-serif text-xl leading-tight text-[#0D3830]">{orderNumber}</span>
                    <span className="mt-5 block text-sm text-[#0D3830]/55">Date</span>
                    <span className="mt-1 block font-semibold text-[#0D3830]">{orderDate}</span>
                  </div>
                </div>

                <div className="grid border-b border-[#0D3830]/10 md:grid-cols-3">
                  {[
                    { label: 'Status', value: order.status || 'Pending' },
                    { label: 'Payment', value: order.payment_method || '-' },
                    { label: 'Items', value: `${order.items?.length || 0}` },
                  ].map((meta) => (
                    <div key={meta.label} className="border-b border-[#0D3830]/10 p-5 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0">
                      <span className="block text-sm text-[#0D3830]/50">{meta.label}</span>
                      <span className="mt-1 block font-semibold text-[#0D3830]">{meta.value}</span>
                    </div>
                  ))}
                </div>

                <div className="p-6 lg:p-8">
                  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h3 className="font-serif text-2xl text-[#0D3830]">Order Items</h3>
                    </div>
                  </div>

                  <div className="divide-y divide-[#0D3830]/10 border border-[#0D3830]/12">
                    {(order.items || []).map((item) => {
                      const itemImage = (item as any).image || item.cover_image;
                      const itemTotal = parseFloat(String(item.price || 0)) * item.quantity;

                      return (
                        <div key={item.id} className="grid gap-4 p-4 sm:grid-cols-[72px_1fr_auto] sm:items-center">
                          <div className="h-[72px] w-[72px] bg-[#F8F5EF] p-2">
                            <img
                              className="h-full w-full object-contain"
                              src={itemImage ? getImageUrl(itemImage) : `https://placehold.co/600x600/EAE0CB/0D3830?text=${encodeURIComponent(item.name)}`}
                              alt={item.name}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://placehold.co/600x600/EAE0CB/0D3830?text=${encodeURIComponent(item.name)}`;
                              }}
                            />
                          </div>
                          <div>
                            <h4 className="font-semibold text-[#0D3830]">{item.name}</h4>
                            {renderVariants(item.variants)}
                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#0D3830]/60">
                              <span>Qty: {item.quantity}</span>
                              <span>Price: {formatCurrency(item.price || 0, storeSettings as any, currencies as any)}</span>
                            </div>
                          </div>
                          <div className="text-left sm:text-right">
                            <span className="block text-xs text-[#0D3830]/45">Total</span>
                            <span className="mt-1 block text-lg font-semibold text-[#0D3830]">
                              {formatCurrency(itemTotal, storeSettings as any, currencies as any)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
                    <div className="border border-[#0D3830]/12 p-5">
                      <h3 className="font-serif text-2xl text-[#0D3830]">Shipping Address</h3>
                      <div className="mt-4 text-sm leading-7 text-[#0D3830]/70">
                        <p className="font-semibold text-[#0D3830]">{order.shipping_address?.name || 'N/A'}</p>
                        <p className="mt-2">
                          {order.shipping_address?.street || 'N/A'}<br />
                          {order.shipping_address?.city || 'N/A'}, {order.shipping_address?.state || 'N/A'} {order.shipping_address?.zip || 'N/A'}<br />
                          {order.shipping_address?.country || 'N/A'}
                        </p>
                      </div>
                    </div>

                    <div className="border border-[#0D3830]/12 bg-[#F8F5EF] p-5">
                      <h3 className="font-serif text-2xl text-[#0D3830]">Summary</h3>
                      <div className="mt-5 space-y-3 text-sm">
                        <div className="flex justify-between gap-4 text-[#0D3830]/70">
                          <span>Subtotal</span>
                          <span className="font-semibold text-[#0D3830]">{formatCurrency(order.subtotal || 0, storeSettings as any, currencies as any)}</span>
                        </div>
                        {(parseFloat(String(order.discount || 0))) > 0 && (
                          <div className="flex justify-between gap-4 text-[#0D3830]/70">
                            <span>Discount</span>
                            <span className="font-semibold text-[#0D3830]">-{formatCurrency(order.discount || 0, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                        <div className="flex justify-between gap-4 text-[#0D3830]/70">
                          <span>Shipping</span>
                          <span className="font-semibold text-[#0D3830]">{formatCurrency(order.shipping || 0, storeSettings as any, currencies as any)}</span>
                        </div>
                        <div className="flex justify-between gap-4 text-[#0D3830]/70">
                          <span>Tax</span>
                          <span className="font-semibold text-[#0D3830]">{formatCurrency(order.tax || 0, storeSettings as any, currencies as any)}</span>
                        </div>
                        <div className="flex justify-between gap-4 border-t border-[#0D3830]/12 pt-4 text-[#0D3830]">
                          <span className="font-semibold">Total Paid</span>
                          <span className="text-xl font-semibold">{formatCurrency(order.total || 0, storeSettings as any, currencies as any)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-col gap-3 border-t border-[#0D3830]/10 pt-6 sm:flex-row sm:justify-end">
                    {isLoggedIn && (
                      <Link
                        href={generateStoreUrl('store.my-orders', store)}
                        className="flex items-center justify-center border border-[#0D3830]/25 px-6 py-3 text-sm font-semibold text-[#0D3830] transition-colors hover:bg-[#EAE0CB]/35"
                      >
                        Track Order
                      </Link>
                    )}
                    <Link
                      href={generateStoreUrl('store.products', store)}
                      className="flex items-center justify-center border border-[#0D3830] bg-[#0D3830] px-6 py-3 text-sm font-semibold text-[#EAE0CB] transition-colors hover:bg-[#082A25]"
                    >
                      Continue Shopping
                    </Link>
                  </div>
                </div>
              </section>
            </div>
          </main>
        </div>
      </StoreLayout>
    </>
  );
}

export default JewelryOrderConfirmation;
