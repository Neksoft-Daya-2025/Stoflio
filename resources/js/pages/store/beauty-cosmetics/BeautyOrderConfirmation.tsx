import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Calendar, CreditCard, Heart, MapPin, MessageCircle, Package, Truck } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  variants?: any;
}

interface Address {
  name: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

interface Order {
  id: string;
  date: string;
  status: string;
  total: number;
  items: OrderItem[];
  shipping_address: Address;
  billing_address: Address;
  payment_method: string;
  shipping_method: string;
  subtotal?: number;
  discount?: number;
  shipping?: number;
  tax?: number;
  coupon_code?: string;
}

interface BeautyOrderConfirmationProps {
  order?: Order;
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

export default function BeautyOrderConfirmation({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  whatsappRedirectUrl,
  customPages = [],
}: BeautyOrderConfirmationProps) {
  const { props } = usePage() as any;
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];
  const [showWhatsAppPrompt, setShowWhatsAppPrompt] = useState(false);

  const defaultOrder = {
    id: 'ORD-12345',
    date: new Date().toISOString(),
    status: 'Processing',
    total: 0,
    items: [],
    shipping_address: {
      name: '',
      street: '',
      city: '',
      state: '',
      zip: '',
      country: '',
    },
    billing_address: {
      name: '',
      street: '',
      city: '',
      state: '',
      zip: '',
      country: '',
    },
    payment_method: 'Credit Card',
    shipping_method: 'Standard Shipping',
    subtotal: 0,
    discount: 0,
    shipping: 0,
    tax: 0,
    coupon_code: '',
  };

  const orderData = (order || defaultOrder) as any;
  const orderItems = orderData.items || [];
  const shippingAddress = orderData.shipping_address || {};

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
          <span key={key} className="rounded-full border border-[var(--primary-light)] bg-white px-2.5 py-1 text-[11px] font-semibold text-[var(--primary)]">
            {key}: {String(value)}
          </span>
        ))}
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  useEffect(() => {
    if (whatsappRedirectUrl && (orderData.payment_method === 'WhatsApp' || orderData.payment_method === 'whatsapp')) {
      window.open(whatsappRedirectUrl, '_blank');
      setShowWhatsAppPrompt(true);
    }
  }, [whatsappRedirectUrl, orderData.payment_method]);

  const handleWhatsAppClick = () => {
    if (whatsappRedirectUrl) {
      window.open(whatsappRedirectUrl, '_blank');
    }
  };

  const dismissWhatsAppPrompt = () => {
    setShowWhatsAppPrompt(false);
  };

  return (
    <>
      <Head title={`Order Confirmation - ${store.name}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        userName={userName}
        customPages={customPages}
        storeId={store.id}
        storeContent={storeContent}
        theme="beauty-cosmetics"
      >
        <main className="bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Link href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">
                  Home
                </Link>
                <span className="text-[var(--primary-light)]">/</span>
                <span className="font-semibold text-gray-900">Order Confirmed</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
            <div className="container mx-auto px-4 lg:px-8">
              <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">Order Confirmed</h1>
            </div>
          </section>

          {showWhatsAppPrompt && whatsappRedirectUrl && (
            <section className="bg-white py-8">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-5 rounded-2xl border border-[var(--primary-light)] bg-[#FFFAFA] p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[var(--primary)]">
                      <MessageCircle className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-950">Opening WhatsApp</h3>
                      <p className="mt-1 text-sm text-slate-600">Your order confirmation will open in WhatsApp automatically.</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={handleWhatsAppClick}
                      className="rounded-lg bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--primary)]"
                    >
                      Open Now
                    </button>
                    <button
                      onClick={dismissWhatsAppPrompt}
                      className="rounded-lg border border-[var(--primary-light)] px-5 py-3 text-sm font-bold text-slate-700 transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          <section className="py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_390px]">
                <div>
                  <div className="rounded-2xl border border-[var(--primary-light)] bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h2 className="font-serif text-3xl font-medium text-slate-950">Order Details</h2>
                        <p className="mt-2 text-sm text-slate-500">Your order, items, delivery, and payment details in one place.</p>
                      </div>
                      <div className="shrink-0 text-left sm:text-right">
                        <span className="block whitespace-nowrap font-serif text-xl leading-none text-[var(--primary)] lg:text-2xl">#{orderData.id}</span>
                        <span className="mt-2 inline-block border-t border-[var(--primary-light)] pt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
                          Order Number
                        </span>
                      </div>
                    </div>

                    <div className="grid gap-4 border-y border-[var(--primary-light)] py-5 sm:grid-cols-2 xl:grid-cols-4">
                      {[
                        { label: 'Order Date', value: formatDate(orderData.date), icon: Calendar },
                        { label: 'Status', value: orderData.status, icon: Package },
                        { label: 'Shipping', value: orderData.shipping_method, icon: Truck },
                        { label: 'Payment', value: orderData.payment_method, icon: CreditCard },
                      ].map((item) => {
                        const Icon = item.icon;

                        return (
                          <div key={item.label} className="flex gap-3">
                            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                            <div>
                              <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{item.label}</span>
                              <span className="mt-1 block text-sm font-semibold text-slate-950">{item.value || '-'}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="py-7">
                      <div className="mb-5 flex items-end justify-between gap-4">
                        <h3 className="font-serif text-2xl font-medium text-slate-950">Order Items</h3>
                        <span className="border-b border-[var(--primary-light)] pb-1 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                          {orderItems.length} Items
                        </span>
                      </div>

                      <div className="space-y-4">
                        {orderItems.map((item: any) => {
                          const itemTotal = Number(item.price) * Number(item.quantity || 1);

                          return (
                            <div key={item.id} className="grid gap-4 rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] p-3 sm:grid-cols-[88px_minmax(0,1fr)_auto] sm:items-center">
                              <div className="flex h-24 w-24 items-center justify-center rounded-lg bg-white">
                                <img
                                  className="max-h-full max-w-full object-contain p-2"
                                  src={item.image ? getImageUrl(item.image) : `https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=160&h=160&fit=crop&crop=center`}
                                  alt={item.name}
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=160&h=160&fit=crop&crop=center`;
                                  }}
                                />
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-base font-semibold text-slate-950">{item.name}</h4>
                                {renderVariants(item.variants)}
                                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
                                  <span>
                                    Qty: <strong className="font-semibold text-slate-800">{item.quantity}</strong>
                                  </span>
                                  <span>
                                    Price: <strong className="font-semibold text-slate-800">{formatCurrency(item.price, storeSettings as any, currencies as any)}</strong>
                                  </span>
                                </div>
                              </div>
                              <div className="text-left sm:text-right">
                                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Total</span>
                                <span className="mt-1 block text-base font-bold text-[var(--primary)]">{formatCurrency(itemTotal, storeSettings as any, currencies as any)}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-6 border-t border-[var(--primary-light)] pt-6 md:grid-cols-2">
                      <div>
                        <div className="mb-3 flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-[var(--primary)]" />
                          <h3 className="font-serif text-xl font-medium text-slate-950">Shipping Address</h3>
                        </div>
                        <p className="text-sm leading-7 text-slate-600">
                          {shippingAddress.name && <>{shippingAddress.name}<br /></>}
                          {shippingAddress.street && <>{shippingAddress.street}<br /></>}
                          {[shippingAddress.city, shippingAddress.state, shippingAddress.zip].filter(Boolean).join(', ')}<br />
                          {shippingAddress.country}
                        </p>
                      </div>

                      <div>
                        <div className="mb-3 flex items-center gap-2">
                          <CreditCard className="h-4 w-4 text-[var(--primary)]" />
                          <h3 className="font-serif text-xl font-medium text-slate-950">Payment Details</h3>
                        </div>
                        <div className="space-y-3 text-sm text-slate-600">
                          <div className="flex justify-between gap-4">
                            <span>Method</span>
                            <strong className="text-right font-semibold text-slate-950">{orderData.payment_method || '-'}</strong>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span>Delivery</span>
                            <strong className="text-right font-semibold text-slate-950">{orderData.shipping_method || '-'}</strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <aside className="lg:sticky lg:top-8 lg:self-start">
                  <div className="rounded-2xl border border-[var(--primary-light)] bg-[#FFFAFA] p-5 shadow-sm sm:p-6">
                    <h2 className="font-serif text-3xl font-medium text-slate-950">Order Summary</h2>
                    <div className="mt-6 space-y-4 text-sm text-slate-600">
                      {(orderData.subtotal ?? 0) > 0 && (
                        <div className="flex justify-between gap-4">
                          <span>Subtotal</span>
                          <span className="font-semibold text-slate-950">{formatCurrency(orderData.subtotal || 0, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}
                      {(orderData.discount ?? 0) > 0 && (
                        <div className="flex justify-between gap-4 text-[var(--primary)]">
                          <span>Discount {orderData.coupon_code && `(${orderData.coupon_code})`}</span>
                          <span className="font-semibold">-{formatCurrency(orderData.discount || 0, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}
                      {(orderData.shipping ?? 0) > 0 && (
                        <div className="flex justify-between gap-4">
                          <span>Shipping</span>
                          <span className="font-semibold text-slate-950">{formatCurrency(orderData.shipping || 0, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}
                      {(orderData.tax ?? 0) > 0 && (
                        <div className="flex justify-between gap-4">
                          <span>Tax</span>
                          <span className="font-semibold text-slate-950">{formatCurrency(orderData.tax || 0, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 border-t border-[var(--primary-light)] pt-5">
                      <div className="flex items-end justify-between gap-4">
                        <span className="text-sm font-bold uppercase tracking-[0.18em] text-slate-400">Total</span>
                        <span className="text-2xl font-bold text-[var(--primary)]">{formatCurrency(orderData.total, storeSettings as any, currencies as any)}</span>
                      </div>
                    </div>

                    <div className="mt-7 grid gap-3">
                      <Link
                        href={generateStoreUrl('store.my-orders', store)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--primary)]"
                      >
                        <Package className="h-4 w-4" />
                        Track Order
                      </Link>
                      <Link
                        href={generateStoreUrl('store.products', store)}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--primary-light)] bg-white px-5 py-3 text-sm font-bold text-[var(--primary)] transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)]"
                      >
                        <Heart className="h-4 w-4" />
                        Continue Shopping
                      </Link>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}
