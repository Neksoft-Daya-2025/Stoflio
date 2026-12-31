import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Calendar, Clock, Eye, Package, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '@/utils/currency-formatter';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface Order {
  id: string;
  date: string;
  status: string;
  total: number;
  items: OrderItem[];
}

interface JewelryOrdersProps {
  orders: Order[];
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

export default function JewelryOrders({
  orders = [],
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  customPages = [],
}: JewelryOrdersProps) {
  const { props } = usePage() as any;
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <>
      <Head title={`My Orders - ${store.name}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        storeId={store.id}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        userName={userName}
        customPages={customPages}
        storeContent={storeContent}
        theme={store.theme}
      >
        <div className="bg-white">
          <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
                <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">
                  Home
                </Link>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                <span className="font-semibold text-[#0D3830]">My Orders</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="grid gap-7 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
                <div className="hidden lg:block" />
                <div className="text-center">
                  <h1 className="font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">My Orders</h1>
                </div>
                <div className="flex justify-center lg:justify-end">
                  <div className="border-l border-[#EAE0CB]/25 pl-5 text-left">
                    <span className="block font-serif text-3xl text-[#EAE0CB]">{orders.length}</span>
                    <span className="mt-1 block text-sm font-semibold text-[#EAE0CB]/65">{orders.length === 1 ? 'Order' : 'Orders'}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <main className="py-14 lg:py-20">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="mx-auto max-w-6xl">
                {orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <article key={order.id} className="border border-[#0D3830]/15 bg-white p-5 transition-colors hover:border-[#0D3830]/45 md:p-6">
                        <div className="flex flex-col gap-3 border-b border-[#0D3830]/10 pb-5 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <span className="text-sm font-semibold text-[#0D3830]/50">Order Number</span>
                            <h3 className="mt-1 break-all font-serif text-2xl text-[#0D3830]">#{order.id}</h3>
                          </div>
                          <span className="w-fit border border-[#0D3830]/20 bg-[#EAE0CB] px-3 py-1 text-sm font-semibold text-[#0D3830]">
                            {order.status}
                          </span>
                        </div>

                        <div className="grid gap-4 pt-5 sm:grid-cols-3">
                          <div className="flex gap-3">
                            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#0D3830]" />
                            <div>
                              <span className="block text-sm font-semibold text-[#0D3830]/50">Date</span>
                              <span className="mt-1 block text-sm font-semibold text-[#0D3830]">{formatDate(order.date)}</span>
                            </div>
                          </div>
                          <div className="flex gap-3">
                            <Package className="mt-0.5 h-4 w-4 shrink-0 text-[#0D3830]" />
                            <div>
                              <span className="block text-sm font-semibold text-[#0D3830]/50">Items</span>
                              <span className="mt-1 block text-sm font-semibold text-[#0D3830]">{order.items?.length || 0}</span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                              <span className="block text-sm font-semibold text-[#0D3830]/50">Total</span>
                              <span className="mt-1 block text-sm font-semibold text-[#0D3830]">
                                {formatCurrency(order.total, storeSettings as any, currencies as any)}
                              </span>
                            </div>
                            <Link
                              href={generateStoreUrl('store.order-detail', store, { orderNumber: order.id })}
                              target="_blank"
                              className="inline-flex items-center justify-center border border-[#0D3830] bg-[#0D3830] px-5 py-3 text-sm font-semibold text-[#EAE0CB] transition-colors hover:bg-[#082A25]"
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="border border-[#0D3830]/15 bg-[#F8F5EF] px-6 py-14 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center border border-[#0D3830]/20 bg-white text-[#0D3830]">
                      <ShoppingBag className="h-7 w-7" />
                    </div>
                    <h3 className="mt-6 font-serif text-3xl text-[#0D3830]">No Orders Yet</h3>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#0D3830]/60">
                      Your order registry will appear here after your first jewelry purchase.
                    </p>
                    <Link
                      href={generateStoreUrl('store.products', store)}
                      className="mt-7 inline-flex items-center justify-center border border-[#0D3830] bg-[#0D3830] px-7 py-3 text-sm font-semibold text-[#EAE0CB] transition-colors hover:bg-[#082A25]"
                    >
                      Browse Jewelry
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </StoreLayout>
    </>
  );
}
