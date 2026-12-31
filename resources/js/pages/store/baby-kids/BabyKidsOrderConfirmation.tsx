import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Check, Package, MapPin, Truck, CreditCard, Calendar, MessageCircle, ArrowRight } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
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
  order_number?: string;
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

interface BabyKidsOrderConfirmationProps {
  order: Order;
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  whatsappRedirectUrl?: string;
  customPages?: any[];
}

export default function BabyKidsOrderConfirmation({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  userName = '',
  whatsappRedirectUrl,
  customPages = [],
}: BabyKidsOrderConfirmationProps) {
  const { props } = usePage();
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];
  const primaryColor = storeContent?.theme_colors?.primary || '#917EAD';

  const [showWhatsappPrompt, setShowWhatsappPrompt] = useState(false);

  // Provide default order data if none provided
  const defaultOrder: Order = {
    id: 'ORD-12345',
    date: new Date().toISOString(),
    status: 'Processing',
    total: 0,
    items: [],
    shipping_address: { name: '', street: '', city: '', state: '', zip: '', country: '' },
    billing_address: { name: '', street: '', city: '', state: '', zip: '', country: '' },
    payment_method: 'Cash on Delivery',
    shipping_method: 'Standard Delivery'
  };

  const orderData = order || defaultOrder;

  useEffect(() => {
    if (whatsappRedirectUrl && (orderData?.payment_method === 'whatsapp' || orderData?.payment_method === 'WhatsApp')) {
      window.open(whatsappRedirectUrl, '_blank');
      setShowWhatsappPrompt(true);
    }
  }, [whatsappRedirectUrl, orderData?.payment_method]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderVariants = (item: any) => {
    let variants = null;
    if (item.variants) {
      if (typeof item.variants === 'object' && item.variants !== null) {
        variants = item.variants;
      } else if (typeof item.variants === 'string') {
        try { variants = JSON.parse(item.variants); } catch (e) { variants = null; }
      }
    }

    if (!variants || typeof variants !== 'object' || Object.keys(variants).length === 0) {
      return item.variant_name && item.variant_name !== 'default' ? (
        <div className="text-xs font-bold text-[#917EAD] mt-0.5">
          {item.variant_name}
        </div>
      ) : null;
    }

    return (
      <div className="flex flex-wrap gap-2 mt-1.5">
        {Object.entries(variants).map(([key, value]: [string, any]) => (
          <span key={key} className="text-[11px] text-[#837398] bg-white border border-[#EAE4F2] px-2 py-0.5 rounded-full font-bold">
            {key}: {value}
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
        storeContent={storeContent}
        storeId={store.id}
        theme="baby-kids"
      >
        <div style={{ '--primary': primaryColor } as React.CSSProperties}>
        {/* Breadcrumb */}
        <section className="bg-[#EFECF3] border-b border-[#EAE4F2]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-3">
            <nav className="flex items-center gap-2.5 text-sm" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="text-[#837398] hover:text-[#917EAD] transition-colors font-medium">Home</Link>
              <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
              <span className="text-[#342A45] font-bold">Order Confirmation</span>
            </nav>
          </div>
        </section>

        {/* Banner Section */}
        <section className="bg-[var(--primary)] py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-4">Order Confirmed!</h1>
              <div className="inline-flex items-center gap-3 bg-white/10 px-6 py-2.5 rounded-2xl border border-white/20">
                <span className="text-sm font-medium text-white/80">Order Number</span>
                <span className="text-base font-extrabold text-white">#{orderData.order_number || orderData.id}</span>
              </div>
            </div>
          </div>
        </section>

        {/* WhatsApp Auto Redirect Prompt */}
        {showWhatsappPrompt && whatsappRedirectUrl && (
          <section className="bg-white pt-8">
            <div className="container mx-auto px-4 sm:px-6 lg:px-12">
              <div className="max-w-5xl mx-auto bg-[#EFECF3] rounded-3xl border border-[#EAE4F2] p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-5 text-left">
                  <div className="h-16 w-16 bg-[#25D366]/10 rounded-full flex items-center justify-center shrink-0">
                    <MessageCircle className="h-8 w-8 text-[#25D366] animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold text-[#342A45] mb-1">Opening WhatsApp</h2>
                    <p className="text-sm font-medium text-[#837398]">Your order confirmation will open in WhatsApp automatically.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <button
                    onClick={() => { window.open(whatsappRedirectUrl!, '_blank'); }}
                    className="flex-1 md:flex-none rounded-2xl px-8 py-3.5 font-extrabold text-sm text-white bg-[#25D366] transition-all shadow-md hover:shadow-lg"
                  >
                    Open Now
                  </button>
                  <button
                    onClick={() => setShowWhatsappPrompt(false)}
                    className="flex-1 md:flex-none rounded-2xl border-2 border-[#EAE4F2] bg-white px-8 py-3.5 font-extrabold text-sm text-[#837398] transition-colors hover:border-[#917EAD] hover:text-[#917EAD]"
                  >
                    Skip
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="bg-white py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="max-w-5xl mx-auto">

              {/* Single Master Card */}
              <div className="bg-white rounded-3xl border border-[#EAE4F2] overflow-hidden shadow-sm">

                {/* Order Meta Row: Date, Status, Delivery, Payment */}
                <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-[#EAE4F2] border-b border-[#EAE4F2] bg-[#EFECF3]">
                  <div className="p-5 md:p-6 text-center">
                    <Calendar className="h-5 w-5 text-[#917EAD] mx-auto mb-2" />
                    <p className="text-[11px] font-bold text-[#837398] mb-1">Date</p>
                    <p className="text-[#342A45] font-bold text-sm">{formatDate(orderData.date || new Date().toISOString())}</p>
                  </div>
                  <div className="p-5 md:p-6 text-center">
                    <Package className="h-5 w-5 text-[#917EAD] mx-auto mb-2" />
                    <p className="text-[11px] font-bold text-[#837398] mb-1">Status</p>
                    <p className="text-[#342A45] font-bold text-sm">{orderData.status}</p>
                  </div>
                  <div className="p-5 md:p-6 text-center">
                    <Truck className="h-5 w-5 text-[#917EAD] mx-auto mb-2" />
                    <p className="text-[11px] font-bold text-[#837398] mb-1">Delivery</p>
                    <p className="text-[#342A45] font-bold text-sm">{orderData.shipping_method}</p>
                  </div>
                  <div className="p-5 md:p-6 text-center">
                    <CreditCard className="h-5 w-5 text-[#917EAD] mx-auto mb-2" />
                    <p className="text-[11px] font-bold text-[#837398] mb-1">Payment</p>
                    <p className="text-[#342A45] font-bold text-sm">{orderData.payment_method}</p>
                  </div>
                </div>

                {/* Main Content Row */}
                <div className="grid lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#EAE4F2]">

                  {/* Items List (2 cols) */}
                  <div className="lg:col-span-2 p-6 sm:p-8">
                    <h2 className="text-xl font-extrabold text-[#342A45] mb-6 pb-4 border-b border-[#EAE4F2]">Your Selection</h2>
                    <div className="space-y-6">
                      {orderData.items?.map((item) => {
                        const itemTotal = parseFloat(String(item.price)) * item.quantity;
                        return (
                          <div key={item.id} className="flex items-start gap-4 pb-6 border-b border-[#EAE4F2] last:border-0 last:pb-0">
                            <div className="w-20 h-20 shrink-0 bg-[#EFECF3] border border-[#EAE4F2] rounded-2xl overflow-hidden">
                              <img
                                className="w-full h-full object-cover"
                                src={item.image ? getImageUrl(item.image) : `https://placehold.co/100x100/F5F8F9/5A8B9C?text=${encodeURIComponent(item.name)}`}
                                alt={item.name}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-[#342A45] text-base leading-tight mb-1">{item.name}</h3>
                              {renderVariants(item)}
                              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                                <div className="text-sm font-medium text-[#837398]">
                                  Qty: <span className="text-[#342A45] font-bold">{item.quantity}</span>
                                </div>
                                <div className="text-sm font-extrabold text-[#917EAD]">
                                  {formatCurrency(itemTotal as any, storeSettings, currencies)}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sidebar: Delivery + Summary (1 col) */}
                  <div className="lg:col-span-1 p-6 sm:p-8 bg-[#EFECF3] flex flex-col gap-8">

                    {/* Delivery Details */}
                    <div>
                      <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[#EAE4F2]">
                        <MapPin className="w-5 h-5 text-[#917EAD]" />
                        <h3 className="text-base font-extrabold text-[#342A45]">Delivery Details</h3>
                      </div>
                      <div className="text-sm font-medium text-[#837398] space-y-1">
                        <p className="font-bold text-[#342A45] mb-2">{orderData.shipping_address?.name}</p>
                        <p>{orderData.shipping_address?.street}</p>
                        <p>{orderData.shipping_address?.city}, {orderData.shipping_address?.state} {orderData.shipping_address?.zip}</p>
                        <p>{orderData.shipping_address?.country}</p>
                      </div>
                    </div>

                    {/* Order Summary */}
                    <div>
                      <h3 className="text-base font-extrabold text-[#342A45] mb-4 pb-4 border-b border-[#EAE4F2]">Order Summary</h3>
                      <div className="space-y-3 text-sm font-medium text-[#837398]">
                        {orderData.subtotal && parseFloat(String(orderData.subtotal)) > 0 && (
                          <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span className="font-bold text-[#342A45]">{formatCurrency(orderData.subtotal as any, storeSettings, currencies)}</span>
                          </div>
                        )}
                        {orderData.discount && parseFloat(String(orderData.discount)) > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>Discount</span>
                            <span className="font-bold">-{formatCurrency(orderData.discount as any, storeSettings, currencies)}</span>
                          </div>
                        )}
                        {orderData.shipping && parseFloat(String(orderData.shipping)) > 0 && (
                          <div className="flex justify-between">
                            <span>Delivery</span>
                            <span className="font-bold text-[#342A45]">{formatCurrency(orderData.shipping as any, storeSettings, currencies)}</span>
                          </div>
                        )}
                        {orderData.tax && parseFloat(String(orderData.tax)) > 0 && (
                          <div className="flex justify-between">
                            <span>Tax</span>
                            <span className="font-bold text-[#342A45]">{formatCurrency(orderData.tax as any, storeSettings, currencies)}</span>
                          </div>
                        )}
                      </div>
                      <div className="mt-5 pt-4 border-t border-[#EAE4F2] flex justify-between items-center">
                        <span className="font-extrabold text-[#342A45]">Total</span>
                        <span className="text-xl font-black text-[#917EAD]">{formatCurrency(orderData.total as any, storeSettings, currencies)}</span>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* Continue Shopping */}
              <div className="text-center mt-10">
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-flex items-center justify-center gap-2 text-white bg-[var(--primary)] px-8 py-4 rounded-2xl font-extrabold text-sm transition-all duration-300 shadow-md hover:shadow-[0_4px_14px_rgba(90,139,156,0.25)]"
                >
                  Continue Shopping
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

            </div>
          </div>
        </div>
        </div>
      </StoreLayout>
    </>
  );
}
