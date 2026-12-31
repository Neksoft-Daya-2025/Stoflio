import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Package, Truck, Clock, Shield, Eye, Search } from 'lucide-react';
import { formatCurrency } from '@/utils/currency-formatter';

interface WatchesOrdersProps {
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

export default function WatchesOrders({
  orders = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: WatchesOrdersProps) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const [searchTerm, setSearchTerm] = useState('');

  const normalizeStatus = (status?: string | null) => String(status || '').trim().toLowerCase().replace(/[\s-]+/g, '_');

  const getStatusLabel = (status?: string | null) => {
    const normalizedStatus = normalizeStatus(status);
    const statusLabels: Record<string, string> = {
      pending: 'Pending',
      confirmed: 'Confirmed',
      processing: 'Processing',
      shipped: 'Shipped',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      canceled: 'Cancelled',
      refunded: 'Refunded',
    };

    if (statusLabels[normalizedStatus]) {
      return statusLabels[normalizedStatus];
    }

    return status
      ? String(status).replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
      : 'Pending';
  };

  const getStatusColor = (status?: string | null) => {
    switch (normalizeStatus(status)) {
      case 'delivered':
        return 'border-[#0A192F] bg-[#0A192F] text-white';
      case 'shipped':
        return 'border-[#CAD5E2] bg-[#F0F4F8] text-[#0A192F]';
      case 'confirmed':
      case 'pending':
      case 'processing':
        return 'border-[#C39F6F] bg-[#C39F6F]/15 text-[#0A192F]';
      case 'cancelled':
      case 'canceled':
      case 'refunded':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'border-[#CAD5E2] bg-white text-[#475569]';
    }
  };

  const getStatusIcon = (status?: string | null) => {
    switch (normalizeStatus(status)) {
      case 'delivered':
        return <Shield className="h-4 w-4" />;
      case 'shipped':
        return <Truck className="h-4 w-4" />;
      case 'confirmed':
      case 'pending':
      case 'processing':
        return <Clock className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const filteredOrders = orders.filter(order => order.id.toLowerCase().includes(searchTerm.toLowerCase()));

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
        theme="watches"
      >
        <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
          <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
            <nav className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                Home
              </Link>
              <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
              </span>
              <span className="font-medium text-[#0A192F]">My Orders</span>
            </nav>
          </div>
        </section>

        <section className="bg-[#0A192F] py-16 text-white lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
              <div>
                <h1 className="font-serif text-5xl leading-tight tracking-tight text-[#C39F6F] md:text-6xl">My Orders</h1>
              </div>
              <div className="border-l border-[#C39F6F] pl-6">
                <span className="block font-serif text-4xl text-[#C39F6F]">{orders.length}</span>
                <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">
                  Order Records
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-14 lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-7xl">
              {orders.length > 0 ? (
                <>
                  <div className="mb-8 flex flex-col gap-5 border-b border-[#CAD5E2] pb-6 md:flex-row md:items-end md:justify-between">
                    <div>
                      <h2 className="font-serif text-3xl tracking-tight text-[#0A192F] sm:text-4xl">Purchase Records</h2>
                    </div>

                    <div className="relative w-full md:w-[340px]">
                      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                      <input
                        type="text"
                        placeholder="Search order number"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] py-3 pl-11 pr-4 text-sm text-[#0A192F] outline-none transition-colors duration-300 placeholder:text-[#64748B]/70 focus:border-[#C39F6F] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-sm border border-[#CAD5E2] bg-white shadow-[0_18px_46px_rgba(10,25,47,0.06)]">
                    {filteredOrders.map((order, index) => (
                      <article
                        key={order.id}
                        className={`group grid gap-5 p-5 transition-colors duration-300 hover:bg-[#F0F4F8]/60 sm:p-6 lg:grid-cols-[minmax(0,1fr)_180px_170px_150px] lg:items-center ${
                          index !== 0 ? 'border-t border-[#CAD5E2]' : ''
                        }`}
                      >
                        <div className="flex min-w-0 items-start gap-4">
                          <div className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] text-[#0A192F] transition-colors duration-300 group-hover:border-[#C39F6F] group-hover:text-[#C39F6F]">
                            <Package className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="mb-2 flex flex-wrap items-center gap-3">
                              <h3 className="truncate font-serif text-2xl text-[#0A192F] transition-colors duration-300 group-hover:text-[#C39F6F]">
                                Order #{order.id}
                              </h3>
                              <span className={`inline-flex w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-sm border px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] ${getStatusColor(order.status)}`}>
                                {getStatusIcon(order.status)}
                                {getStatusLabel(order.status)}
                              </span>
                            </div>
                            <p className="text-sm text-[#64748B]">
                              {new Date(order.date).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}
                            </p>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#64748B]">Items</p>
                          <p className="mt-2 font-serif text-2xl text-[#0A192F]">{order.items.length}</p>
                        </div>

                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#64748B]">Total</p>
                          <p className="mt-2 font-serif text-2xl text-[#C39F6F]">{formatCurrency(order.total, storeSettings as any, currencies as any)}</p>
                        </div>

                        <div className="lg:text-right">
                          <Link
                            href={generateStoreUrl('store.order-detail', store, { orderNumber: order.id })}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#0A192F] bg-[#0A192F] px-4 py-3 text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] sm:w-auto"
                          >
                            <Eye className="h-4 w-4" />
                            Details
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>

                  {filteredOrders.length === 0 && (
                    <div className="rounded-sm border border-[#CAD5E2] bg-white p-10 text-center shadow-[0_18px_46px_rgba(10,25,47,0.06)]">
                      <Package className="mx-auto mb-5 h-12 w-12 text-[#C39F6F]" />
                      <h3 className="font-serif text-3xl text-[#0A192F]">No orders found</h3>
                      <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#64748B]">
                        No orders match your current filters. Try adjusting your search criteria.
                      </p>
                      <button
                        onClick={() => {
                          setSearchTerm('');
                        }}
                        className="mt-6 rounded-sm border border-[#0A192F] bg-[#0A192F] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F]"
                      >
                        Clear Filters
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="mx-auto max-w-xl rounded-sm border border-[#CAD5E2] bg-white p-10 text-center shadow-[0_18px_46px_rgba(10,25,47,0.06)]">
                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F]">
                    <Package className="h-8 w-8" />
                  </div>
                  <h2 className="font-serif text-3xl text-[#0A192F]">No Orders Yet</h2>
                  <p className="mt-3 text-sm leading-7 text-[#64748B]">
                    Start exploring our watch collection to place your first order.
                  </p>
                  <Link
                    href={generateStoreUrl('store.products', store)}
                    className="mt-7 inline-flex items-center justify-center rounded-sm border border-[#0A192F] bg-[#0A192F] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F]"
                  >
                    Explore Timepieces
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      </StoreLayout>
    </>
  );
}
