import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Package, Calendar, CreditCard, Truck, Eye, ShoppingBag, Wrench, Settings, Zap, ChevronRight } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface CarsOrdersProps {
  orders: Array<{
    id: string;
    date: string;
    status: string;
    total: number;
    items: Array<{
      id: number;
      name: string;
      price: number;
      quantity: number;
      image: string;
    }>;
  }>;
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

export default function CarsOrders({
  orders = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: CarsOrdersProps) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  return (
    <>
      <Head title={`My Orders - ${store.name}`} />
      
      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store.id}
        theme={store.theme}
      >
        {/* Banner & Breadcrumbs - Matching CarsCart/CarsProfile style */}
        <section className="bg-[#111827]">
          <div className="container mx-auto px-4 py-8 lg:py-12">
            <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">
                HOME
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">MY ORDERS</span>
            </nav>
            
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-none">
                  MY ORDERS
                </h1>
              </div>
              <div className="text-white/50 text-sm font-bold tracking-[0.1em] uppercase">
                <span className="text-white text-2xl font-black mr-2">{orders.length}</span>
                {orders.length === 1 ? 'ORDER' : 'ORDERS'}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 lg:py-24">
          <div className="container mx-auto px-4">
            {orders.length > 0 ? (
              <div className="max-w-6xl mx-auto space-y-6">
                {orders.map((order, index) => (
                  <article
                    key={order.id}
                    className="bg-white border-2 border-gray-200 hover:border-[#CC0000] transition-colors duration-300 rounded-none overflow-hidden shadow-sm hover:shadow-lg group"
                  >
                    {/* Order Header */}
                    <div className="bg-[#F5F5F5] border-b-2 border-gray-200 p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-[#CC0000] flex items-center justify-center shrink-0">
                            <Package className="w-6 h-6 text-white" strokeWidth={2.5} />
                          </div>
                          <div>
                            <h2 className="text-xl font-black text-[#111827] uppercase tracking-tight">
                              ORDER #{order.id}
                            </h2>
                            <p className="text-xs text-[#5A5A5A] mt-0.5 font-bold tracking-wide">
                              Placed on {new Date(order.date).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric' 
                              })}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <span className={`px-4 py-2 text-[10px] font-bold tracking-[0.15em] uppercase rounded-none ${
                            order.status.toLowerCase() === 'delivered' || order.status.toLowerCase() === 'completed'
                              ? 'bg-green-100 text-green-700 border-2 border-green-700'
                              : order.status.toLowerCase() === 'shipped'
                              ? 'bg-blue-100 text-blue-700 border-2 border-blue-700'
                              : order.status.toLowerCase() === 'processing'
                              ? 'bg-[#CC0000]/10 text-[#CC0000] border-2 border-[#CC0000]'
                              : order.status.toLowerCase() === 'cancelled'
                              ? 'bg-gray-100 text-gray-600 border-2 border-gray-400'
                              : 'bg-gray-100 text-gray-600 border-2 border-gray-400'
                          }`}>
                            {order.status}
                          </span>
                          
                          <Link
                            href={generateStoreUrl('store.order-detail', store, { orderNumber: order.id })}
                            className="inline-flex items-center justify-center px-6 py-3 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none group whitespace-nowrap"
                          >
                            <Eye className="w-4 h-4 mr-2" strokeWidth={2.5} />
                            VIEW DETAILS
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Order Body */}
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        {/* Order Date */}
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-[#F5F5F5] text-[#CC0000] flex items-center justify-center shrink-0">
                            <Calendar className="w-5 h-5" strokeWidth={2.5} />
                          </div>
                          <div>
                            <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#5A5A5A] mb-1">
                              Order Date
                            </div>
                            <div className="text-sm font-black text-[#111827]">
                              {new Date(order.date).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric',
                                year: 'numeric'
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Total Amount */}
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-[#F5F5F5] text-[#CC0000] flex items-center justify-center shrink-0">
                            <CreditCard className="w-5 h-5" strokeWidth={2.5} />
                          </div>
                          <div>
                            <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#5A5A5A] mb-1">
                              Total Amount
                            </div>
                            <div className="text-lg font-black text-[#111827]">
                              {formatCurrency(order.total, storeSettings, currencies)}
                            </div>
                          </div>
                        </div>

                        {/* Items Count */}
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-[#F5F5F5] text-[#CC0000] flex items-center justify-center shrink-0">
                            <Wrench className="w-5 h-5" strokeWidth={2.5} />
                          </div>
                          <div>
                            <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#5A5A5A] mb-1">
                              Items
                            </div>
                            <div className="text-sm font-black text-[#111827]">
                              {order.items.length} {order.items.length === 1 ? 'Part' : 'Parts'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Order Items Preview */}
                      {order.items.length > 0 && (
                        <div>
                          <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-[#111827] mb-4">
                            Order Items
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            {/* Show first 3 items if total > 4, otherwise show all items */}
                            {order.items.slice(0, order.items.length <= 4 ? 4 : 3).map((item) => (
                              <div key={item.id} className="flex items-center gap-3 bg-[#F5F5F5] p-1 border border-gray-200">
                                <div className="w-14 h-14 bg-white border border-gray-200 flex items-center justify-center shrink-0">
                                  <img
                                    src={getImageUrl(item.image)}
                                    alt={item.name}
                                    className="w-full h-full object-contain mix-blend-multiply"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = `https://placehold.co/100x100/F5F5F5/111827?text=IMG`;
                                    }}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-xs font-black text-[#111827] uppercase tracking-tight mb-1.5">
                                    <div className="truncate">
                                      {item.name}
                                    </div>
                                  </div>
                                  <div className="text-[10px] text-[#5A5A5A] font-bold">
                                    Qty: {item.quantity} × {formatCurrency(item.price, storeSettings, currencies)}
                                  </div>
                                </div>
                              </div>
                            ))}
                            {/* Show +X more box only if more than 4 items */}
                            {order.items.length > 4 && (
                              <div className="flex items-center justify-center bg-[#F5F5F5] border border-gray-200 p-1">
                                <span className="text-xs font-bold text-[#5A5A5A] tracking-wide">
                                  +{order.items.length - 3} more
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="bg-white border-2 border-dashed border-gray-300 p-16 max-w-2xl mx-auto">
                  <div className="w-24 h-24 bg-gray-100 flex items-center justify-center mx-auto mb-8">
                    <Package className="h-12 w-12 text-gray-400" />
                  </div>
                  <h2 className="text-4xl font-black text-[#111827] mb-6 uppercase tracking-tight">NO ORDERS YET</h2>
                  <p className="text-lg text-[#5A5A5A] mb-10 leading-relaxed">
                    Start shopping for premium automotive parts and performance components.
                  </p>
                  <Link
                    href={generateStoreUrl('store.products', store)}
                    className="inline-flex items-center justify-center px-8 py-4 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-sm tracking-[0.1em] uppercase transition-colors rounded-none group"
                  >
                    <Wrench className="h-5 w-5 mr-2" strokeWidth={2.5} />
                    BROWSE PARTS
                    <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      </StoreLayout>
    </>
  );
}