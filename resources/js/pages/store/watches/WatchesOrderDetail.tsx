import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ArrowLeft, Calendar, CreditCard, MapPin, Package, Shield, Truck, Clock } from 'lucide-react';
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

interface WatchesOrderDetailProps {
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

const normalizeStatus = (status?: string | null) => String(status || '').trim().toLowerCase().replace(/[\s-]+/g, '_');

const getStatusLabel = (status?: string | null) => {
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
  const normalizedStatus = normalizeStatus(status);

  if (statusLabels[normalizedStatus]) {
    return statusLabels[normalizedStatus];
  }

  return status ? String(status).replace(/[_-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()) : 'Pending';
};

const getStatusClass = (status?: string | null) => {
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
      return 'border-red-100 bg-red-50 text-red-700';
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
    default:
      return <Clock className="h-4 w-4" />;
  }
};

export default function WatchesOrderDetail({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: WatchesOrderDetailProps) {
  const { props } = usePage() as any;
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];
  const status = getStatusLabel(order.status);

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
        theme="watches"
      >
        <main className="bg-white">
          <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
            <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
              <nav className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
                <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                  Home
                </Link>
                <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                  <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]" />
                </span>
                <Link href={generateStoreUrl('store.my-orders', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                  My Orders
                </Link>
                <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                  <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]" />
                </span>
                <span className="min-w-0 truncate font-medium text-[#0A192F]">Order #{order.id}</span>
              </nav>
            </div>
          </section>

          <section className="bg-[#0A192F] py-16 text-white lg:py-20">
            <div className="container mx-auto px-4 sm:px-8 lg:px-12">
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
                <div>
                  <Link
                    href={generateStoreUrl('store.my-orders', store)}
                    className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#B8C2CF] transition-colors duration-300 hover:text-[#C39F6F]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Orders
                  </Link>
                  <h1 className="font-serif text-5xl leading-tight tracking-tight text-[#C39F6F] md:text-6xl">Order Detail</h1>
                </div>
                <div className="border-l border-[#C39F6F] pl-6">
                  <span className="block break-all font-serif text-2xl leading-tight text-[#C39F6F]">#{order.id}</span>
                  <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">Invoice Reference</span>
                </div>
              </div>
            </div>
          </section>

          <section className="py-14 lg:py-20">
            <div className="container mx-auto px-4 sm:px-8 lg:px-12">
              <div className="mx-auto max-w-6xl">
                <div className="overflow-hidden rounded-sm border border-[#CAD5E2] bg-white shadow-[0_24px_70px_rgba(10,25,47,0.08)]">
                  <div className="border-b border-[#CAD5E2]">
                    <div className="p-6 sm:p-8 lg:p-10">
                      <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
                        <div>
                          {store.logo ? (
                            <div className="mb-6 flex h-14 w-40 items-center justify-start">
                              <img src={getImageUrl(store.logo)} alt={store.name || 'Store'} className="max-h-full max-w-full object-contain" />
                            </div>
                          ) : null}
                          <h3 className="mb-6 font-serif text-2xl leading-tight text-[#0A192F]">{store.name || 'Store'}</h3>
                          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#64748B]">Bill To</span>
                          <p className="mt-3 text-sm leading-7 text-[#475569]">
                            <strong className="font-semibold text-[#0A192F]">{order.shipping_address?.name || '-'}</strong>
                            <br />
                            {order.shipping_address?.street || '-'}
                            <br />
                            {order.shipping_address?.city || '-'}, {order.shipping_address?.state || '-'} {order.shipping_address?.zip || ''}
                            <br />
                            {order.shipping_address?.country || '-'}
                          </p>
                        </div>

                        <div className="text-left md:text-right">
                          <h2 className="font-serif text-4xl leading-none text-[#0A192F]">Invoice</h2>
                          <p className="mt-3 max-w-xs break-all text-sm font-semibold text-[#0A192F]">Order #{order.id}</p>
                          <div className="mt-5 flex flex-wrap gap-3 md:justify-end">
                            <span className={`inline-flex w-fit items-center gap-2 rounded-sm border px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] ${getStatusClass(order.status)}`}>
                              {getStatusIcon(order.status)}
                              {status}
                            </span>
                            <span className="inline-flex w-fit rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] text-[#0A192F]">
                              {formatDate(order.date)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid border-b border-[#CAD5E2] sm:grid-cols-3">
                    {[
                      { icon: Calendar, label: 'Order Date', value: formatDate(order.date) },
                      { icon: Truck, label: 'Delivery Method', value: order.shipping_method || '-' },
                      { icon: CreditCard, label: 'Payment Method', value: order.payment_method || '-' },
                    ].map(({ icon: Icon, label, value }) => (
                      <div key={label} className="flex gap-3 border-b border-[#CAD5E2] p-5 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 md:p-6">
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#C39F6F]" />
                        <div>
                          <span className="block text-xs font-bold uppercase tracking-[0.18em] text-[#64748B]">{label}</span>
                          <span className="mt-2 block text-sm font-semibold text-[#0A192F]">{value}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-6 sm:p-8 lg:p-10">
                    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h3 className="mt-2 font-serif text-3xl text-[#0A192F]">Order Items</h3>
                      </div>
                      <span className="w-fit border-b border-[#C39F6F] pb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#64748B]">
                        {(order.items || []).length} {(order.items || []).length === 1 ? 'Item' : 'Items'}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {(order.items || []).map((item) => {
                        const variants = parseVariants(item.variants);
                        const itemPrice = Number(item.price || 0);
                        const itemQuantity = Number(item.quantity || 1);
                        const itemTotal = itemPrice * itemQuantity;

                        return (
                          <article
                            key={item.id}
                            className="grid gap-5 rounded-sm border border-[#CAD5E2] bg-white p-4 transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#F0F4F8]/45 md:grid-cols-[minmax(0,1fr)_100px_140px] md:items-center"
                          >
                            <div className="flex min-w-0 gap-4">
                              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-sm border border-[#CAD5E2] bg-[#F0F4F8]">
                                <img
                                  className="max-h-full max-w-full object-contain p-2"
                                  src={item.image ? getImageUrl(item.image) : `https://placehold.co/160x160?text=${encodeURIComponent(item.name)}`}
                                  alt={item.name}
                                  onError={(event) => {
                                    (event.target as HTMLImageElement).src = `https://placehold.co/160x160?text=${encodeURIComponent(item.name)}`;
                                  }}
                                />
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-serif text-xl leading-snug text-[#0A192F]">{item.name}</h4>
                                {Object.keys(variants).length > 0 && (
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {Object.entries(variants).map(([key, value]) => (
                                      <span
                                        key={key}
                                        className="inline-flex rounded-sm border border-[#C39F6F]/35 bg-[#C39F6F]/10 px-2 py-1 text-[11px] font-semibold text-[#0A192F]"
                                      >
                                        {key}: {String(value)}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                <p className="mt-3 text-sm text-[#64748B]">
                                  {formatCurrency(itemPrice, storeSettings as any, currencies as any)} × {itemQuantity}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-[#CAD5E2] pt-4 md:block md:border-t-0 md:pt-0 md:text-center">
                              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#64748B] md:block">Qty</span>
                              <span className="font-serif text-2xl text-[#0A192F] md:mt-2 md:block">{itemQuantity}</span>
                            </div>

                            <div className="flex items-center justify-between border-t border-[#CAD5E2] pt-4 md:block md:border-t-0 md:pt-0 md:text-right">
                              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#64748B] md:block">Total</span>
                              <span className="font-serif text-2xl text-[#C39F6F] md:mt-2 md:block">
                                {formatCurrency(itemTotal, storeSettings as any, currencies as any)}
                              </span>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid border-t border-[#CAD5E2] bg-[#F0F4F8] lg:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="p-6 sm:p-8 lg:p-10">
                      <div className="flex gap-4">
                        <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#C39F6F]" />
                        <div>
                          <h3 className="font-serif text-2xl text-[#0A192F]">Shipping Address</h3>
                          <p className="mt-3 text-sm leading-7 text-[#475569]">
                            <strong className="font-semibold text-[#0A192F]">{order.shipping_address?.name || '-'}</strong>
                            <br />
                            {order.shipping_address?.street || '-'}
                            <br />
                            {order.shipping_address?.city || '-'}, {order.shipping_address?.state || '-'} {order.shipping_address?.zip || ''}
                            <br />
                            {order.shipping_address?.country || '-'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <aside className="border-t border-[#CAD5E2] bg-[#0A192F] p-6 text-white sm:p-8 lg:border-l lg:border-t-0 lg:p-10">
                      <h3 className="font-serif text-3xl text-[#C39F6F]">Invoice Summary</h3>
                      <div className="mt-7 space-y-4">
                        {summaryRows
                          .filter((row) => row.show)
                          .map((row) => (
                            <div key={row.label} className="flex items-center justify-between gap-5 text-sm text-[#B8C2CF]">
                              <span>{row.label}</span>
                              <span className={row.value < 0 ? 'font-semibold text-[#C39F6F]' : 'font-semibold text-white'}>
                                {row.value < 0 ? '-' : ''}
                                {formatCurrency(Math.abs(row.value), storeSettings as any, currencies as any)}
                              </span>
                            </div>
                          ))}
                      </div>
                      <div className="mt-7 border-t border-white/15 pt-6">
                        <div className="flex items-end justify-between gap-5">
                          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">Total</span>
                          <span className="font-serif text-4xl text-[#C39F6F]">{formatCurrency(order.total, storeSettings as any, currencies as any)}</span>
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
