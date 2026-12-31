import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Package, Calendar, ArrowRight, ShoppingBag } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  cover_image?: string;
}

interface BabyKidsOrdersProps {
  orders: Array<{
    id: string;
    date: string;
    status: string;
    total: number;
    items: OrderItem[];
  }>;
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  customPages?: any[];
}

export default function BabyKidsOrders({
  orders = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  customPages = [],
}: BabyKidsOrdersProps) {
  const { props } = usePage();
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];
  const primaryColor = storeContent?.theme_colors?.primary || '#917EAD';

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
      case 'completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'shipped':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'processing':
        return 'bg-[#EAE4F2] text-[#917EAD] border-[#917EAD]/20';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'cancelled':
      case 'failed':
        return 'bg-red-50 text-red-600 border-red-200';
      default:
        return 'bg-[#EFECF3] text-[#837398] border-[#EAE4F2]';
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  return (
    <>
      <Head title={`My Orders - ${store.name}`} />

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
              <Link href={generateStoreUrl('store.home', store)} className="text-[#837398] hover:text-[var(--primary)] transition-colors font-medium">Home</Link>
              <svg className="w-4 h-4 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
              <span className="text-[#342A45] font-bold">My Orders</span>
            </nav>
          </div>
        </section>

        {/* Banner */}
        <section className="bg-[var(--primary)] py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-6">
                My Orders
              </h1>
              <div className="mt-2 flex items-center justify-center gap-2">
                <span className="font-bold text-white text-lg">{orders.length}</span>
                <span className="text-white/90 font-medium">{orders.length === 1 ? 'Order' : 'Orders'}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Orders Content */}
        <div className="bg-white py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="max-w-6xl mx-auto">

              {orders.length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#EAE4F2] p-16 text-center shadow-sm">
                  <div className="w-24 h-24 bg-[#EAE4F2] rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShoppingBag className="h-12 w-12 text-[var(--primary)]" />
                  </div>
                  <h3 className="text-2xl font-extrabold text-[#342A45] mb-3">No Orders Yet!</h3>
                  <p className="text-[#837398] font-medium mb-8 max-w-md mx-auto">Ready to find something special for your little one? Let's start shopping!</p>
                  <Link
                    href={generateStoreUrl('store.home', store)}
                    className="inline-flex items-center gap-2 text-white px-8 py-3.5 rounded-2xl font-extrabold text-sm transition-all duration-300 shadow-md bg-[var(--primary)]"
                  >
                    Explore Products <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  {orders.map((order) => {
                    const thumbnails = (order.items || []).slice(0, 4);
                    const extraCount = (order.items || []).length - 4;

                    return (
                      <div key={order.id} className="bg-white rounded-3xl border border-[#EAE4F2] overflow-hidden shadow-sm hover:shadow-md hover:border-[#917EAD]/30 transition-all duration-300">

                        {/* Top row: Order meta */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#EAE4F2] bg-[#EFECF3] border-b border-[#EAE4F2]">
                          <div className="flex items-center gap-3 px-6 py-4">
                            <div className="w-10 h-10 bg-white border border-[#EAE4F2] rounded-2xl flex items-center justify-center shrink-0">
                              <Package className="h-5 w-5 text-[var(--primary)]" />
                            </div>
                            <div>
                              <p className="text-[11px] font-bold text-[#837398]">Order ID</p>
                              <p className="text-sm font-extrabold text-[#342A45]">#{order.id}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 px-6 py-4">
                            <div className="w-10 h-10 bg-white border border-[#EAE4F2] rounded-2xl flex items-center justify-center shrink-0">
                              <Calendar className="h-5 w-5 text-[var(--primary)]" />
                            </div>
                            <div>
                              <p className="text-[11px] font-bold text-[#837398]">Order Date</p>
                              <p className="text-sm font-extrabold text-[#342A45]">{formatDate(order.date)}</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-3 px-6 py-4">
                            <div>
                              <p className="text-[11px] font-bold text-[#837398]">Order Total</p>
                              <p className="text-lg font-black text-[var(--primary)]">{formatCurrency(parseFloat(String(order.total || 0)) as any, storeSettings as any, currencies as any)}</p>
                            </div>
                            <span className={`px-3 py-1.5 rounded-full text-xs font-extrabold border ${getStatusStyle(order.status)}`}>
                              {order.status}
                            </span>
                          </div>
                        </div>

                        {/* Product thumbnail strip + action */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-5">

                          {/* Thumbnails */}
                          <div className="flex items-center gap-3">
                            <div className="flex -space-x-3">
                              {thumbnails.map((item, idx) => (
                                <div
                                  key={item.id}
                                  className="w-14 h-14 rounded-xl border-2 border-white overflow-hidden bg-[#EFECF3] shadow-sm flex-shrink-0"
                                  style={{ zIndex: 10 - idx } as React.CSSProperties}
                                >
                                  <img
                                    src={(item.cover_image || item.image) ? getImageUrl(item.cover_image || item.image || '') : `https://placehold.co/80x80/F5F8F9/5A8B9C?text=${encodeURIComponent(item.name?.charAt(0) || '?')}`}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              ))}
                              {extraCount > 0 && (
                                <div className="w-14 h-14 rounded-xl border-2 border-white bg-[#EAE4F2] flex items-center justify-center shadow-sm flex-shrink-0 z-[5]">
                                  <span className="text-xs font-extrabold text-[#917EAD]">+{extraCount}</span>
                                </div>
                              )}
                            </div>
                            <div className="ml-2">
                              <p className="text-sm font-bold text-[#342A45]">
                                {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                              </p>
                              <p className="text-xs text-[#837398] font-medium mt-0.5 line-clamp-1">
                                {order.items.slice(0, 2).map(i => i.name).join(', ')}{order.items.length > 2 ? '...' : ''}
                              </p>
                            </div>
                          </div>

                          {/* View Details */}
                          <Link
                            href={generateStoreUrl('store.order-detail', store, { orderNumber: order.id })}
                            className="inline-flex items-center justify-center gap-2 text-white px-6 py-3 rounded-2xl font-extrabold text-sm transition-all duration-300 shadow-sm hover:shadow-md shrink-0 bg-[var(--primary)]"
                          >
                            View Details <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
        </div>
      </StoreLayout>
    </>
  );
}