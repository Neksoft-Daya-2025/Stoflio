import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Package, Truck, Check, MapPin, CreditCard, ArrowLeft } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  cover_image?: string;
  product?: any;
  variant_name?: string;
  variants?: any;
}

interface Order {
  id: string;
  date: string;
  status: string;
  total: number;
  subtotal?: number;
  discount?: number;
  shipping?: number;
  tax?: number;
  items: OrderItem[];
  shipping_address: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  payment_method: string;
  shipping_method: string;
}

interface PerfumeOrderDetailProps {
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

export default function PerfumeOrderDetail({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customer = null,
  customPages = [],
}: PerfumeOrderDetailProps) {
  const { props } = usePage<any>();
  const storeSettings = (props.storeSettings || {}) as any;
  const currencies = (props.currencies || []) as any[];

  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderVariants = (item: any) => {
    let variants = null;
    if (item.variants) {
      if (typeof item.variants === 'object' && item.variants !== null) {
        variants = item.variants;
      } else if (typeof item.variants === 'string') {
        try { variants = JSON.parse(item.variants); } catch (e) { variants = null; }
      }
    }
    if (!variants || typeof variants !== 'object' || Object.keys(variants).length === 0) {
      return item.variant_name && item.variant_name !== 'default' ? (
        <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--primary)]/70">{item.variant_name}</span>
      ) : null;
    }
    return (
      <div className="flex flex-wrap gap-2 mt-1">
        {Object.entries(variants).map(([key, value]: [string, any]) => (
          <span key={key} className="text-[10px] text-gray-500 font-light">{key}: {value}</span>
        ))}
      </div>
    );
  };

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

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
      case 'completed':
        return <Check className="h-3.5 w-3.5" />;
      case 'shipped':
        return <Truck className="h-3.5 w-3.5" />;
      default:
        return <Package className="h-3.5 w-3.5" />;
    }
  };

  return (
    <>
      <Head title={`Order #${order.id} - ${store.name}`} />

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
        <main className="min-h-screen bg-white pb-24" style={{ '--primary': primaryColor } as any}>

          {/* Breadcrumb */}
          <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <nav className="flex items-center text-sm font-light min-w-0">
                  <Link href={generateStoreUrl('store.home', store)} className="text-gray-600 hover:text-[var(--primary)] transition-colors shrink-0">
                    Home
                  </Link>
                  <span className="mx-3 text-gray-400 shrink-0">/</span>
                  <Link href={generateStoreUrl('store.my-orders', store)} className="text-gray-600 hover:text-[var(--primary)] transition-colors shrink-0">
                    My Orders
                  </Link>
                  <span className="mx-3 text-gray-400 shrink-0">/</span>
                  <span className="text-[var(--primary)] font-medium truncate min-w-0">Order #{order.id}</span>
                </nav>
              </div>
            </div>
          </section>

          {/* Banner */}
          <section className="bg-[var(--primary)] py-16 lg:py-20">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                {/* Back to Orders — above title on mobile */}
                <div className="mb-6 lg:hidden">
                  <Link
                    href={generateStoreUrl('store.my-orders', store)}
                    className="inline-flex items-center gap-2 text-sm font-light text-[#F5EDE6]/70 hover:text-[#F5EDE6] transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Orders
                  </Link>
                </div>
                <div className="relative flex items-center justify-center">
                  {/* Back to Orders — left on desktop */}
                  <div className="hidden lg:flex absolute left-0 pr-6">
                    <Link
                      href={generateStoreUrl('store.my-orders', store)}
                      className="inline-flex items-center gap-2 text-sm font-light text-[#F5EDE6]/70 hover:text-[#F5EDE6] transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back to Orders
                    </Link>
                  </div>
                  {/* Centered Title */}
                  <h1 className="text-4xl lg:text-5xl font-serif text-[#F5EDE6] text-center">Order Details</h1>
                  {/* Order number — right aligned on desktop */}
                  <div className="hidden lg:flex absolute right-0 pl-6">
                    <div>
                      <span className="block break-all font-serif text-2xl leading-tight text-[#F5EDE6]">#{order.id}</span>
                      <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#F5EDE6]/60">Order Number</span>
                    </div>
                  </div>
                </div>
                {/* Order number below title on mobile */}
                <div className="lg:hidden mt-6 text-center">
                  <span className="font-serif text-xl text-[#F5EDE6]">#{order.id}</span>
                  <span className="mt-1 block text-xs font-bold uppercase tracking-[0.2em] text-[#F5EDE6]/60">Order Number</span>
                </div>
              </div>
            </div>
          </section>

          {/* Main Content */}
          <section className="pt-10 lg:pt-16">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">

                {/* Invoice Document */}
                <div className="border border-gray-100 rounded-sm overflow-hidden shadow-sm">

                  {/* Invoice Header */}
                  <div className="border-b border-gray-100 bg-white p-6 sm:p-10 lg:p-12">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,auto)] lg:items-start">
                      <div>
                        {store.logo && (
                          <div className="mb-6 flex h-12 max-w-[180px] items-center">
                            <img
                              src={getImageUrl(store.logo)}
                              alt={store.name || 'Store'}
                              className="max-h-12 w-auto object-contain"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                          </div>
                        )}
                        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">Invoice Issued By</p>
                        <h2 className="mt-2 text-2xl font-serif text-[#1A1A1A]">{store.name || 'Store'}</h2>
                      </div>

                      <div>
                        <div className="mb-6 text-left lg:text-right">
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">Invoice</p>
                          <h3 className="mt-2 text-2xl sm:text-3xl font-serif text-[#1A1A1A] break-words">Order #{order.id}</h3>
                        </div>
                        <div className="border border-gray-100 rounded-sm overflow-hidden text-sm">
                          <div className="flex justify-between gap-4 border-b border-gray-100 px-5 py-3">
                            <span className="text-gray-500 font-light">Invoice Date</span>
                            <span className="text-right font-medium text-[#1A1A1A]">{formatDate(order.date)}</span>
                          </div>
                          <div className="flex items-center justify-between gap-4 border-b border-gray-100 px-5 py-3">
                            <span className="text-gray-500 font-light">Order Status</span>
                            <span className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${getStatusColor(order.status)}`}>
                              {getStatusIcon(order.status)}
                              {order.status}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 px-5 py-3 bg-[#F5EDE6]/30">
                            <span className="text-gray-500 font-light">Amount Due</span>
                            <span className="text-right text-lg font-serif text-[var(--primary)]">
                              {formatCurrency(parseFloat(String(order.total)) as any, storeSettings, currencies)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Ship To & Payment */}
                  <div className="grid grid-cols-1 border-b border-gray-100 lg:grid-cols-2">
                    <div className="border-b border-gray-100 p-6 sm:p-10 lg:p-12 lg:border-r lg:border-b-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-5">Ship To</p>
                      <address className="not-italic space-y-1 text-sm font-light leading-relaxed text-gray-600">
                        <p className="font-medium text-[#1A1A1A] text-base mb-1">{order.shipping_address.name}</p>
                        <p>{order.shipping_address.street}</p>
                        <p>{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}</p>
                        <p>{order.shipping_address.country}</p>
                      </address>
                    </div>
                    <div className="p-6 sm:p-10 lg:p-12">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-5">Payment & Shipping</p>
                      <div className="space-y-4 text-sm font-light">
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-gray-500">Payment Method</span>
                          <span className="text-right font-medium text-[#1A1A1A]">{order.payment_method}</span>
                        </div>
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-gray-500">Shipping Method</span>
                          <span className="text-right font-medium text-[#1A1A1A]">{order.shipping_method || 'Standard Shipping'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Items Table */}
                  <div className="p-6 sm:p-10 lg:p-12">
                    <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 pb-6 gap-2">
                      <h2 className="text-xl font-serif text-[#1A1A1A]">Order Items</h2>
                      <span className="text-sm font-light text-gray-400">
                        {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                      </span>
                    </div>

                    <div className="overflow-hidden border border-gray-100 rounded-sm">
                      <table className="w-full">
                        <thead className="bg-[#F5EDE6]/40">
                          <tr className="border-b border-gray-100">
                            <th className="px-4 py-3 sm:px-6 sm:py-4 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">Product</th>
                            <th className="hidden px-4 py-3 sm:px-6 sm:py-4 text-right text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400 sm:table-cell">Price</th>
                            <th className="hidden px-4 py-3 sm:px-6 sm:py-4 text-right text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400 sm:table-cell">Qty</th>
                            <th className="hidden px-4 py-3 sm:px-6 sm:py-4 text-right text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400 sm:table-cell">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 bg-white">
                          {order.items.map((item) => {
                            const itemTotal = Number(item.price) * item.quantity;
                            return (
                              <tr key={item.id} className="align-top hover:bg-[#F5EDE6]/10 transition-colors">
                                <td className="px-4 py-4 sm:px-6 sm:py-5">
                                  <div className="flex items-start gap-4">
                                    <div className="h-14 w-14 sm:h-20 sm:w-20 shrink-0 overflow-hidden bg-[#F5EDE6]/40 border border-gray-100 rounded-sm flex items-center justify-center p-1">
                                      <img
                                        src={getImageUrl(item.cover_image || item.image || item.product?.cover_image || item.product?.image)}
                                        alt={item.name}
                                        className="max-h-full max-w-full object-contain"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src = `https://placehold.co/200x200/F5EDE6/B5603E?text=${encodeURIComponent(item.name?.charAt(0) || 'P')}`;
                                        }}
                                      />
                                    </div>
                                    <div className="min-w-0 pt-1 flex-1">
                                      <h3 className="text-sm font-serif text-[#1A1A1A] mb-1 break-words">{item.name || (item as any).product?.name}</h3>
                                      {renderVariants(item)}
                                      {/* Mobile-only inline price / qty / total */}
                                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 sm:hidden">
                                        <span className="text-xs text-gray-400">
                                          Price: <span className="font-medium text-[#1A1A1A]">{formatCurrency(item.price as any, storeSettings, currencies)}</span>
                                        </span>
                                        <span className="text-xs text-gray-400">
                                          Qty: <span className="font-medium text-[#1A1A1A]">{item.quantity}</span>
                                        </span>
                                        <span className="text-xs text-gray-400">
                                          Total: <span className="font-serif font-medium text-[var(--primary)]">{formatCurrency(itemTotal as any, storeSettings, currencies)}</span>
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="hidden px-4 py-4 sm:px-6 sm:py-5 text-right text-sm font-light text-gray-500 sm:table-cell">
                                  {formatCurrency(item.price as any, storeSettings, currencies)}
                                </td>
                                <td className="hidden px-4 py-4 sm:px-6 sm:py-5 text-right text-sm font-medium text-[#1A1A1A] sm:table-cell">{item.quantity}</td>
                                <td className="hidden px-4 py-4 sm:px-6 sm:py-5 text-right text-sm font-serif text-[var(--primary)] sm:table-cell">
                                  {formatCurrency(itemTotal as any, storeSettings, currencies)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Invoice Summary */}
                  <div className="flex justify-end border-t border-gray-100 p-6 sm:p-10 lg:p-12 bg-[#F5EDE6]/20">
                    <div className="w-full max-w-[380px]">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-6">Order Summary</p>
                      <div className="space-y-4 text-sm font-light">
                        {order.subtotal !== undefined && (
                          <div className="flex justify-between gap-4">
                            <span className="text-gray-500">Subtotal</span>
                            <span className="font-medium text-[#1A1A1A]">
                              {formatCurrency(parseFloat(String(order.subtotal)) as any, storeSettings, currencies)}
                            </span>
                          </div>
                        )}
                        {order.discount !== undefined && parseFloat(String(order.discount)) > 0 && (
                          <div className="flex justify-between gap-4">
                            <span className="text-[var(--primary)]">Discount</span>
                            <span className="font-medium text-[var(--primary)]">
                              -{formatCurrency(parseFloat(String(order.discount)) as any, storeSettings, currencies)}
                            </span>
                          </div>
                        )}
                        {order.shipping !== undefined && (
                          <div className="flex justify-between gap-4">
                            <span className="text-gray-500">Delivery</span>
                            <span className="font-medium text-[#1A1A1A]">
                              {parseFloat(String(order.shipping)) === 0 ? 'Free' : formatCurrency(parseFloat(String(order.shipping)) as any, storeSettings, currencies)}
                            </span>
                          </div>
                        )}
                        {order.tax !== undefined && parseFloat(String(order.tax)) > 0 && (
                          <div className="flex justify-between gap-4">
                            <span className="text-gray-500">Tax</span>
                            <span className="font-medium text-[#1A1A1A]">
                              {formatCurrency(parseFloat(String(order.tax)) as any, storeSettings, currencies)}
                            </span>
                          </div>
                        )}
                        <div className="pt-4 border-t border-gray-200">
                          <div className="flex justify-between items-center">
                            <span className="font-serif text-[#1A1A1A] text-base">Total</span>
                            <span className="text-2xl font-serif text-[var(--primary)]">
                              {formatCurrency(parseFloat(String(order.total)) as any, storeSettings, currencies)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Invoice Footer */}
                  <div className="border-t border-gray-100 bg-white px-6 sm:px-10 py-5 text-center">
                    <p className="text-[11px] tracking-[0.1em] font-light text-gray-400">
                      Thank you for your order. For any questions, please contact our fragrance concierge.
                    </p>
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