import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { CheckCircle, Package, Truck, Calendar, MapPin, CreditCard, MessageCircle, ChevronRight } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  variant?: any;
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

interface CarsOrderConfirmationProps {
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

export default function CarsOrderConfirmation({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  whatsappRedirectUrl,
  customPages = [],
}: CarsOrderConfirmationProps) {
  const { props } = usePage();
  const storeSlug = (props.store as any)?.slug || (store as any).slug || 'demo';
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

    const renderVariants = (variants: any) => {
    if (!variants) return null;
    let variantObj = variants;
    if (typeof variants === 'string') {
      try {
        variantObj = JSON.parse(variants);
      } catch (e) {
        return <span className="text-xs text-[#5A5A5A]">{variants}</span>;
      }
    }

    if (typeof variantObj !== 'object' || variantObj === null) {
      return <span className="text-xs text-[#5A5A5A]">{String(variantObj)}</span>;
    }

    return (
      <div className="flex flex-wrap gap-1.5 mt-1">
        {Object.entries(variantObj).map(([key, value]: [string, any]) => (
          <span key={key} className="text-[10px] bg-[#CC0000]/10 text-[#CC0000] px-2 py-0.5 font-bold uppercase tracking-wider">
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
        theme="cars-automotive"
      >
        {/* Banner & Breadcrumbs - Matching Blog/Custom/Products Pages */}
        <section className="bg-[#111827]">
          <div className="container mx-auto px-4 py-8 lg:py-12">
            <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">
                HOME
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">ORDER CONFIRMATION</span>
            </nav>
            
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-none">
                  ORDER CONFIRMATION
                </h1>
              </div>
              <div className="text-white/50 text-sm font-bold tracking-[0.1em] uppercase">
                <span className="text-white text-2xl font-black mr-2">#{orderData.id}</span>
                ORDER ID
              </div>
            </div>
          </div>
        </section>

        {/* WhatsApp Auto Redirect - Cars Theme Style */}
        {showWhatsAppPrompt && whatsappRedirectUrl && (
          <div className="bg-[#F5F5F5] py-12 lg:py-16">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto">
                <div className="bg-white border-2 border-gray-200 p-8 lg:p-12">
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-green-600 text-white">
                      <MessageCircle className="h-8 w-8 animate-pulse" strokeWidth={2.5} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl lg:text-3xl font-black text-[#111827] uppercase tracking-tight mb-2">
                        OPENING WHATSAPP
                      </h3>
                      <p className="text-sm text-[#5A5A5A] font-bold uppercase tracking-[0.1em]">
                        YOUR ORDER CONFIRMATION WILL OPEN AUTOMATICALLY
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                      <button
                        onClick={handleWhatsAppClick}
                        className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold text-xs tracking-[0.1em] uppercase transition-colors"
                      >
                        OPEN NOW
                      </button>
                      <button
                        onClick={dismissWhatsAppPrompt}
                        className="px-6 py-3 border-2 border-[#111827] hover:bg-[#111827] hover:text-white text-[#111827] font-bold text-xs tracking-[0.1em] uppercase transition-colors"
                      >
                        SKIP
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Section */}
        <main className="bg-white py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">

              {/* Master Card */}
              <div className="bg-white border border-gray-200 rounded-none overflow-hidden shadow-sm">
                
                {/* Success Header */}
                <div className="bg-[#111827] p-8 lg:p-10 border-b border-gray-200">
                  <div className="flex flex-col md:flex-row md:items-center gap-6">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#CC0000] rounded-none">
                      <CheckCircle className="h-8 w-8 text-white" strokeWidth={2.5} />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-2xl lg:text-3xl font-black text-white uppercase tracking-tight leading-tight mb-2">
                        ORDER RECEIVED
                      </h2>
                      <p className="text-white/70 text-sm font-bold tracking-[0.1em] uppercase">
                        YOUR PARTS ARE BEING PREPARED FOR SHIPMENT
                      </p>
                    </div>
                    <div className="shrink-0">
                      <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-white/50 mb-2">STATUS</p>
                      <span className="inline-block bg-[#CC0000] text-white px-4 py-2 font-black text-xs uppercase tracking-[0.1em] rounded-none">
                        {orderData.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Info Bar - 4 Columns */}
                <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-gray-200 bg-[#F4F5F7]">
                  <div className="p-5 border-r border-b lg:border-b-0 border-gray-200 text-center">
                    <Calendar className="h-5 w-5 text-[#CC0000] mx-auto mb-2" strokeWidth={2.5} />
                    <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-[#5A5A5A] mb-1">ORDER DATE</p>
                    <p className="text-sm font-black text-[#111827] uppercase">{formatDate(orderData.date)}</p>
                  </div>
                  <div className="p-5 border-b lg:border-b-0 lg:border-r border-gray-200 text-center">
                    <Package className="h-5 w-5 text-[#CC0000] mx-auto mb-2" strokeWidth={2.5} />
                    <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-[#5A5A5A] mb-1">STATUS</p>
                    <p className="text-sm font-black text-[#111827] uppercase">{orderData.status}</p>
                  </div>
                  <div className="p-5 border-r border-gray-200 text-center">
                    <Truck className="h-5 w-5 text-[#CC0000] mx-auto mb-2" strokeWidth={2.5} />
                    <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-[#5A5A5A] mb-1">DELIVERY</p>
                    <p className="text-sm font-black text-[#111827] uppercase">{orderData.shipping_method}</p>
                  </div>
                  <div className="p-5 text-center">
                    <CreditCard className="h-5 w-5 text-[#CC0000] mx-auto mb-2" strokeWidth={2.5} />
                    <p className="text-[10px] font-bold tracking-[0.1em] uppercase text-[#5A5A5A] mb-1">PAYMENT</p>
                    <p className="text-sm font-black text-[#111827] uppercase">{orderData.payment_method}</p>
                  </div>
                </div>

                {/* Main Grid: Items Left + Summary Right */}
                <div className="grid lg:grid-cols-[1.6fr_1fr]">
                  
                  {/* LEFT: Order Items */}
                  <div className="p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-gray-200">
                    <h3 className="text-xl font-black uppercase tracking-tight text-[#111827] mb-6 pb-4 border-b-2 border-[#CC0000]">
                      PARTS ORDERED ({orderData.items?.length || 0})
                    </h3>
                    
                    <div className="space-y-6">
                      {orderData.items?.map((item) => {
                        const itemTotal = parseFloat(String(item.price)) * item.quantity;

                        return (
                          <div key={item.id} className="flex items-start gap-5 pb-6 border-b border-gray-100 last:border-0">
                            <div className="h-20 w-20 shrink-0 bg-[#F4F5F7] border border-gray-200 rounded-none overflow-hidden">
                              <img
                                className="h-full w-full object-contain p-2"
                                src={item.image ? getImageUrl(item.image) : `https://placehold.co/400x400/F4F5F7/111827?text=${encodeURIComponent(item.name)}`}
                                alt={item.name}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/400x400/F4F5F7/111827?text=${encodeURIComponent(item.name)}`;
                                }}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-base font-black text-[#111827] uppercase tracking-tight leading-snug line-clamp-2 mb-1">
                                {item.name}
                              </h4>
                              {renderVariants(item.variants || item.variant)}
                              <div className="flex items-center justify-between mt-3 gap-4">
                                <div className="text-xs text-[#5A5A5A] font-bold uppercase">
                                  QTY: <span className="text-[#111827]">{item.quantity}</span>
                                  <span className="mx-2">×</span>
                                  {formatCurrency(parseFloat(String(item.price)) as any, storeSettings as any, currencies as any)}
                                </div>
                                <div className="text-lg font-black text-[#CC0000]">
                                  {formatCurrency(parseFloat(String(itemTotal)) as any, storeSettings as any, currencies as any)}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* RIGHT: Summary + Address */}
                  <div className="bg-[#F4F5F7] p-8 lg:p-10">
                    
                    {/* Order Summary */}
                    <div className="mb-8">
                      <h3 className="text-xl font-black uppercase tracking-tight text-[#111827] mb-6 pb-4 border-b-2 border-[#CC0000]">
                        ORDER SUMMARY
                      </h3>
                      
                      <div className="space-y-3 mb-6">
                        {orderData.subtotal && parseFloat(String(orderData.subtotal)) > 0 && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="font-bold tracking-wide uppercase text-[#5A5A5A]">Subtotal</span>
                            <span className="font-black text-[#111827]">{formatCurrency(parseFloat(String(orderData.subtotal)) as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                        {orderData.discount && parseFloat(String(orderData.discount)) > 0 && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="font-bold tracking-wide uppercase text-[#5A5A5A]">Discount {orderData.coupon_code && `(${orderData.coupon_code})`}</span>
                            <span className="font-black text-green-600">-{formatCurrency(parseFloat(String(orderData.discount)) as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                        {orderData.shipping && parseFloat(String(orderData.shipping)) > 0 && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="font-bold tracking-wide uppercase text-[#5A5A5A]">Shipping</span>
                            <span className="font-black text-[#111827]">{formatCurrency(parseFloat(String(orderData.shipping)) as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                        {orderData.tax && parseFloat(String(orderData.tax)) > 0 && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="font-bold tracking-wide uppercase text-[#5A5A5A]">Tax</span>
                            <span className="font-black text-[#111827]">{formatCurrency(parseFloat(String(orderData.tax)) as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Total */}
                      <div className="bg-[#111827] rounded-none p-5 -mx-2">
                        <div className="flex justify-between items-center">
                          <span className="text-white font-black text-lg uppercase tracking-[0.1em]">TOTAL</span>
                          <span className="text-[#CC0000] font-black text-2xl lg:text-3xl">{formatCurrency(parseFloat(String(orderData.total)) as any, storeSettings as any, currencies as any)}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Delivery Address */}
                    <div>
                      <h3 className="text-sm font-black uppercase tracking-tight text-[#111827] mb-3 flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[#CC0000]" strokeWidth={2.5} />
                        DELIVERY ADDRESS
                      </h3>
                      <div className="bg-white border border-gray-200 rounded-none p-5 text-sm text-[#5A5A5A] leading-relaxed">
                        <p className="font-black text-[#111827] mb-2">{orderData.shipping_address.name}</p>
                        <p>{orderData.shipping_address.street}</p>
                        <p>{orderData.shipping_address.city}, {orderData.shipping_address.state} {orderData.shipping_address.zip}</p>
                        <p>{orderData.shipping_address.country}</p>
                      </div>
                    </div>
                    
                  </div>
                </div>
              </div>

              {/* Bottom Action */}
              <div className="text-center mt-12">
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-flex items-center px-8 py-4 bg-[#CC0000] hover:bg-[#111827] text-white font-bold text-sm tracking-[0.1em] uppercase rounded-none transition-colors duration-300 group"
                >
                  CONTINUE SHOPPING
                  <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
                </Link>
              </div>
            </div>
          </div>
        </main>
      </StoreLayout>
    </>
  );
}