import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Calendar, CreditCard, Eye, Package, Truck } from 'lucide-react';
import { formatCurrency } from '@/utils/currency-formatter';

interface BeautyOrdersProps {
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

export default function BeautyOrders({
  orders = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BeautyOrdersProps) {
  const { props } = usePage() as any;
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  const getStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
      case 'completed':
        return 'border-emerald-100 bg-emerald-50 text-emerald-700';
      case 'shipped':
        return 'border-blue-100 bg-blue-50 text-blue-700';
      case 'cancelled':
        return 'border-red-100 bg-red-50 text-red-700';
      default:
        return 'border-[var(--primary-light)] bg-[#FFFAFA] text-[var(--primary)]';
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
        theme={store.theme}
      >
        <main className="bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Link href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">
                  Home
                </Link>
                <span className="text-[var(--primary-light)]">/</span>
                <span className="font-semibold text-gray-900">My Orders</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
            <div className="container mx-auto px-4 lg:px-8">
              <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">My Orders</h1>
            </div>
          </section>

          <section className="py-14 lg:py-16">
            <div className="container mx-auto px-4 lg:px-8">
              {orders.length > 0 ? (
                <div className="mx-auto max-w-6xl">
                  <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="font-serif text-3xl font-medium text-gray-900">Beauty Order History</h2>
                      <p className="mt-2 text-sm text-gray-500">Review your recent purchases and open each order for item details.</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="font-serif text-4xl leading-none text-[var(--primary)]">{orders.length}</span>
                      <span className="ml-2 border-b border-[var(--primary-light)] pb-1 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">Orders</span>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {orders.map((order) => (
                      <article key={order.id} className="rounded-2xl border border-[var(--primary-light)] bg-white p-5 shadow-sm transition-colors hover:border-[var(--primary-light)] sm:p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">Order Number</span>
                            <h3 className="mt-1 break-all font-serif text-2xl font-medium text-gray-900">#{order.id}</h3>
                          </div>
                          <span className={`inline-flex w-fit shrink-0 items-center rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] sm:ml-auto ${getStatusClass(order.status)}`}>
                            {order.status}
                          </span>
                        </div>

                        <div className="mt-5 grid gap-6 border-t border-[var(--primary-light)] pt-5 lg:grid-cols-[minmax(0,1fr)_180px] lg:items-end">
                          <div className="grid gap-4 sm:grid-cols-3">
                            <div className="flex gap-3">
                              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                              <div>
                                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Order Date</span>
                                <span className="mt-1 block text-sm font-semibold text-gray-900">{formatDate(order.date)}</span>
                              </div>
                            </div>
                            <div className="flex gap-3">
                              <Package className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                              <div>
                                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Items</span>
                                <span className="mt-1 block text-sm font-semibold text-gray-900">{order.items.length}</span>
                              </div>
                            </div>
                            <div className="flex gap-3">
                              <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                              <div>
                                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Total</span>
                                <span className="mt-1 block text-sm font-semibold text-gray-900">{formatCurrency(order.total, storeSettings as any, currencies as any)}</span>
                              </div>
                            </div>
                          </div>

                          <Link
                            href={generateStoreUrl('store.order-detail', store, { orderNumber: order.id })}
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 py-3 text-sm uppercase tracking-widest font-bold text-white transition-colors hover:bg-[var(--primary)]"
                          >
                            View Details
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-3xl rounded-2xl border border-[var(--primary-light)] bg-[#FFFAFA] px-6 py-20 text-center">
                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-lg border border-[var(--primary-light)] bg-white text-[var(--primary)]">
                    <Truck className="h-7 w-7" />
                  </div>
                  <h2 className="font-serif text-3xl font-medium text-gray-900">No Orders Yet</h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
                    Your beauty orders will appear here after checkout.
                  </p>
                  <Link
                    href={generateStoreUrl('store.products', store)}
                    className="mt-8 inline-flex items-center justify-center rounded-lg bg-[var(--primary)] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[var(--primary)]"
                  >
                    Start Shopping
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
