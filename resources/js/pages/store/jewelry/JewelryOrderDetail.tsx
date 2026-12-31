import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ArrowLeft, Calendar, CreditCard, MapPin, Truck } from 'lucide-react';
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

interface JewelryOrderDetailProps {
  order: Order;
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customer?: any;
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

const getStatusClass = (status: string) => {
  switch ((status || '').toLowerCase()) {
    case 'delivered':
    case 'completed':
      return 'border-[#0D3830]/20 bg-[#0D3830] text-[#EAE0CB]';
    case 'shipped':
      return 'border-[#0D3830]/20 bg-[#EAE0CB] text-[#0D3830]';
    case 'cancelled':
    case 'failed':
      return 'border-red-100 bg-red-50 text-red-700';
    default:
      return 'border-[#0D3830]/15 bg-white text-[#0D3830]';
  }
};

export default function JewelryOrderDetail({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: JewelryOrderDetailProps) {
  const { props } = usePage() as any;
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];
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
        theme={store.theme}
      >
        <main className="bg-white">
          <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
                <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">
                  Home
                </Link>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                <Link href={generateStoreUrl('store.my-orders', store)} className="font-semibold transition-colors hover:text-[#0D3830]">
                  My Orders
                </Link>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                <span className="min-w-0 truncate font-semibold text-[#0D3830]">Order #{order.id}</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="grid gap-7 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
                <div>
                  <Link
                    href={generateStoreUrl('store.my-orders', store)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#EAE0CB]/80 transition-colors hover:text-[#EAE0CB]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Orders
                  </Link>
                </div>
                <div className="text-center">
                  <h1 className="font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">Order Detail</h1>
                </div>
                <div className="flex justify-center lg:justify-end">
                  <div className="border-l border-[#EAE0CB]/25 pl-5 text-left">
                    <span className="block max-w-[260px] break-all font-serif text-xl leading-snug text-[#EAE0CB]">#{order.id}</span>
                    <span className="mt-1 block text-sm font-semibold text-[#EAE0CB]/65">Invoice Reference</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="py-14 lg:py-20">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="mx-auto max-w-6xl">
                <div className="border border-[#0D3830]/15 bg-white">
                  <div className="border-b border-[#0D3830]/10 p-6 md:p-8 lg:p-10">
                    <div className="relative grid gap-8 lg:grid-cols-[1fr_auto_1fr] lg:items-start">
                      <div>
                        {store.logo && (
                          <div className="flex h-14 w-40 items-center justify-start">
                            <img src={getImageUrl(store.logo)} alt={store.name} className="max-h-full max-w-full object-contain" />
                          </div>
                        )}
                        <div className="mt-7">
                          <span className="text-sm font-semibold text-[#0D3830]/50">Bill To</span>
                          <p className="mt-2 text-sm leading-7 text-[#0D3830]/70">
                            <strong className="font-semibold text-[#0D3830]">{order.shipping_address?.name || '-'}</strong><br />
                            {order.shipping_address?.street || '-'}<br />
                            {order.shipping_address?.city || '-'}, {order.shipping_address?.state || '-'} {order.shipping_address?.zip || ''}<br />
                            {order.shipping_address?.country || '-'}
                          </p>
                        </div>
                      </div>

                      <div className="text-left lg:text-center">
                        <h2 className="font-serif text-3xl text-[#0D3830]">{store.name || 'Store'}</h2>
                        <p className="mt-2 text-sm font-semibold text-[#0D3830]/55">Jewelry invoice</p>
                      </div>

                      <div className="text-left lg:text-right">
                        <h3 className="font-serif text-4xl text-[#0D3830]">Invoice</h3>
                        <p className="mt-3 break-all text-sm font-semibold text-[#0D3830]">Order #{order.id}</p>
                        <div className="mt-5 flex flex-wrap gap-3 lg:justify-end">
                          <span className={`inline-flex border px-3 py-1.5 text-sm font-semibold ${getStatusClass(status)}`}>
                            {status}
                          </span>
                          <span className="inline-flex border border-[#0D3830]/15 bg-[#F8F5EF] px-3 py-1.5 text-sm font-semibold text-[#0D3830]">
                            {formatDate(order.date)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid border-b border-[#0D3830]/10 sm:grid-cols-3">
                    <div className="flex gap-3 border-b border-[#0D3830]/10 p-5 sm:border-b-0 sm:border-r md:p-6">
                      <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#0D3830]" />
                      <div>
                        <span className="block text-sm font-semibold text-[#0D3830]/50">Order Date</span>
                        <span className="mt-1 block text-sm font-semibold text-[#0D3830]">{formatDate(order.date)}</span>
                      </div>
                    </div>
                    <div className="flex gap-3 border-b border-[#0D3830]/10 p-5 sm:border-b-0 sm:border-r md:p-6">
                      <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#0D3830]" />
                      <div>
                        <span className="block text-sm font-semibold text-[#0D3830]/50">Shipping</span>
                        <span className="mt-1 block text-sm font-semibold text-[#0D3830]">{order.shipping_method || '-'}</span>
                      </div>
                    </div>
                    <div className="flex gap-3 p-5 md:p-6">
                      <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[#0D3830]" />
                      <div>
                        <span className="block text-sm font-semibold text-[#0D3830]/50">Payment</span>
                        <span className="mt-1 block text-sm font-semibold text-[#0D3830]">{order.payment_method || '-'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-0 lg:grid-cols-[1fr_340px]">
                    <div className="p-6 md:p-8 lg:p-10">
                      <div className="mb-5 flex items-end justify-between gap-4">
                        <div>
                          <h3 className="font-serif text-3xl text-[#0D3830]">Items</h3>
                          <p className="mt-1 text-sm text-[#0D3830]/55">Products included in this invoice.</p>
                        </div>
                        <span className="border-b border-[#0D3830]/20 pb-1 text-sm font-semibold text-[#0D3830]/55">
                          {(order.items || []).length} {(order.items || []).length === 1 ? 'Item' : 'Items'}
                        </span>
                      </div>

                      <div className="border border-[#0D3830]/12">
                        <div className="hidden border-b border-[#0D3830]/10 bg-[#F8F5EF] px-4 py-3 text-sm font-semibold text-[#0D3830]/55 lg:grid lg:grid-cols-[minmax(0,1fr)_80px_110px_120px]">
                          <span>Item</span>
                          <span className="text-center">Qty</span>
                          <span className="text-right">Price</span>
                          <span className="text-right">Total</span>
                        </div>

                        {(order.items || []).map((item) => {
                          const variants = parseVariants(item.variants);
                          const itemTotal = Number(item.price || 0) * Number(item.quantity || 0);

                          return (
                            <div key={item.id} className="grid gap-4 border-b border-[#0D3830]/10 px-4 py-5 last:border-b-0 lg:grid-cols-[minmax(0,1fr)_80px_110px_120px] lg:items-center">
                              <div className="flex min-w-0 gap-4">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-[#F8F5EF]">
                                  <img
                                    src={item.image ? getImageUrl(item.image) : `https://placehold.co/300x300/EAE0CB/0D3830?text=${encodeURIComponent(item.name)}`}
                                    alt={item.name}
                                    className="h-full w-full object-contain p-2"
                                    onError={(event) => {
                                      (event.target as HTMLImageElement).src = `https://placehold.co/300x300/EAE0CB/0D3830?text=${encodeURIComponent(item.name)}`;
                                    }}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="font-semibold text-[#0D3830]">{item.name}</h4>
                                  {Object.keys(variants).length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-2">
                                      {Object.entries(variants).map(([key, value]) => (
                                        <span key={key} className="border border-[#0D3830]/15 bg-[#EAE0CB]/70 px-2 py-1 text-xs font-semibold text-[#0D3830]">
                                          {key}: {String(value)}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="grid grid-cols-3 gap-3 border-t border-[#0D3830]/10 pt-4 lg:contents lg:border-t-0 lg:pt-0">
                                <div className="text-sm font-semibold text-[#0D3830] lg:text-center">
                                  <span className="block text-xs font-semibold text-[#0D3830]/45 lg:hidden">Qty</span>
                                  {item.quantity}
                                </div>
                                <div className="text-sm font-semibold text-[#0D3830] lg:text-right">
                                  <span className="block text-xs font-semibold text-[#0D3830]/45 lg:hidden">Price</span>
                                  {formatCurrency(item.price || 0, storeSettings as any, currencies as any)}
                                </div>
                                <div className="text-sm font-semibold text-[#0D3830] lg:text-right">
                                  <span className="block text-xs font-semibold text-[#0D3830]/45 lg:hidden">Total</span>
                                  {formatCurrency(itemTotal, storeSettings as any, currencies as any)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <aside className="border-t border-[#0D3830]/10 bg-[#F8F5EF] p-6 md:p-8 lg:border-l lg:border-t-0 lg:p-10">
                      <div className="sticky top-6 mt-12">
                        <h3 className="font-serif text-3xl text-[#0D3830]">Summary</h3>
                        <div className="mt-6 space-y-4">
                          {summaryRows.filter((row) => row.show).map((row) => (
                            <div key={row.label} className="flex justify-between gap-4 text-sm text-[#0D3830]/70">
                              <span>{row.label}</span>
                              <span className="font-semibold text-[#0D3830]">
                                {row.value < 0 ? '-' : ''}{formatCurrency(Math.abs(row.value), storeSettings as any, currencies as any)}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-7 border-t border-[#0D3830]/15 pt-6">
                          <div className="flex items-end justify-between gap-4">
                            <span className="text-base font-semibold text-[#0D3830]/60">Total</span>
                            <span className="font-serif text-3xl text-[#0D3830]">
                              {formatCurrency(order.total || 0, storeSettings as any, currencies as any)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </aside>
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
