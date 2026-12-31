import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Package, Truck, Check, MapPin, CreditCard, Calendar, ArrowLeft } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  cover_image?: string;
  variant_name?: string;
  variants?: any;
}

interface Order {
  id: string;
  date: string;
  status: string;
  total: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  items: OrderItem[];
  shipping_address: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    phone?: string;
    email?: string;
  };
  billing_address?: {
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

interface BabyKidsOrderDetailProps {
  order: Order;
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  customPages?: any[];
}

export default function BabyKidsOrderDetail({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  userName = '',
  customPages = [],
}: BabyKidsOrderDetailProps) {
  const { props } = usePage();
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];
  const primaryColor = storeContent?.theme_colors?.primary || '#917EAD';

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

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
        <span className="text-[11px] font-bold text-[#917EAD] bg-[#EAE4F2] px-2 py-0.5 rounded-full">
          {item.variant_name}
        </span>
      ) : null;
    }
    return (
      <div className="flex flex-wrap gap-1.5 mt-1">
        {Object.entries(variants).map(([key, value]: [string, any]) => (
          <span key={key} className="text-[11px] font-bold text-[#917EAD] bg-[#EAE4F2] px-2 py-0.5 rounded-full">
            {key}: {value}
          </span>
        ))}
      </div>
    );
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
              <Link href={generateStoreUrl('store.home', store)} className="text-[#837398] hover:text-[#917EAD] transition-colors font-medium">Home</Link>
              <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
              <Link href={generateStoreUrl('store.my-orders', store)} className="text-[#837398] hover:text-[#917EAD] transition-colors font-medium">My Orders</Link>
              <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
              <span className="text-[#342A45] font-bold">Order Details</span>
            </nav>
          </div>
        </section>

        {/* Banner */}
        <section className="bg-[var(--primary)] py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="relative flex flex-col md:flex-row md:items-center justify-center gap-4 max-w-6xl mx-auto">
              <div className="md:absolute md:left-0">
                <Link
                  href={generateStoreUrl('store.my-orders', store)}
                  className="inline-flex items-center gap-2 text-sm font-bold text-white/70 hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Orders
                </Link>
              </div>
              <div className="text-center">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight mb-3">Order Details</h1>
                <div className="inline-flex items-center gap-3 bg-white/10 px-6 py-2.5 rounded-2xl border border-white/20">
                  <span className="text-sm font-medium text-white/80">Order</span>
                  <span className="text-base font-extrabold text-white">#{order.id}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Invoice Content */}
        <div className="bg-white py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="max-w-5xl mx-auto">

              {/* Invoice Master Card */}
              <div className="bg-white rounded-3xl border border-[#EAE4F2] overflow-hidden shadow-sm">

                {/* ── Invoice Header: Logo + Store Info ──────────────────── */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 p-6 sm:p-8 bg-[#EFECF3] border-b border-[#EAE4F2]">
                  <div className="flex items-center gap-4">
                    {store.logo ? (
                      <img
                        src={getImageUrl(store.logo)}
                        alt={store.name}
                        className="h-14 w-auto max-w-[140px] object-contain rounded-xl"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div className="h-14 w-14 rounded-xl bg-[#917EAD] flex items-center justify-center">
                        <span className="text-white text-xl font-black">{store.name?.charAt(0)}</span>
                      </div>
                    )}
                    <div>
                      <p className="text-lg font-extrabold text-[#342A45]">{store.name}</p>
                      {store.email && <p className="text-xs text-[#837398] font-medium mt-0.5">{store.email}</p>}
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-2xl font-black text-[#342A45]">INVOICE</p>
                    <p className="text-sm font-bold text-[#837398] mt-0.5">#{order.id}</p>
                    <div className="flex sm:justify-end mt-3">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-extrabold border ${getStatusStyle(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* ── Order Meta: Date, Payment, Shipping ────────────────── */}
                <div className="grid grid-cols-2 md:grid-cols-3 divide-x divide-y md:divide-y-0 divide-[#EAE4F2] border-b border-[#EAE4F2]">
                  <div className="flex items-center gap-3 p-5 md:p-6">
                    <Calendar className="h-5 w-5 text-[#917EAD] shrink-0" />
                    <div>
                      <p className="text-[11px] font-bold text-[#837398]">Date</p>
                      <p className="text-sm font-extrabold text-[#342A45]">{formatDate(order.date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-5 md:p-6">
                    <CreditCard className="h-5 w-5 text-[#917EAD] shrink-0" />
                    <div>
                      <p className="text-[11px] font-bold text-[#837398]">Payment</p>
                      <p className="text-sm font-extrabold text-[#342A45]">{order.payment_method}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-5 md:p-6 col-span-2 md:col-span-1 border-t divide-[#EAE4F2] md:border-t-0">
                    <Truck className="h-5 w-5 text-[#917EAD] shrink-0" />
                    <div>
                      <p className="text-[11px] font-bold text-[#837398]">Delivery</p>
                      <p className="text-sm font-extrabold text-[#342A45]">{order.shipping_method}</p>
                    </div>
                  </div>
                </div>

                {/* ── Addresses ──────────────────────────────────────────── */}
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#EAE4F2] border-b border-[#EAE4F2]">
                  <div className="p-6 sm:p-8">
                    <div className="flex items-center gap-2 mb-4">
                      <MapPin className="h-4 w-4 text-[#917EAD]" />
                      <h3 className="text-sm font-extrabold text-[#342A45]">Ship To</h3>
                    </div>
                    <div className="text-sm text-[#837398] font-medium space-y-1">
                      <p className="font-extrabold text-[#342A45]">{order.shipping_address.name}</p>
                      <p>{order.shipping_address.street}</p>
                      <p>{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}</p>
                      <p>{order.shipping_address.country}</p>
                      {order.shipping_address.phone && <p className="mt-2">{order.shipping_address.phone}</p>}
                    </div>
                  </div>
                  {order.billing_address && (
                    <div className="p-6 sm:p-8">
                      <div className="flex items-center gap-2 mb-4">
                        <CreditCard className="h-4 w-4 text-[#917EAD]" />
                        <h3 className="text-sm font-extrabold text-[#342A45]">Bill To</h3>
                      </div>
                      <div className="text-sm text-[#837398] font-medium space-y-1">
                        <p className="font-extrabold text-[#342A45]">{order.billing_address.name}</p>
                        <p>{order.billing_address.street}</p>
                        <p>{order.billing_address.city}, {order.billing_address.state} {order.billing_address.zip}</p>
                        <p>{order.billing_address.country}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Items Table ────────────────────────────────────────── */}
                <div className="p-6 sm:p-8">
                  <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#EAE4F2]">
                    <h2 className="text-lg font-extrabold text-[#342A45]">Order Items</h2>
                    <span className="text-sm font-bold text-[#837398]">{order.items.length} {order.items.length === 1 ? 'item' : 'items'}</span>
                  </div>

                  {/* Mobile Card Layout */}
                  <div className="divide-y divide-[#EAE4F2] rounded-2xl border border-[#EAE4F2] overflow-hidden md:hidden">
                    {order.items.map((item) => {
                      const itemTotal = parseFloat(String(item.price)) * item.quantity;
                      return (
                        <div key={item.id} className="flex items-start gap-4 p-5">
                          <div className="w-16 h-16 shrink-0 rounded-xl overflow-hidden border border-[#EAE4F2] bg-[#EFECF3]">
                            <img
                              src={(item.cover_image || item.image) ? getImageUrl(item.cover_image || item.image || '') : `https://placehold.co/80x80/F5F8F9/5A8B9C?text=${encodeURIComponent(item.name?.charAt(0) || '?')}`}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-[#342A45] leading-snug">{item.name}</p>
                            {renderVariants(item)}
                            <div className="mt-2 flex items-center justify-between">
                              <span className="text-xs font-bold text-[#837398]">Qty: <span className="text-[#342A45]">{item.quantity}</span></span>
                              <span className="text-sm font-extrabold text-[#917EAD]">{formatCurrency(itemTotal as any, storeSettings, currencies)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table Layout */}
                  <div className="hidden md:block overflow-hidden rounded-2xl border border-[#EAE4F2]">
                    <table className="w-full">
                      <thead className="bg-[#EFECF3]">
                        <tr className="border-b border-[#EAE4F2]">
                          <th className="text-left px-5 py-3.5 text-xs font-bold text-[#837398]">Product</th>
                          <th className="text-right px-5 py-3.5 text-xs font-bold text-[#837398]">Unit Price</th>
                          <th className="text-right px-5 py-3.5 text-xs font-bold text-[#837398]">Qty</th>
                          <th className="text-right px-5 py-3.5 text-xs font-bold text-[#837398]">Total</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-[#EAE4F2]">
                        {order.items.map((item) => {
                          const itemTotal = parseFloat(String(item.price)) * item.quantity;
                          return (
                            <tr key={item.id} className="hover:bg-[#EFECF3]/50 transition-colors">
                              <td className="px-5 py-4">
                                <div className="flex items-start gap-4">
                                  <div className="w-14 h-14 shrink-0 rounded-xl overflow-hidden border border-[#EAE4F2] bg-[#EFECF3]">
                                    <img
                                      src={(item.cover_image || item.image) ? getImageUrl(item.cover_image || item.image || '') : `https://placehold.co/80x80/F5F8F9/5A8B9C?text=${encodeURIComponent(item.name?.charAt(0) || '?')}`}
                                      alt={item.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-[#342A45] leading-snug">{item.name}</p>
                                    {renderVariants(item)}
                                  </div>
                                </div>
                              </td>
                              <td className="px-5 py-4 text-right text-sm text-[#837398] font-medium">
                                {formatCurrency(parseFloat(String(item.price)) as any, storeSettings, currencies)}
                              </td>
                              <td className="px-5 py-4 text-right text-sm font-bold text-[#342A45]">{item.quantity}</td>
                              <td className="px-5 py-4 text-right text-sm font-extrabold text-[#917EAD]">
                                {formatCurrency(itemTotal as any, storeSettings, currencies)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* ── Invoice Totals ─────────────────────────────────────── */}
                <div className="flex justify-end px-6 sm:px-8 pb-8 pt-0">
                  <div className="w-full max-w-sm bg-[#EFECF3] rounded-2xl border border-[#EAE4F2] p-6 space-y-3">
                    <div className="flex justify-between text-sm font-medium text-[#837398]">
                      <span>Subtotal</span>
                      <span className="font-bold text-[#342A45]">{formatCurrency(parseFloat(String(order.subtotal || 0)) as any, storeSettings, currencies)}</span>
                    </div>
                    {parseFloat(String(order.discount || 0)) > 0 && (
                      <div className="flex justify-between text-sm font-medium text-green-600">
                        <span>Discount</span>
                        <span className="font-bold">-{formatCurrency(parseFloat(String(order.discount)) as any, storeSettings, currencies)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm font-medium text-[#837398]">
                      <span>Delivery</span>
                      <span className="font-bold text-[#342A45]">{formatCurrency(parseFloat(String(order.shipping || 0)) as any, storeSettings, currencies)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-medium text-[#837398]">
                      <span>Tax</span>
                      <span className="font-bold text-[#342A45]">{formatCurrency(parseFloat(String(order.tax || 0)) as any, storeSettings, currencies)}</span>
                    </div>
                    <div className="pt-3 border-t border-[#EAE4F2]">
                      <div className="flex justify-between items-center">
                        <span className="text-base font-extrabold text-[#342A45]">Total</span>
                        <span className="text-2xl font-black text-[#917EAD]">{formatCurrency(parseFloat(String(order.total || 0)) as any, storeSettings, currencies)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── Invoice Footer ─────────────────────────────────────── */}
                <div className="border-t border-[#EAE4F2] bg-[#EFECF3] px-6 sm:px-8 py-5 text-center">
                  <p className="text-sm font-medium text-[#837398]">
                    Thank you for shopping at <span className="font-bold text-[#917EAD]">{store.name}</span>. Your little one will love it! 🎀
                  </p>
                </div>

              </div>

            </div>
          </div>
        </div>
        </div>
      </StoreLayout>
    </>
  );
}