import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { CheckCircle, Package, Truck, Calendar, MapPin, CreditCard, Shield, MessageCircle } from 'lucide-react';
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

interface WatchesOrderConfirmationProps {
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

export default function WatchesOrderConfirmation({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  whatsappRedirectUrl,
  customPages = [],
}: WatchesOrderConfirmationProps) {
  const { props } = usePage() as any;
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];
  const [showWhatsAppPrompt, setShowWhatsAppPrompt] = useState(false);

  // Provide default order data if none provided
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
      country: ''
    },
    billing_address: {
      name: '',
      street: '',
      city: '',
      state: '',
      zip: '',
      country: ''
    },
    payment_method: 'Credit Card',
    shipping_method: 'Standard Shipping',
    subtotal: 0,
    discount: 0,
    shipping: 0,
    tax: 0,
    coupon_code: ''
  };

  const orderData: Order = (order || defaultOrder) as any;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString || '-';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderVariants = (variants: any) => {
    if (!variants) return null;
    let variantObj = variants;
    if (typeof variants === 'string') {
      try {
        variantObj = JSON.parse(variants);
      } catch {
        return null;
      }
    }

    if (!variantObj || typeof variantObj !== 'object' || Array.isArray(variantObj)) return null;

    return (
      <div className="mt-2 flex flex-wrap gap-2">
        {Object.entries(variantObj).map(([key, value]: [string, any]) => (
          <span key={key} className="inline-flex items-center rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#0A192F]">
            {key}: {value}
          </span>
        ))}
      </div>
    );
  };

  // Auto redirect to WhatsApp on page load
  useEffect(() => {
    if (whatsappRedirectUrl && (orderData.payment_method === 'WhatsApp' || orderData.payment_method === 'whatsapp')) {
      // Open WhatsApp in new tab immediately (no delay)
      window.open(whatsappRedirectUrl, '_blank');
      setShowWhatsAppPrompt(true);
    }
  }, [whatsappRedirectUrl, orderData.payment_method]);

  // Handle manual WhatsApp click
  const handleWhatsAppClick = () => {
    if (whatsappRedirectUrl) {
      window.open(whatsappRedirectUrl, '_blank');
    }
  };

  // Dismiss WhatsApp prompt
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
        theme="watches"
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
              <span className="font-medium text-[#0A192F]">Order Confirmation</span>
            </nav>
          </div>
        </section>

        <section className="bg-[#0A192F] py-16 text-white lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
              <div>
                <h1 className="font-serif text-5xl leading-tight tracking-tight text-[#C39F6F] md:text-6xl">
                  Order confirmed
                </h1>
              </div>
              <div className="border-l border-[#C39F6F] pl-6">
                <span className="block break-all font-serif text-2xl leading-tight text-[#C39F6F]">#{orderData.id}</span>
                <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">Order Number</span>
              </div>
            </div>
          </div>
        </section>

        {/* WhatsApp Auto Redirect */}
        {showWhatsAppPrompt && whatsappRedirectUrl && (
          <div className="py-10">
            <div className="container mx-auto px-4 sm:px-8 lg:px-12">
              <div className="mx-auto flex max-w-5xl flex-col gap-5 rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-6  md:flex-row md:items-center md:justify-between">
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F]">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl text-[#0A192F]">Opening WhatsApp</h3>
                    <p className="mt-1 text-sm font-light leading-6 text-[#64748B]">
                      Your order confirmation will open in WhatsApp automatically.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleWhatsAppClick}
                    className="rounded-sm bg-[#0A192F] px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#C39F6F]"
                  >
                    Open Now
                  </button>
                  <button
                    onClick={dismissWhatsAppPrompt}
                    className="rounded-sm border-2 border-[#0A192F] px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:text-[#C39F6F]"
                  >
                    Skip
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <main className="bg-white py-14 lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-6xl">
              <section className="overflow-hidden rounded-sm border border-[#CAD5E2] bg-white shadow-[0_24px_70px_rgba(10,25,47,0.08)]">
                <div className="grid border-b border-[#CAD5E2] lg:grid-cols-[minmax(0,1fr)_340px]">
                  <div className="p-6 sm:p-8 lg:p-10">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F]">
                        <CheckCircle className="h-6 w-6" />
                      </div>
                      <div>
                        <h2 className="font-serif text-3xl leading-tight text-[#0A192F] sm:text-4xl">
                          Your order is confirmed.
                        </h2>
                        <p className="mt-3 max-w-2xl text-sm font-light leading-7 text-[#475569]">
                          We received your order and are preparing your timepieces for the next step.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-[#CAD5E2] bg-[#F0F4F8] p-6 sm:p-8 lg:border-l lg:border-t-0">
                    <span className="block text-xs font-bold uppercase tracking-[0.2em] text-[#64748B]">Grand Total</span>
                    <span className="mt-3 block font-serif text-4xl text-[#0A192F]">
                      {formatCurrency(orderData.total, storeSettings as any, currencies as any)}
                    </span>
                    <span className="mt-3 inline-flex rounded-sm border border-[#CAD5E2] bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#0A192F]">
                      {orderData.status}
                    </span>
                  </div>
                </div>

                <div className="grid border-b border-[#CAD5E2] sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { icon: Calendar, label: 'Order Date', value: formatDate(orderData.date) },
                    { icon: Package, label: 'Status', value: orderData.status },
                    { icon: Truck, label: 'Shipping', value: orderData.shipping_method || '-' },
                    { icon: CreditCard, label: 'Payment', value: orderData.payment_method || '-' },
                  ].map((detail) => (
                    <div key={detail.label} className="border-b border-[#CAD5E2] p-5 last:border-b-0 sm:even:border-l lg:border-b-0 lg:border-l lg:first:border-l-0">
                      <detail.icon className="mb-3 h-5 w-5 text-[#C39F6F]" />
                      <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#64748B]">{detail.label}</span>
                      <span className="mt-2 block text-sm font-semibold text-[#0A192F]">{detail.value}</span>
                    </div>
                  ))}
                </div>

                <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_340px]">
                  <div className="p-6 sm:p-8 lg:p-10">
                    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h3 className="font-serif text-3xl text-[#0A192F]">Reserved Timepieces</h3>
                      </div>
                      <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#64748B]">
                        {orderData.items?.length || 0} Items
                      </span>
                    </div>

                    <div className="overflow-hidden rounded-sm border border-[#CAD5E2]">
                      <div className="hidden grid-cols-[minmax(0,1fr)_130px_100px_130px] border-b border-[#CAD5E2] bg-[#F0F4F8] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#64748B] md:grid">
                        <span>Timepiece</span>
                        <span className="text-right">Price</span>
                        <span className="text-right">Qty</span>
                        <span className="text-right">Total</span>
                      </div>
                      <div className="divide-y divide-[#CAD5E2]">
                        {orderData.items?.map((item) => {
                          const itemTotal = parseFloat(String(item.price)) * item.quantity;

                          return (
                            <div key={item.id} className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_130px_100px_130px] md:items-center">
                              <div className="flex min-w-0 gap-4">
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-sm bg-[#F0F4F8] p-2">
                                  <img
                                    className="max-h-full max-w-full object-contain"
                                    src={item.image ? getImageUrl(item.image) : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`}
                                    alt={item.name}
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`;
                                    }}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="font-serif text-xl leading-tight text-[#0A192F]">{item.name}</h4>
                                  {renderVariants(item.variants)}
                                </div>
                              </div>
                              <div className="flex justify-between text-sm md:block md:text-right">
                                <span className="font-bold uppercase tracking-[0.14em] text-[#64748B] md:hidden">Price</span>
                                <span className="text-[#0A192F]">{formatCurrency(item.price, storeSettings as any, currencies as any)}</span>
                              </div>
                              <div className="flex justify-between text-sm md:block md:text-right">
                                <span className="font-bold uppercase tracking-[0.14em] text-[#64748B] md:hidden">Qty</span>
                                <span className="font-semibold text-[#0A192F]">{item.quantity}</span>
                              </div>
                              <div className="flex justify-between text-sm md:block md:text-right">
                                <span className="font-bold uppercase tracking-[0.14em] text-[#64748B] md:hidden">Total</span>
                                <span className="font-serif text-xl text-[#C39F6F]">{formatCurrency(itemTotal, storeSettings as any, currencies as any)}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <aside className="border-t border-[#CAD5E2] bg-[#0A192F] p-6 text-white sm:p-8 lg:border-l lg:border-t-0">
                    <h3 className="font-serif text-3xl text-[#C39F6F]">Order Summary</h3>
                    <div className="mt-6 space-y-4 border-b border-white/15 pb-6">
                      {[
                        ['Subtotal', orderData.subtotal || 0],
                        ['Discount', orderData.discount || 0],
                        ['Shipping', orderData.shipping || 0],
                        ['Tax', orderData.tax || 0],
                      ].map(([label, value]) => (
                        Number(value) > 0 && (
                          <div key={label as string} className="flex justify-between gap-4 text-sm text-[#B8C2CF]">
                            <span>{label}{label === 'Discount' && orderData.coupon_code ? ` (${orderData.coupon_code})` : ''}</span>
                            <span className={label === 'Discount' ? 'font-semibold text-[#C39F6F]' : 'font-semibold text-white'}>
                              {label === 'Discount' ? '-' : ''}{formatCurrency(Number(value), storeSettings as any, currencies as any)}
                            </span>
                          </div>
                        )
                      ))}
                    </div>
                    <div className="flex justify-between gap-4 py-6 font-serif text-2xl">
                      <span>Total</span>
                      <span className="text-[#C39F6F]">{formatCurrency(orderData.total, storeSettings as any, currencies as any)}</span>
                    </div>

                    <div className="space-y-5 border-t border-white/15 pt-6">
                      <div className="flex gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C39F6F]" />
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#B8C2CF]">Delivery Address</span>
                          <p className="mt-2 text-sm font-light leading-6 text-white">
                            {orderData.shipping_address.name}<br />
                            {orderData.shipping_address.street}<br />
                            {orderData.shipping_address.city}, {orderData.shipping_address.state} {orderData.shipping_address.zip}<br />
                            {orderData.shipping_address.country}
                          </p>
                        </div>
                      </div>
                    </div>
                  </aside>
                </div>
              </section>

              <div className="mt-10 flex justify-center">
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="rounded-sm bg-[#0A192F] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#C39F6F]"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </main>
      </StoreLayout>
    </>
  );
}
