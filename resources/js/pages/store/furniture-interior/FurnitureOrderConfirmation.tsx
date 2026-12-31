import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { CheckCircle, Package, Truck, Calendar, MapPin, CreditCard, MessageCircle, ArrowRight } from 'lucide-react';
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

interface FurnitureOrderConfirmationProps {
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

export default function FurnitureOrderConfirmation({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  whatsappRedirectUrl,
  customPages = [],
}: FurnitureOrderConfirmationProps) {
  const { props } = usePage();
  const storeSettings = (props.storeSettings || {}) as any;
  const currencies = (props.currencies || []) as any[];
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
    payment_method: 'Cash on Delivery',
    shipping_method: 'Standard Delivery',
    subtotal: 0,
    discount: 0,
    shipping: 0,
    tax: 0,
    coupon_code: ''
  };

  const orderData = order || defaultOrder;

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
        try {
          variants = JSON.parse(item.variants);
        } catch (e) {
          variants = null;
        }
      }
    }

    if (!variants || typeof variants !== 'object' || Object.keys(variants).length === 0) {
      return item.variant_name ? (
        <div className="text-xs tracking-widest uppercase text-[#9A7E64] mt-1">
          {item.variant_name}
        </div>
      ) : null;
    }

    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {Object.entries(variants).map(([key, value]: [string, any]) => (
          <span key={key} className="text-xs text-[#2C2A28]/60 bg-[#F5F2EC] px-3 py-1 rounded-full font-light border border-[#2C2A28]/5">
            {key}: {value}
          </span>
        ))}
      </div>
    );
  };

  // Auto redirect to WhatsApp on page load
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
        theme="furniture-interior"
      >
        <main className="min-h-screen bg-white pb-24">

          {/* Breadcrumb Navigation */}
          <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
            <div className="container mx-auto px-6 lg:px-12">
              <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors whitespace-nowrap">
                  Home
                </Link>
                <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
                <span className="text-[#2C2A28] font-light shrink min-w-0">
                  Order Confirmation
                </span>
              </nav>
            </div>
          </section>

          {/* Banner Section */}
          <section className="bg-[#2C2A28] py-12 lg:py-16">
            <div className="container mx-auto px-6 lg:px-12 text-center">
              <h1 className="text-3xl lg:text-5xl font-serif text-[#F5F2EC] max-w-4xl mx-auto mb-4">
                Order Confirmed
              </h1>
              <div className="inline-flex items-center gap-4 bg-[#F5F2EC]/10 px-3 py-1 rounded-full border border-[#F5F2EC]/10">
                <span className="text-sm font-light text-[#F5F2EC]/60">Order Number</span>
                <span className="text-md font-serif text-[#F5F2EC]">#{orderData.id}</span>
              </div>
            </div>
          </section>

          {/* WhatsApp Auto Redirect Prompt */}
          {showWhatsAppPrompt && whatsappRedirectUrl && (
            <section className="pt-8 pb-12 mb-8">
              <div className="container mx-auto px-6 lg:px-12">
                <div className="max-w-3xl mx-auto text-center">
                  <MessageCircle className="mx-auto mb-4 h-10 w-10 text-[#9A7E64] animate-pulse" />
                  <h2 className="mb-2 text-3xl font-serif text-[#2C2A28]">Opening WhatsApp</h2>
                  <p className="mb-8 font-light text-[#2C2A28]/70 text-lg">Your order confirmation will open in WhatsApp automatically.</p>
                  <div className="flex flex-col justify-center gap-4 sm:flex-row">
                    <button
                      onClick={handleWhatsAppClick}
                      className="rounded-full bg-[#2C2A28] px-10 py-4 font-light tracking-wide text-white transition-colors hover:bg-[#9A7E64]"
                    >
                      Open Now
                    </button>
                    <button
                      onClick={() => setShowWhatsAppPrompt(false)}
                      className="rounded-full border border-[#2C2A28]/20 bg-white px-10 py-4 font-light tracking-wide text-[#2C2A28] transition-colors hover:border-[#9A7E64] hover:text-[#9A7E64]"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          <div className="container mx-auto px-6 lg:px-12 mt-16">
            <div className="max-w-5xl mx-auto">

              {/* Master Card Wrapper */}
              <div className="bg-white rounded-[2.5rem] border border-[#2C2A28]/10 shadow-sm overflow-hidden mb-16">

                {/* Header Row: Date, Status, Delivery, Payment */}
                <div className="bg-[#F5F2EC]/40 grid grid-cols-2 md:grid-cols-4 border-b border-[#2C2A28]/5 divide-x divide-[#2C2A28]/5">
                  <div className="p-6 md:p-8 text-center">
                    <Calendar className="h-5 w-5 text-[#9A7E64] mx-auto mb-3" />
                    <p className="text-[10px] tracking-widest uppercase font-medium text-[#2C2A28]/40 mb-1">Date</p>
                    <p className="text-[#2C2A28] font-medium text-sm md:text-base">{formatDate(orderData.date)}</p>
                  </div>
                  <div className="p-6 md:p-8 text-center">
                    <Package className="h-5 w-5 text-[#9A7E64] mx-auto mb-3" />
                    <p className="text-[10px] tracking-widest uppercase font-medium text-[#2C2A28]/40 mb-1">Status</p>
                    <p className="text-[#2C2A28] font-medium text-sm md:text-base">{orderData.status}</p>
                  </div>
                  <div className="p-6 md:p-8 text-center">
                    <Truck className="h-5 w-5 text-[#9A7E64] mx-auto mb-3" />
                    <p className="text-[10px] tracking-widest uppercase font-medium text-[#2C2A28]/40 mb-1">Delivery</p>
                    <p className="text-[#2C2A28] font-medium text-sm md:text-base">{orderData.shipping_method}</p>
                  </div>
                  <div className="p-6 md:p-8 text-center">
                    <CreditCard className="h-5 w-5 text-[#9A7E64] mx-auto mb-3" />
                    <p className="text-[10px] tracking-widest uppercase font-medium text-[#2C2A28]/40 mb-1">Payment</p>
                    <p className="text-[#2C2A28] font-medium text-sm md:text-base">{orderData.payment_method}</p>
                  </div>
                </div>

                <div className="p-8 lg:p-12">
                  <div className="grid lg:grid-cols-5 gap-12 lg:gap-16">

                    {/* Items List (3 columns wide) */}
                    <div className="lg:col-span-3 space-y-8">
                      <h2 className="text-xl font-serif text-[#2C2A28] pb-4 border-b border-[#2C2A28]/10">
                        Your Selection
                      </h2>

                      <div className="space-y-6">
                        {orderData.items?.map((item) => {
                          const itemTotal = parseFloat(String(item.price)) * item.quantity;
                          return (
                            <div key={item.id} className="flex items-start gap-6 pb-6 border-b border-[#2C2A28]/5 last:border-0 last:pb-0">
                              <div className="w-20 h-20 sm:w-28 sm:h-28 shrink-0 bg-[#F5F2EC] rounded-2xl overflow-hidden">
                                <img
                                  className="w-full h-full object-cover"
                                  src={item.image ? getImageUrl(item.image) : `/storage/products/furniture-${item.id || 'default'}.jpg`}
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/600x600/F5F2EC/2C2A28?text=${encodeURIComponent(item.name)}`;
                                  }}
                                  alt={item.name}
                                />
                              </div>
                              <div className="flex-1 min-w-0 py-1">
                                <h3 className="font-serif text-[#2C2A28] text-lg lg:text-xl truncate mb-1">
                                  {item.name}
                                </h3>
                                {renderVariants(item)}
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                                  <div className="text-sm text-[#2C2A28]/60 font-light">
                                    Qty: <span className="text-[#2C2A28] font-medium">{item.quantity}</span>
                                    <span className="mx-2 text-[#2C2A28]/20">|</span>
                                    {formatCurrency(item.price as any, storeSettings, currencies)} each
                                  </div>
                                  <div className="font-medium text-[#2C2A28]">
                                    {formatCurrency(itemTotal as any, storeSettings, currencies)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Totals & Addresses (2 columns wide) */}
                    <div className="lg:col-span-2 space-y-10">

                      {/* Delivery Info Block */}
                      <div>
                        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[#2C2A28]/10">
                          <MapPin className="w-5 h-5 text-[#9A7E64]" />
                          <h3 className="text-lg font-serif text-[#2C2A28]">Delivery Details</h3>
                        </div>
                        <div className="text-[#2C2A28]/70 font-light leading-relaxed text-sm bg-[#F5F2EC]/30 p-5 rounded-[1.5rem] border border-[#2C2A28]/5">
                          <p className="font-medium text-[#2C2A28] mb-1">{orderData.shipping_address.name}</p>
                          <p>{orderData.shipping_address.street}</p>
                          <p>{orderData.shipping_address.city}, {orderData.shipping_address.state} {orderData.shipping_address.zip}</p>
                          <p>{orderData.shipping_address.country}</p>
                        </div>
                      </div>

                      {/* Summary Block */}
                      <div>
                        <h3 className="text-xl font-serif text-[#2C2A28] mb-6 pb-4 border-b border-[#2C2A28]/10">Order Summary</h3>

                        <div className="space-y-3 text-sm font-light text-[#2C2A28]/80">
                          {orderData.subtotal && parseFloat(String(orderData.subtotal)) > 0 && (
                            <div className="flex justify-between">
                              <span>Subtotal</span>
                              <span className="font-medium text-[#2C2A28]">{formatCurrency(orderData.subtotal as any, storeSettings, currencies)}</span>
                            </div>
                          )}
                          {orderData.discount && parseFloat(String(orderData.discount)) > 0 && (
                            <div className="flex justify-between text-[#9A7E64]">
                              <span>Discount {orderData.coupon_code && `(${orderData.coupon_code})`}</span>
                              <span className="font-medium">-{formatCurrency(orderData.discount as any, storeSettings, currencies)}</span>
                            </div>
                          )}
                          {orderData.shipping && parseFloat(String(orderData.shipping)) > 0 && (
                            <div className="flex justify-between">
                              <span>Delivery</span>
                              <span className="font-medium text-[#2C2A28]">{formatCurrency(orderData.shipping as any, storeSettings, currencies)}</span>
                            </div>
                          )}
                          {orderData.tax && parseFloat(String(orderData.tax)) > 0 && (
                            <div className="flex justify-between">
                              <span>Tax</span>
                              <span className="font-medium text-[#2C2A28]">{formatCurrency(orderData.tax as any, storeSettings, currencies)}</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-5 pt-5 border-t border-[#2C2A28]/10 flex justify-between items-center">
                          <span className="font-serif text-lg text-[#2C2A28]">Total</span>
                          <span className="text-2xl font-serif text-[#2C2A28]">{formatCurrency(orderData.total as any, storeSettings, currencies)}</span>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              </div>

              {/* Action outside the card */}
              <div className="text-center pt-4 mb-12">
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-flex items-center justify-center gap-3 !bg-[#2C2A28] text-white px-10 py-4 rounded-full font-light tracking-wide hover:!bg-[#9A7E64] transition-colors duration-500 w-full sm:w-auto shadow-sm"
                >
                  Continue Shopping
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

            </div>
          </div>
        </main>
      </StoreLayout>
    </>
  );
}