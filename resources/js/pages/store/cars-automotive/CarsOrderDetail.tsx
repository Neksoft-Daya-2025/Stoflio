import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Package, Truck, MapPin, CreditCard, ArrowLeft, ChevronRight, Calendar } from 'lucide-react';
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

interface Order {
  id: string;
  date: string;
  status: string;
  total: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  items: OrderItem[];
  shipping_address: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  payment_method: string;
  shipping_method: string;
}

interface CarsOrderDetailProps {
  order: Order;
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

export default function CarsOrderDetail({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  userName = '',
  customPages = [],
}: CarsOrderDetailProps) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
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
        return <span className="text-xs text-gray-500">{variants}</span>;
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


  return (
    <>
      <Head title={`Order #${order.id} - ${store.name}`} />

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
        theme="cars-automotive"
      >
        {/* Banner & Breadcrumbs */}
        <section className="bg-[#111827]">
          <div className="container mx-auto px-4 py-8 lg:py-12">
            <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">
                HOME
              </Link>
              <ChevronRight className="w-3 h-3" />
              <Link href={generateStoreUrl('store.my-orders', store)} className="hover:text-white transition-colors">
                MY ORDERS
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">ORDER DETAILS</span>
            </nav>
            
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-none">
                  ORDER DETAILS
                </h1>
              </div>
              <div className="text-white/50 text-sm font-bold tracking-[0.1em] uppercase">
                <span className="text-white text-2xl font-black mr-2">#{order.id}</span>
                ORDER ID
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Section */}
        <main className="bg-[#F4F5F7] py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-7xl mx-auto">
              
              {/* Back Button */}
              <div className="mb-8">
                <Link
                  href={generateStoreUrl('store.my-orders', store)}
                  className="inline-flex items-center text-[#5A5A5A] hover:text-[#CC0000] font-bold text-xs tracking-[0.1em] uppercase transition-colors"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" strokeWidth={2.5} />
                  BACK TO MY ORDERS
                </Link>
              </div>

              {/* Professional Invoice Card - Unique Cars Design */}
              <div className="bg-white border-2 border-gray-300 rounded-none overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                
                {/* Invoice Header - 2 Column Layout */}
                <div className="border-b-4 border-[#CC0000] bg-white p-8 lg:p-10">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                    
                    {/* LEFT: Store Info */}
                    <div>
                      {store.logo && (
                        <div className="mb-4 h-12 w-auto max-w-[180px]">
                          <img
                            src={getImageUrl(store.logo)}
                            alt={store.name}
                            className="h-full w-auto object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                      <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#CC0000] mb-1">FROM</div>
                      <h2 className="text-xl font-black text-[#111827] uppercase tracking-tight">{store.name}</h2>
                    </div>

                    {/* RIGHT: Order Info */}
                    <div className="text-left lg:text-right">
                      <div className="inline-block lg:block text-left">
                        <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#5A5A5A] mb-1">ORDER NUMBER</div>
                        <div className="text-2xl font-black text-[#CC0000] uppercase tracking-tight mb-3">#{order.id}</div>
                        
                        <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#5A5A5A] mb-1">DATE</div>
                        <div className="text-sm font-bold text-[#111827] mb-3">{formatDate(order.date)}</div>
                        
                        <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#5A5A5A] mb-1">STATUS</div>
                        <div className="inline-block bg-[#111827] text-white px-4 py-2 text-xs font-black uppercase tracking-[0.1em]">
                          {order.status}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bill To & Payment Info - 2 Column */}
                <div className="grid grid-cols-1 md:grid-cols-2 border-b border-gray-300">
                  
                  {/* Bill To */}
                  <div className="p-6 lg:p-8 border-b md:border-b-0 md:border-r border-gray-300">
                    <div className="flex items-center gap-2 mb-3">
                      <MapPin className="h-5 w-5 text-[#CC0000]" strokeWidth={2.5} />
                      <h3 className="text-sm font-black uppercase tracking-[0.1em] text-[#111827]">DELIVERY ADDRESS</h3>
                    </div>
                    <div className="bg-[#F4F5F7] border-l-4 border-[#CC0000] p-4 text-sm leading-relaxed">
                      <p className="font-black text-[#111827] mb-2">{order.shipping_address.name}</p>
                      <p className="text-[#5A5A5A]">{order.shipping_address.street}</p>
                      <p className="text-[#5A5A5A]">{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}</p>
                      <p className="text-[#5A5A5A]">{order.shipping_address.country}</p>
                    </div>
                  </div>

                  {/* Payment & Shipping */}
                  <div className="p-6 lg:p-8">
                    <h3 className="text-sm font-black uppercase tracking-[0.1em] text-[#111827] mb-3">PAYMENT & DELIVERY</h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-[#F4F5F7] flex items-center justify-center shrink-0">
                          <CreditCard className="h-5 w-5 text-[#CC0000]" strokeWidth={2.5} />
                        </div>
                        <div>
                          <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#5A5A5A]">Payment Method</div>
                          <div className="text-sm font-black text-[#111827] mt-1">{order.payment_method}</div>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-[#F4F5F7] flex items-center justify-center shrink-0">
                          <Truck className="h-5 w-5 text-[#CC0000]" strokeWidth={2.5} />
                        </div>
                        <div>
                          <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#5A5A5A]">Shipping Method</div>
                          <div className="text-sm font-black text-[#111827] mt-1">{order.shipping_method}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Items Section - Full Width Table */}
                <div className="p-6 lg:p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-black uppercase tracking-tight text-[#111827]">PARTS & ACCESSORIES</h3>
                    <span className="text-xs font-bold tracking-[0.1em] uppercase text-[#5A5A5A]">{order.items?.length || 0} ITEMS</span>
                  </div>

                  {/* Items Grid - Desktop Table Style */}
                  <div className="border-2 border-gray-200 rounded-none overflow-hidden">
                    {/* Table Header */}
                    <div className="hidden lg:grid lg:grid-cols-[2fr_1fr_1fr_1fr] bg-[#111827] text-white">
                      <div className="p-4 text-xs font-black uppercase tracking-[0.15em]">PRODUCT</div>
                      <div className="p-4 text-xs font-black uppercase tracking-[0.15em] text-center">QUANTITY</div>
                      <div className="p-4 text-xs font-black uppercase tracking-[0.15em] text-right">UNIT PRICE</div>
                      <div className="p-4 text-xs font-black uppercase tracking-[0.15em] text-right">TOTAL</div>
                    </div>

                    {/* Items */}
                    <div className="divide-y-2 divide-gray-200">
                      {order.items?.map((item) => {
                        const itemTotal = parseFloat(String(item.price)) * item.quantity;

                        return (
                          <div key={item.id} className="grid grid-cols-1 lg:grid-cols-[2fr_1fr_1fr_1fr] gap-3 lg:gap-0 p-4 bg-white hover:bg-[#F4F5F7] transition-colors">
                            
                            {/* Product */}
                            <div className="flex items-center gap-3">
                              <div className="h-16 w-16 shrink-0 bg-[#F4F5F7] border border-gray-200 rounded-none overflow-hidden">
                                <img
                                  className="h-full w-full object-contain p-2"
                                  src={item.image ? getImageUrl(item.image) : `https://placehold.co/400x400/F4F5F7/111827?text=${encodeURIComponent(item.name)}`}
                                  alt={item.name}
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/400x400/F4F5F7/111827?text=${encodeURIComponent(item.name)}`;
                                  }}
                                />
                              </div>
                              <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <h4 className="text-sm font-black text-[#111827] uppercase tracking-tight leading-snug">
                                  {item.name}
                                </h4>
                                {renderVariants(item.variants || item.variant)}
                              </div>
                            </div>

                            {/* Quantity */}
                            <div className="flex lg:items-center lg:justify-center">
                              <div className="lg:hidden text-[10px] font-bold tracking-[0.15em] uppercase text-[#5A5A5A] mr-2">QTY:</div>
                              <div className="text-sm font-black text-[#111827]">{item.quantity}</div>
                            </div>

                            {/* Unit Price */}
                            <div className="flex lg:items-center lg:justify-end">
                              <div className="lg:hidden text-[10px] font-bold tracking-[0.15em] uppercase text-[#5A5A5A] mr-2">PRICE:</div>
                              <div className="text-sm font-bold text-[#5A5A5A]">
                                {formatCurrency(parseFloat(String(item.price)) as any, storeSettings as any, currencies as any)}
                              </div>
                            </div>

                            {/* Total */}
                            <div className="flex lg:items-center lg:justify-end">
                              <div className="lg:hidden text-[10px] font-bold tracking-[0.15em] uppercase text-[#5A5A5A] mr-2">TOTAL:</div>
                              <div className="text-base font-black text-[#CC0000]">
                                {formatCurrency(parseFloat(String(itemTotal)) as any, storeSettings as any, currencies as any)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Summary Section - Right Aligned */}
                <div className="border-t-4 border-[#CC0000] bg-[#F4F5F7] p-6 lg:p-8">
                  <div className="max-w-lg ml-auto">
                    <h3 className="text-lg font-black uppercase tracking-tight text-[#111827] mb-4 pb-3 border-b-2 border-gray-300">ORDER SUMMARY</h3>
                    
                    <div className="space-y-2.5 mb-5">
                      {order.subtotal && parseFloat(String(order.subtotal)) > 0 && (
                        <div className="flex justify-between items-center text-sm">
                          <span className="font-bold uppercase text-[#5A5A5A]">Subtotal</span>
                          <span className="font-black text-[#111827]">{formatCurrency(parseFloat(String(order.subtotal)) as any, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}
                      {order.discount && parseFloat(String(order.discount)) > 0 && (
                        <div className="flex justify-between items-center text-sm">
                          <span className="font-bold uppercase text-[#5A5A5A]">Discount</span>
                          <span className="font-black text-green-600">-{formatCurrency(parseFloat(String(order.discount)) as any, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}
                      {order.shipping && parseFloat(String(order.shipping)) > 0 && (
                        <div className="flex justify-between items-center text-sm">
                          <span className="font-bold uppercase text-[#5A5A5A]">Shipping</span>
                          <span className="font-black text-[#111827]">{formatCurrency(parseFloat(String(order.shipping)) as any, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}
                      {order.tax && parseFloat(String(order.tax)) > 0 && (
                        <div className="flex justify-between items-center text-sm">
                          <span className="font-bold uppercase text-[#5A5A5A]">Tax</span>
                          <span className="font-black text-[#111827]">{formatCurrency(parseFloat(String(order.tax)) as any, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Total Box */}
                    <div className="bg-[#F4F5F7] border-2 border-[#111827] p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[#111827] font-black text-base uppercase tracking-[0.1em]">TOTAL</span>
                        <span className="text-[#CC0000] font-black text-2xl">{formatCurrency(parseFloat(String(order.total)) as any, storeSettings as any, currencies as any)}</span>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Footer */}
                <div className="bg-[#111827] p-6 text-center">
                  <p className="text-xs text-white/70 tracking-wide">
                    Thank you for choosing <span className="text-[#CC0000] font-bold">{store.name}</span> for your automotive needs.
                  </p>
                </div>

              </div>
            </div>
          </div>
        </main>
      </StoreLayout>
    </>
  );
}