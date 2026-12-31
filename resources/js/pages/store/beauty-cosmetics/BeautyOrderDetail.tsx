import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ArrowLeft, Calendar, CreditCard, Truck } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

type VariantData = Record<string, string | number | boolean | null> | string | null;

interface OrderItem {
  id: number;
  name: string;
  price: number | string;
  quantity: number;
  image?: string;
  variants?: VariantData;
}

interface AddressData {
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
  total: number | string;
  subtotal: number | string;
  discount: number | string;
  shipping: number | string;
  tax: number | string;
  items: OrderItem[];
  shipping_address: AddressData;
  payment_method: string;
  shipping_method: string;
}

interface BeautyOrderDetailProps {
  order: Order;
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

const getStatusClass = (status: string) => {
  switch ((status || '').toLowerCase()) {
    case 'delivered':
    case 'completed':
      return 'border-emerald-100 bg-emerald-50 text-emerald-700';
    case 'shipped':
      return 'border-blue-100 bg-blue-50 text-blue-700';
    case 'cancelled':
    case 'failed':
      return 'border-red-100 bg-red-50 text-red-700';
    default:
      return 'border-[var(--primary-light)] bg-[#FFFAFA] text-[var(--primary)]';
  }
};

const parseVariants = (variants?: VariantData) => {
  if (!variants) return {};
  if (typeof variants === 'string') {
    try {
      const parsed = JSON.parse(variants);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  return variants || {};
};

export default function BeautyOrderDetail({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BeautyOrderDetailProps) {
  const { props } = usePage() as any;
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];
  const status = order.status || 'Pending';

  const summaryRows = [
    { label: 'Subtotal', value: Number(order.subtotal || 0), show: true },
    { label: 'Discount', value: -Number(order.discount || 0), show: Number(order.discount || 0) > 0 },
    { label: 'Shipping', value: Number(order.shipping || 0), show: true },
    { label: 'Tax', value: Number(order.tax || 0), show: true },
  ];

  return (
    <>
      <Head title={`Order #${order.id} - ${store.name || 'Store'}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store.id}
        theme={store.theme || 'beauty-cosmetics'}
      >
        <main className="bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                <Link href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">
                  Home
                </Link>
                <span className="text-[var(--primary-light)]">/</span>
                <Link href={generateStoreUrl('store.my-orders', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">
                  My Orders
                </Link>
                <span className="text-[var(--primary-light)]">/</span>
                <span className="min-w-0 truncate font-semibold text-gray-900">Order #{order.id}</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
            <div className="container mx-auto px-4 lg:px-8">
              <Link
                href={generateStoreUrl('store.my-orders', store)}
                className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)] transition-colors hover:text-[var(--primary)]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Orders
              </Link>
              <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">Order Detail</h1>
            </div>
          </section>

          <section className="bg-white py-14 lg:py-16">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="mx-auto max-w-5xl">
                <div className="bg-white p-6 shadow-sm ring-1 ring-[var(--primary-light)] sm:p-8 lg:p-10">
                  <div className="border-b border-[var(--primary-light)] pb-8">
                    <div className="relative flex min-h-36 flex-col gap-6 md:block">
                      <div className="relative z-10 md:absolute md:left-0 md:top-0">
                        {store.logo && (
                          <div className="flex h-14 w-36 shrink-0 items-center justify-center">
                            <img src={getImageUrl(store.logo)} alt={store.name} className="max-h-full max-w-full object-contain" />
                          </div>
                        )}
                      </div>

                      <div className="flex min-h-14 w-full justify-center text-center md:absolute md:inset-x-0 md:top-0">
                        <div className="max-w-sm px-4">
                          <h2 className="font-serif text-2xl font-medium text-gray-900">{store.name || 'Store'}</h2>
                        </div>
                      </div>

                      <div className="relative z-10 text-left md:absolute md:right-0 md:top-0 md:min-w-[240px] md:text-right">
                        <h3 className="font-serif text-4xl font-medium text-gray-900">Invoice</h3>
                        <p className="mt-2 break-all text-sm font-semibold text-gray-900">Order #{order.id}</p>
                        <div className="mt-4 flex flex-col gap-2 md:items-end">
                          <span className={`inline-flex w-fit items-center rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] ${getStatusClass(status)}`}>
                            {status}
                          </span>
                          <div className="text-sm text-gray-500">
                            <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Invoice Date</span>
                            <span className="mt-1 block font-semibold text-gray-900">{formatDate(order.date)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="md:pt-24">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">Bill To</span>
                        <p className="mt-2 text-sm leading-7 text-gray-600">
                          <strong className="font-semibold text-gray-900">{order.shipping_address.name}</strong><br />
                          {order.shipping_address.street}<br />
                          {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}<br />
                          {order.shipping_address.country}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-5 border-b border-[var(--primary-light)] py-6 sm:grid-cols-3">
                    <div className="flex gap-3">
                      <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Order Date</span>
                        <span className="mt-1 block text-sm font-semibold text-gray-900">{formatDate(order.date)}</span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Shipping</span>
                        <span className="mt-1 block text-sm font-semibold text-gray-900">{order.shipping_method || '-'}</span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Payment</span>
                        <span className="mt-1 block text-sm font-semibold text-gray-900">{order.payment_method || '-'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="py-8">
                    <div className="mb-5 flex items-end justify-between gap-4">
                      <h3 className="font-serif text-2xl font-medium text-gray-900">Items</h3>
                      <span className="border-b border-[var(--primary-light)] pb-1 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
                        {order.items.length} Items
                      </span>
                    </div>

                    <div className="overflow-hidden border border-[var(--primary-light)]">
                      <div className="hidden grid-cols-[minmax(0,1fr)_90px_120px_120px] border-b border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400 md:grid">
                        <span>Item</span>
                        <span className="text-center">Qty</span>
                        <span className="text-right">Price</span>
                        <span className="text-right">Total</span>
                      </div>
                      {order.items.map((item) => {
                        const variants = parseVariants(item.variants);
                        const itemPrice = Number(item.price || 0);
                        const itemTotal = itemPrice * Number(item.quantity || 1);

                        return (
                          <div key={item.id} className="grid gap-4 border-b border-[var(--primary-light)] px-4 py-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_90px_120px_120px] md:items-center">
                            <div className="flex min-w-0 gap-4">
                              <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-[#FFFAFA]">
                                <img
                                  className="max-h-full max-w-full object-contain p-2"
                                  src={item.image ? getImageUrl(item.image) : 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=160&h=160&fit=crop&crop=center'}
                                  alt={item.name}
                                  onError={(event) => {
                                    (event.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=160&h=160&fit=crop&crop=center';
                                  }}
                                />
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-sm font-semibold text-gray-900">{item.name}</h4>
                                {Object.keys(variants).length > 0 && (
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {Object.entries(variants).map(([key, value]) => (
                                      <span key={key} className="rounded-full border border-[var(--primary-light)] bg-[#FFFAFA] px-2.5 py-1 text-[11px] font-semibold text-[var(--primary)]">
                                        {key}: {String(value)}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex justify-between text-sm md:block md:text-center">
                              <span className="font-bold uppercase tracking-[0.16em] text-gray-400 md:hidden">Qty</span>
                              <span className="font-semibold text-gray-900">{item.quantity}</span>
                            </div>
                            <div className="flex justify-between text-sm md:block md:text-right">
                              <span className="font-bold uppercase tracking-[0.16em] text-gray-400 md:hidden">Price</span>
                              <span className="font-semibold text-gray-900">{formatCurrency(itemPrice, storeSettings as any, currencies as any)}</span>
                            </div>
                            <div className="flex justify-between text-sm md:block md:text-right">
                              <span className="font-bold uppercase tracking-[0.16em] text-gray-400 md:hidden">Total</span>
                              <span className="font-bold text-[var(--primary)]">{formatCurrency(itemTotal, storeSettings as any, currencies as any)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end border-t border-[var(--primary-light)] pt-7">
                    <div className="w-full space-y-3 text-sm text-gray-600 sm:max-w-[340px]">
                      {summaryRows.map((row) => (
                        row.show && (
                          <div key={row.label} className={`flex justify-between gap-4 ${row.value < 0 ? 'text-[var(--primary)]' : ''}`}>
                            <span>{row.label}</span>
                            <span className="font-semibold text-gray-900">
                              {row.value < 0 ? '-' : ''}{formatCurrency(Math.abs(row.value), storeSettings as any, currencies as any)}
                            </span>
                          </div>
                        )
                      ))}
                      <div className="mt-5 border-t border-[var(--primary-light)] pt-5">
                        <div className="flex items-end justify-between gap-4">
                          <span className="text-sm font-bold uppercase tracking-[0.18em] text-gray-400">Total</span>
                          <span className="text-2xl font-bold text-[var(--primary)]">{formatCurrency(order.total, storeSettings as any, currencies as any)}</span>
                        </div>
                      </div>
                    </div>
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
