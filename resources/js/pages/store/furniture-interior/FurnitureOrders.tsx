import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Package, Calendar, ChevronRight, ShoppingBag } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface OrderItem {
  id: number;
  name: string;
  price: number | string;
  quantity: number;
  image?: string;
}

interface OrderData {
  id: string;
  date: string;
  status: string;
  total: number | string;
  items: OrderItem[];
}

interface FurnitureOrdersProps {
  orders: OrderData[];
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

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'delivered':
    case 'completed':
      return 'bg-[#F5F2EC] text-[#9A7E64] border-[#9A7E64]/30';
    case 'shipped':
      return 'bg-[#2C2A28]/5 text-[#2C2A28] border-[#2C2A28]/15';
    case 'processing':
    case 'pending':
      return 'bg-[#9A7E64]/10 text-[#9A7E64] border-[#9A7E64]/20';
    case 'cancelled':
    case 'failed':
      return 'bg-red-50 text-red-600 border-red-100';
    default:
      return 'bg-[#F5F2EC] text-[#2C2A28]/60 border-[#2C2A28]/10';
  }
};

export default function FurnitureOrders({
  orders = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: FurnitureOrdersProps) {
  const { props } = usePage();
  const storeSettings = (props.storeSettings || {}) as any;
  const currencies = (props.currencies || []) as any[];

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
        theme="furniture-interior"
      >
        <main className="min-h-screen bg-white pb-24">

          {/* Breadcrumb */}
          <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
            <div className="container mx-auto px-6 lg:px-12">
              <nav className="flex items-center text-sm font-light">
                <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors">
                  Home
                </Link>
                <span className="mx-3 text-[#2C2A28]/30">/</span>
                <span className="text-[#2C2A28] font-light">My Orders</span>
              </nav>
            </div>
          </section>

          {/* Banner */}
          <section className="bg-[#2C2A28] py-12 lg:py-16">
            <div className="container mx-auto px-6 lg:px-12 text-center">
              <h1 className="text-3xl lg:text-5xl font-serif text-[#F5F2EC] mx-auto mb-4">
                My Orders
              </h1>
            </div>
          </section>

          {/* Orders List */}
          <section className="py-12 lg:py-20">
            <div className="container mx-auto px-6 lg:px-12 max-w-[1000px]">

              {orders.length > 0 ? (
                <div className="space-y-6">
                  {orders.map((order) => {
                    const orderStatus = order.status || 'Pending';

                    return (
                      <div
                        key={order.id}
                        className="rounded-[2rem] border border-[#2C2A28]/10 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
                      >
                        {/* Card Header */}
                        <div className="bg-[#F5F2EC]/40 border-b border-[#2C2A28]/5 px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="font-serif text-[#2C2A28] text-lg">Order #{order.id}</h3>
                            <span className={`rounded-full border px-3 py-1 text-xs font-medium ${getStatusColor(orderStatus)}`}>
                              {orderStatus}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm font-light text-[#2C2A28]/50">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-[#9A7E64] shrink-0" />
                              {formatDate(order.date)}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Package className="h-3.5 w-3.5 text-[#9A7E64] shrink-0" />
                              {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                            </span>
                          </div>
                        </div>

                        {/* Items Row */}
                        <div className="px-6 lg:px-8 py-5 border-b border-[#2C2A28]/5">
                          <div className="flex gap-4 overflow-x-auto pb-1 no-scrollbar">
                            {order.items.map((item) => (
                              <div key={item.id} className="flex-shrink-0 flex items-center gap-3 bg-[#F5F2EC]/30 border border-[#2C2A28]/5 rounded-2xl p-3 min-w-[200px] max-w-[220px]">
                                <div className="w-14 h-14 shrink-0 rounded-xl overflow-hidden bg-[#F5F2EC]">
                                  <img
                                    src={item.image ? getImageUrl(item.image) : ''}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.style.display = 'none';
                                      const parent = target.parentElement;
                                      if (parent) {
                                        parent.innerHTML = `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#F5F2EC;color:#9A7E64;font-size:20px;font-family:serif;">${item.name.charAt(0)}</div>`;
                                      }
                                    }}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-light text-[#2C2A28] text-sm truncate mb-0.5">{item.name}</p>
                                  <p className="text-xs text-[#2C2A28]/50 font-light">Qty: {item.quantity}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Card Footer */}
                        <div className="px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <div>
                            <p className="text-xs font-light text-[#2C2A28]/40 mb-0.5">Order Total</p>
                            <p className="text-xl font-serif text-[#2C2A28]">
                              {formatCurrency(order.total as any, storeSettings, currencies)}
                            </p>
                          </div>
                          <Link
                            href={generateStoreUrl('store.order-detail', store, { orderNumber: order.id })}
                            className="inline-flex items-center gap-2 rounded-full !bg-[#2C2A28] px-7 py-2.5 text-sm font-light text-white transition-colors hover:!bg-[#9A7E64] whitespace-nowrap"
                          >
                            View Details
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Empty State */
                <div className="rounded-[2.5rem] border border-[#2C2A28]/10 bg-white p-12 text-center shadow-sm">
                  <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#F5F2EC]">
                    <ShoppingBag className="h-9 w-9 text-[#9A7E64]" />
                  </div>
                  <h2 className="text-3xl font-serif text-[#2C2A28] mb-3">No orders yet</h2>
                  <p className="mx-auto mt-2 mb-8 max-w-md font-light text-[#2C2A28]/60 text-lg leading-relaxed">
                    Start browsing our furniture collection and your order history will appear here.
                  </p>
                  <Link
                    href={generateStoreUrl('store.products', store)}
                    className="inline-flex items-center justify-center gap-2 rounded-full !bg-[#2C2A28] px-10 py-4 font-light text-white transition-colors hover:!bg-[#9A7E64]"
                  >
                    Browse Furniture
                  </Link>
                </div>
              )}

            </div>
          </section>

        </main>
      </StoreLayout>
    </>
  );
}