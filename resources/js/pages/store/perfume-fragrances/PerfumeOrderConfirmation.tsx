import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Package, Truck, Calendar, MapPin, CreditCard, MessageCircle } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { PerfumeFooter } from '@/components/store/perfume-fragrances';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  cover_image?: string;
  product?: any;
  variant_name?: string;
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

interface PerfumeOrderConfirmationProps {
  order?: Order;
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  whatsappRedirectUrl?: string;
  customPages?: Array<{ id: number; name: string; href: string }>;
}

export default function PerfumeOrderConfirmation({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  whatsappRedirectUrl,
  customPages = [],
}: PerfumeOrderConfirmationProps) {
  const { props } = usePage<any>();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  const [showWhatsAppPrompt, setShowWhatsAppPrompt] = useState(false);

  useEffect(() => {
    if (whatsappRedirectUrl && (order?.payment_method === 'whatsapp' || order?.payment_method === 'WhatsApp')) {
      window.open(whatsappRedirectUrl, '_blank');
      setShowWhatsAppPrompt(true);
    }
  }, [whatsappRedirectUrl, order?.payment_method]);

  const defaultOrder: Order = {
    id: 'ORD-12345',
    date: new Date().toISOString(),
    status: 'Processing',
    total: 0,
    items: [],
    shipping_address: { name: '', street: '', city: '', state: '', zip: '', country: '' },
    billing_address: { name: '', street: '', city: '', state: '', zip: '', country: '' },
    payment_method: 'Cash on Delivery',
    shipping_method: 'Standard Delivery',
  };

  const orderData = order || defaultOrder;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString || '-';
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const renderVariants = (variants: any) => {
    if (!variants) return null;
    let obj = variants;
    if (typeof variants === 'string') { try { obj = JSON.parse(variants); } catch { return null; } }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    return (
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {Object.entries(obj).map(([k, v]: [string, any]) => (
          <span key={k} className="inline-flex items-center rounded-sm border border-[var(--primary)]/20 bg-[#F5EDE6] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#1A1A1A]">
            {k}: {v}
          </span>
        ))}
      </div>
    );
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
        customFooter={<PerfumeFooter storeName={store.name} logo={store.logo} content={storeContent?.footer} />}
        theme="perfume-fragrances"
      >
        <main className="min-h-screen bg-white" style={{ '--primary': primaryColor } as any}>

          {/* Breadcrumb */}
          <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                  <Link href={generateStoreUrl('store.home', store)} className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap">Home</Link>
                  <span className="mx-3 text-gray-400 shrink-0">/</span>
                  <span className="text-[var(--primary)] font-medium truncate">Order Confirmation</span>
                </nav>
              </div>
            </div>
          </section>

          {/* Banner */}
          <section className="bg-[var(--primary)] py-16 lg:py-20">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="relative flex items-center justify-center">
                  {/* Centered title */}
                  <h1 className="font-serif text-4xl lg:text-5xl text-[#F5EDE6] text-center">Order Confirmed</h1>
                  {/* Order number — right aligned */}
                  <div className="hidden lg:flex absolute right-0 pl-6">
                    <div>
                      <span className="block break-all font-serif text-2xl leading-tight text-[#F5EDE6]">#{orderData.id}</span>
                      <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#F5EDE6]/60">Order Number</span>
                    </div>
                  </div>
                </div>
                {/* Order number below title on mobile */}
                <div className="lg:hidden mt-6 text-center">
                  <span className="font-serif text-xl text-[#F5EDE6]">#{orderData.id}</span>
                  <span className="mt-1 block text-xs font-bold uppercase tracking-[0.2em] text-[#F5EDE6]/60">Order Number</span>
                </div>
              </div>
            </div>
          </section>

          {/* WhatsApp Prompt */}
          {showWhatsAppPrompt && whatsappRedirectUrl && (
            <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-8">
              <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
                <div className="max-w-[1400px] mx-auto">
                  <div className="flex flex-col gap-5 rounded-sm border border-[var(--primary)]/20 bg-white p-6 md:flex-row md:items-center md:justify-between">
                    <div className="flex gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-[var(--primary)]">
                        <MessageCircle className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-serif text-xl text-[#1A1A1A]">Opening WhatsApp</h3>
                        <p className="mt-1 text-sm font-light text-gray-400">Your order confirmation will open in WhatsApp automatically.</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button onClick={() => window.open(whatsappRedirectUrl, '_blank')} className="rounded-sm border border-[var(--primary)] bg-[var(--primary)] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-white transition-all duration-500 hover:bg-transparent hover:text-[var(--primary)]">
                        Open Now
                      </button>
                      <button onClick={() => setShowWhatsAppPrompt(false)} className="rounded-sm border border-[var(--primary)] bg-transparent px-6 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-[var(--primary)] transition-all duration-500 hover:bg-[var(--primary)] hover:text-white">
                        Skip
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Order Meta — 4 detail cards */}
          <section className="border-b border-[var(--primary)]/10 bg-white py-10">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[
                    { icon: Calendar, label: 'Order Date', value: formatDate(orderData.date) },
                    { icon: Package, label: 'Status', value: orderData.status },
                    { icon: Truck, label: 'Delivery', value: orderData.shipping_method || '-' },
                    { icon: CreditCard, label: 'Payment', value: orderData.payment_method || '-' },
                  ].map((item) => (
                    <div key={item.label} className="rounded-sm border border-[var(--primary)]/15 bg-white p-5">
                      <item.icon className="mb-3 h-5 w-5 text-[var(--primary)]" />
                      <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">{item.label}</span>
                      <span className="mt-1.5 block text-sm font-semibold text-[#1A1A1A]">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Main Content */}
          <section className="bg-white py-14">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="overflow-hidden rounded-sm border border-[var(--primary)]/15">

                  {/* Items table header */}
                  <div className="grid border-b border-[var(--primary)]/15 bg-[#F5EDE6] px-6 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400 lg:grid-cols-[minmax(0,1fr)_120px_80px_130px]">
                    <span>Product</span>
                    <span className="hidden text-right lg:block">Price</span>
                    <span className="hidden text-right lg:block">Qty</span>
                    <span className="hidden text-right lg:block">Total</span>
                  </div>

                  {/* Items */}
                  <div className="divide-y divide-[var(--primary)]/10">
                    {orderData.items?.map((item) => {
                      const itemTotal = parseFloat(String(item.price)) * item.quantity;
                      return (
                        <div key={item.id} className="grid gap-4 p-6 lg:grid-cols-[minmax(0,1fr)_120px_80px_130px] lg:items-center">
                          <div className="flex min-w-0 gap-4">
                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-sm border border-[var(--primary)]/15 bg-[#F5EDE6]">
                              <img
                                className="h-full w-full object-cover"
                                src={getImageUrl(item.cover_image || item.image || item.product?.cover_image)}
                                alt={item.name}
                                onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/64x64/F5EDE6/B5603E?text=${encodeURIComponent(item.name)}`; }}
                              />
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-serif text-base text-[#1A1A1A] leading-tight">{item.name || item.product?.name}</h4>
                              {item.variant_name && item.variant_name !== 'default' && (
                                <p className="mt-1 text-xs text-gray-400">{item.variant_name}</p>
                              )}
                              {renderVariants(item.variants)}
                              <p className="mt-1 text-xs text-gray-400 lg:hidden">Qty: {item.quantity}</p>
                            </div>
                          </div>
                          <div className="flex justify-between text-sm lg:block lg:text-right">
                            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400 lg:hidden">Price</span>
                            <span className="text-[#1A1A1A]">{formatCurrency(item.price as any, storeSettings as any, currencies as any)}</span>
                          </div>
                          <div className="hidden text-right text-sm lg:block">
                            <span className="font-semibold text-[#1A1A1A]">{item.quantity}</span>
                          </div>
                          <div className="flex justify-between text-sm lg:block lg:text-right">
                            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400 lg:hidden">Total</span>
                            <span className="font-serif text-base text-[var(--primary)]">{formatCurrency(itemTotal as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bottom: summary + address */}
                  <div className="grid border-t border-[var(--primary)]/15 lg:grid-cols-[minmax(0,1fr)_340px]">

                    {/* Delivery address */}
                    <div className="border-b border-[var(--primary)]/15 p-6 lg:border-b-0 lg:border-r">
                      <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-[#1A1A1A] mb-4">Delivery Address</h3>
                      <div className="flex gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                        <p className="text-sm font-light leading-7 text-gray-500">
                          {orderData.shipping_address.name && <>{orderData.shipping_address.name}<br /></>}
                          {orderData.shipping_address.street && <>{orderData.shipping_address.street}<br /></>}
                          {(orderData.shipping_address.city || orderData.shipping_address.state) && (
                            <>{orderData.shipping_address.city}{orderData.shipping_address.state ? `, ${orderData.shipping_address.state}` : ''} {orderData.shipping_address.zip}<br /></>
                          )}
                          {orderData.shipping_address.country}
                        </p>
                      </div>
                    </div>

                    {/* Order totals */}
                    <div className="bg-[#F5EDE6]/40 p-6">
                      <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-[#1A1A1A] mb-4">Order Summary</h3>
                      <div className="space-y-3">
                        {orderData.subtotal !== undefined && orderData.subtotal > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Subtotal</span>
                            <span className="font-medium text-[#1A1A1A]">{formatCurrency(orderData.subtotal as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                        {orderData.discount !== undefined && orderData.discount > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Discount{orderData.coupon_code ? ` (${orderData.coupon_code})` : ''}</span>
                            <span className="font-medium text-green-600">-{formatCurrency(orderData.discount as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                        {orderData.shipping !== undefined && orderData.shipping > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Shipping</span>
                            <span className="font-medium text-[#1A1A1A]">{formatCurrency(orderData.shipping as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                        {orderData.tax !== undefined && orderData.tax > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Tax</span>
                            <span className="font-medium text-[#1A1A1A]">{formatCurrency(orderData.tax as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-[var(--primary)]/15 pt-3">
                          <span className="font-serif text-base text-[#1A1A1A]">Total</span>
                          <span className="font-serif text-xl text-[var(--primary)]">{formatCurrency(orderData.total as any, storeSettings as any, currencies as any)}</span>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    href={generateStoreUrl('store.my-orders', store)}
                    className="rounded-sm border border-[var(--primary)] bg-[var(--primary)] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-white transition-all duration-500 hover:bg-transparent hover:text-[var(--primary)]"
                  >
                    View My Orders
                  </Link>
                  <Link
                    href={generateStoreUrl('store.products', store)}
                    className="rounded-sm border border-[var(--primary)] bg-transparent px-8 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-[var(--primary)] transition-all duration-500 hover:bg-[var(--primary)] hover:text-white"
                  >
                    Continue Shopping
                  </Link>
                </div>

              </div>
            </div>
          </section>

        </main>
      </StoreLayout>
    </>
  );
}
