import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Package, Eye } from 'lucide-react';
import { formatCurrency } from '@/utils/currency-formatter';

interface PerfumeOrdersProps {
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

export default function PerfumeOrders({
  orders = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: PerfumeOrdersProps) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];
  
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
      case 'completed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'shipped':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'processing':
        return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'cancelled':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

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
        theme="perfume-fragrances"
      >
        <main className="min-h-screen bg-white" style={{ '--primary': primaryColor } as any}>
          {/* Breadcrumb */}
          <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                  <Link
                    href={generateStoreUrl('store.home', store)}
                    className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap"
                  >
                    Home
                  </Link>
                  <span className="mx-3 text-gray-400 shrink-0">/</span>
                  <Link
                    href={generateStoreUrl('store.my-profile', store)}
                    className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap"
                  >
                    My Profile
                  </Link>
                  <span className="mx-3 text-gray-400 shrink-0">/</span>
                  <span className="text-[var(--primary)] font-medium">My Orders</span>
                </nav>
              </div>
            </div>
          </section>

          {/* Banner */}
          <section className="bg-[var(--primary)] py-16 lg:py-20">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto text-center">
                <h1 className="text-4xl lg:text-5xl font-serif text-[#F5EDE6]">
                  My Orders
                </h1>
              </div>
            </div>
          </section>

          <section className="py-10 lg:py-16">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-[300px_minmax(0,1fr)]">
                  
                  {/* Sidebar Navigation */}
                  <aside className="lg:sticky lg:top-8 lg:self-start">
                    <div className="border border-[var(--primary)]/15 bg-[#F5EDE6] p-8 text-center rounded-sm">
                      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center border border-[var(--primary)] text-[var(--primary)] rounded-sm bg-white">
                        <Package className="h-8 w-8" />
                      </div>
                      <h2 className="text-2xl font-serif text-[#1A1A1A]">Order History</h2>
                      <p className="mt-1 text-xs text-gray-500 tracking-[0.05em]">Track your recent purchases</p>

                      <div className="mt-8 pt-8 border-t border-[var(--primary)]/15 space-y-3">
                        <Link 
                          href={generateStoreUrl('store.my-profile', store)}
                          className="block w-full py-3 px-4 text-center text-[11px] font-bold uppercase tracking-[0.15em] border !border-[var(--primary)] !text-[var(--primary)] hover:!bg-[var(--primary)] hover:!text-white rounded-sm transition-all"
                        >
                          My Profile
                        </Link>
                        <Link 
                          href={generateStoreUrl('store.my-orders', store)}
                          className="block w-full py-3 px-4 text-center text-[11px] font-bold uppercase tracking-[0.15em] !bg-[var(--primary)] !text-white border !border-[var(--primary)] hover:!bg-transparent hover:!text-[var(--primary)] rounded-sm transition-all"
                        >
                          My Orders
                        </Link>
                      </div>
                    </div>
                  </aside>

                  {/* Main Content Area */}
                  <div className="space-y-6">
                    {orders.length > 0 ? (
                      <div className="space-y-4">
                        {orders.map((order, index) => (
                          <div key={order.id} className="border border-gray-100 p-6 md:p-8 rounded-sm bg-white hover:border-[var(--primary)]/30 transition-all">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                              
                              {/* Order Summary */}
                              <div className="flex-1">
                                <div className="flex items-center gap-4 mb-2">
                                  <h3 className="font-serif text-xl text-[#1A1A1A]">#{order.id}</h3>
                                  <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] rounded-sm border ${getStatusColor(order.status)}`}>
                                    {order.status}
                                  </span>
                                </div>
                                <div className="flex items-center gap-4 text-sm font-light text-gray-500">
                                  <span>
                                    {new Date(order.date).toLocaleDateString('en-US', { 
                                      year: 'numeric', 
                                      month: 'short', 
                                      day: 'numeric' 
                                    })}
                                  </span>
                                  <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                                  <span>{order.items.length} Item{order.items.length !== 1 ? 's' : ''}</span>
                                </div>
                              </div>

                              {/* Order Total & Actions */}
                              <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-8">
                                <div className="text-left md:text-right">
                                  <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-1">Total</span>
                                  <span className="font-serif text-2xl text-[var(--primary)]">{formatCurrency(order.total, storeSettings, currencies)}</span>
                                </div>
                                
                                <Link
                                  href={generateStoreUrl('store.order-detail', store, { orderNumber: order.id })}
                                  className="px-6 py-2 border border-[var(--primary)] text-[var(--primary)] text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm hover:bg-[var(--primary)] hover:text-white transition-all flex items-center gap-2"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  View Details
                                </Link>
                              </div>
                              
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="border border-gray-100 rounded-sm p-16 text-center bg-white flex flex-col items-center justify-center min-h-[400px]">
                        <Package className="h-12 w-12 text-gray-300 mb-6" />
                        <h2 className="text-3xl font-serif text-[#1A1A1A] mb-4">No Orders Found</h2>
                        <p className="text-gray-500 font-light max-w-md mx-auto mb-8">
                          You haven't placed any orders yet. Discover our curated collection of luxury fragrances.
                        </p>
                        <Link
                          href={generateStoreUrl('store.products', store)}
                          className="!bg-[var(--primary)] px-8 py-4 text-[11px] font-bold tracking-[0.15em] uppercase text-white hover:!bg-transparent hover:!text-[var(--primary)] border !border-[var(--primary)] transition-all rounded-sm"
                        >
                          Start Shopping
                        </Link>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            </div>
          </section>

        </main>
      </StoreLayout>
    </>
  );
}