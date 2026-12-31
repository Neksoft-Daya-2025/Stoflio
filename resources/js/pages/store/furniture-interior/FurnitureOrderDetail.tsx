import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Package, Truck, Check, MapPin, CreditCard, ArrowLeft, Home, Calendar } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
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
  };
  payment_method: string;
  shipping_method: string;
}

interface FurnitureOrderDetailProps {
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

export default function FurnitureOrderDetail({
  order,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: FurnitureOrderDetailProps) {
  const { props } = usePage();
  const storeSettings = (props.storeSettings || {}) as any;
  const currencies = (props.currencies || []) as any[];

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
        try {
          variants = JSON.parse(item.variants);
        } catch (e) {
          variants = null;
        }
      }
    }

    if (!variants || typeof variants !== 'object' || Object.keys(variants).length === 0) {
      return item.variant_name ? (
        <div className="text-xs font-medium text-[#9A7E64] mt-1">
          {item.variant_name}
        </div>
      ) : null;
    }

    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {Object.entries(variants).map(([key, value]: [string, any]) => (
          <span key={key} className="text-xs text-[#2C2A28]/60 bg-[#F5F2EC] px-3 py-1 rounded-full font-light border border-[#2C2A28]/5">
            {key}: {value}
          </span>
        ))}
      </div>
    );
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return <Check className="h-5 w-5" />;
      case 'shipped':
        return <Truck className="h-5 w-5" />;
      case 'processing':
        return <Package className="h-5 w-5" />;
      default:
        return <Package className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-[#F5F2EC] text-[#9A7E64] border-[#9A7E64]/20';
      case 'shipped':
        return 'bg-[#2C2A28]/5 text-[#2C2A28] border-[#2C2A28]/10';
      case 'processing':
        return 'bg-[#9A7E64]/10 text-[#9A7E64] border-[#9A7E64]/20';
      default:
        return 'bg-[#F5F2EC] text-[#2C2A28]/60 border-[#2C2A28]/10';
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
        theme="furniture-interior"
      >
        <main className="min-h-screen bg-white pb-24">
          
          {/* Breadcrumb Navigation */}
          <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
            <div className="container mx-auto px-6 lg:px-12">
              <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors whitespace-nowrap">
                  Home
                </Link>
                <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
                <Link href={generateStoreUrl('store.my-orders', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors whitespace-nowrap">
                  My Orders
                </Link>
                <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
                <span className="text-[#2C2A28] font-light shrink min-w-0">
                  Order Details
                </span>
              </nav>
            </div>
          </section>

          {/* Banner Section */}
          <section className="bg-[#2C2A28] py-12 lg:py-16">
            <div className="container mx-auto px-6 lg:px-12">
              <div className="relative flex flex-col md:flex-row md:items-center justify-center min-h-[80px]">
                
                {/* Back Button */}
                <div className="md:absolute md:left-0 mb-8 md:mb-0 w-full md:w-auto text-left z-10">
                  <Link
                    href={generateStoreUrl('store.my-orders', store)}
                    className="inline-flex items-center gap-2 text-sm font-light text-[#F5F2EC]/70 transition-colors hover:text-[#F5F2EC]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Orders
                  </Link>
                </div>

                {/* Centered Title */}
                <div className="text-center">
                  <h1 className="text-2xl sm:text-3xl lg:text-5xl font-serif text-[#F5F2EC] max-w-4xl mx-auto mb-4">
                    Order Details
                  </h1>
                  <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-4 bg-[#F5F2EC]/10 px-3 py-1 rounded-full border border-[#F5F2EC]/10">
                    <span className="text-sm font-light text-[#F5F2EC]/60">Order Number</span>
                    <span className="text-md font-serif text-[#F5F2EC]">#{order.id}</span>
                  </div>
                </div>

              </div>
            </div>
          </section>

          <section className="pt-8 pb-16 lg:pt-16 lg:pb-24">
            <div className="container mx-auto px-6 lg:px-12 max-w-[1200px]">

              {/* Master Invoice Card */}
              <div className="overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-[#2C2A28]/10 bg-white shadow-sm">
                
                {/* Invoice Header */}
                <div className="border-b border-[#2C2A28]/10 bg-white p-5 sm:p-8 lg:p-12">
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(350px,auto)] lg:items-start">
                    <div>
                      {store.logo && (
                        <div className="mb-6 flex h-16 max-w-[200px] items-center">
                          <img
                            src={getImageUrl(store.logo)}
                            alt={store.name || 'Store'}
                            className="max-h-16 w-auto object-contain"
                            onError={(event) => {
                              (event.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                      <p className="text-sm font-medium text-[#2C2A28]/40">Invoice Issued By</p>
                      <h2 className="mt-2 text-2xl font-serif text-[#2C2A28]">{store.name || 'Store'}</h2>
                    </div>

                    <div>
                      <div className="mb-6 text-left lg:text-right">
                        <p className="text-sm font-medium text-[#2C2A28]/40">Invoice</p>
                        <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-serif break-words text-[#2C2A28]">
                          Order #{order.id}
                        </h1>
                      </div>
                      <div className="rounded-3xl border border-[#2C2A28]/10 text-sm overflow-hidden">
                        <div className="flex justify-between gap-4 border-b border-[#2C2A28]/10 px-4 py-3 sm:px-6 sm:py-4">
                          <span className="text-[#2C2A28]/60 font-light">Invoice Date</span>
                          <span className="text-right font-medium text-[#2C2A28]">{formatDate(order.date)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4 border-b border-[#2C2A28]/10 px-4 py-3 sm:px-6 sm:py-4">
                          <span className="text-[#2C2A28]/60 font-light">Order Status</span>
                          <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${getStatusColor(order.status)}`}>
                            {getStatusIcon(order.status)}
                            <span className="leading-none">{order.status}</span>
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4 bg-[#F5F2EC]/30">
                          <span className="text-[#2C2A28]/60 font-light">Amount Due</span>
                          <span className="text-right text-base sm:text-lg font-serif text-[#2C2A28]">
                            {formatCurrency(parseFloat(String(order.total)) as any, storeSettings, currencies)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Addresses & Methods */}
                <div className="grid grid-cols-1 border-b border-[#2C2A28]/10 lg:grid-cols-2">
                  <div className="border-b border-[#2C2A28]/10 p-5 sm:p-8 lg:p-12 lg:border-r lg:border-b-0">
                    <h3 className="mb-5 text-sm font-medium text-[#2C2A28]/40">Ship To</h3>
                    <div className="space-y-1 text-sm font-light leading-relaxed text-[#2C2A28]/70">
                      <p className="font-medium text-[#2C2A28] text-base mb-1">{order.shipping_address.name}</p>
                      <p>{order.shipping_address.street}</p>
                      <p>
                        {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}
                      </p>
                      <p>{order.shipping_address.country}</p>
                    </div>
                  </div>

                  <div className="p-5 sm:p-8 lg:p-12">
                    <h3 className="mb-5 text-sm font-medium text-[#2C2A28]/40">Payment & Shipping</h3>
                    <div className="space-y-4 text-sm font-light">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-[#2C2A28]/60">Payment Method</span>
                        <span className="text-right font-medium text-[#2C2A28]">{order.payment_method}</span>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-[#2C2A28]/60">Shipping Method</span>
                        <span className="text-right font-medium text-[#2C2A28]">
                          {order.shipping_method || 'Standard Shipping'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Items Table */}
                <div className="p-5 sm:p-8 lg:p-12">
                  <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#2C2A28]/10 pb-4 sm:pb-6 gap-2">
                    <h2 className="text-xl sm:text-2xl font-serif text-[#2C2A28]">Order Items</h2>
                    <span className="text-sm font-light text-[#2C2A28]/50">
                      {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  {/* Mobile Card Layout */}
                  <div className="divide-y divide-[#2C2A28]/10 rounded-3xl border border-[#2C2A28]/10 overflow-hidden md:hidden">
                    {order.items.map((item) => {
                      const itemTotal = Number(item.price) * item.quantity;
                      return (
                        <div key={item.id} className="flex items-start gap-4 p-5">
                          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F5F2EC]">
                            <img
                              src={item.image ? getImageUrl(item.image) : `/storage/products/furniture-${item.id || 'default'}.jpg`}
                              alt={item.name}
                              className="h-full w-full object-cover"
                              onError={(event) => { (event.target as HTMLImageElement).src = `https://placehold.co/600x600/F5F2EC/2C2A28?text=${encodeURIComponent(item.name)}`; }}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-base font-serif text-[#2C2A28] leading-tight mb-1">{item.name}</h3>
                            {renderVariants(item)}
                            <div className="mt-3 flex items-center justify-between">
                              <span className="text-sm font-light text-[#2C2A28]/70">Qty: <span className="font-medium text-[#2C2A28]">{item.quantity}</span></span>
                              <span className="text-sm font-medium text-[#2C2A28]">{formatCurrency(itemTotal as any, storeSettings, currencies)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table Layout */}
                  <div className="hidden md:block overflow-hidden rounded-3xl border border-[#2C2A28]/10">
                    <table className="w-full">
                      <thead className="bg-[#F5F2EC]/40">
                        <tr className="border-b border-[#2C2A28]/10">
                          <th className="px-6 py-4 text-left text-sm font-medium text-[#2C2A28]/50">Product</th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-[#2C2A28]/50">Price</th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-[#2C2A28]/50">Qty</th>
                          <th className="px-6 py-4 text-right text-sm font-medium text-[#2C2A28]/50">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2C2A28]/5 bg-white">
                        {order.items.map((item) => {
                          const itemTotal = Number(item.price) * item.quantity;
                          return (
                            <tr key={item.id} className="align-top hover:bg-[#F5F2EC]/10 transition-colors">
                              <td className="px-6 py-6">
                                <div className="flex items-start gap-5">
                                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F5F2EC]">
                                    <img
                                      src={item.image ? getImageUrl(item.image) : `/storage/products/furniture-${item.id || 'default'}.jpg`}
                                      alt={item.name}
                                      className="h-full w-full object-cover"
                                      onError={(event) => { (event.target as HTMLImageElement).src = `https://placehold.co/600x600/F5F2EC/2C2A28?text=${encodeURIComponent(item.name)}`; }}
                                    />
                                  </div>
                                  <div className="min-w-0 pt-1">
                                    <h3 className="text-base font-serif text-[#2C2A28] mb-1 break-words">{item.name}</h3>
                                    {renderVariants(item)}
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-6 text-right text-sm font-light text-[#2C2A28]/70">
                                {formatCurrency(item.price as any, storeSettings, currencies)}
                              </td>
                              <td className="px-6 py-6 text-right text-sm font-medium text-[#2C2A28]">{item.quantity}</td>
                              <td className="px-6 py-6 text-right text-sm font-medium text-[#2C2A28]">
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
                <div className="flex justify-end border-t border-[#2C2A28]/10 p-5 sm:p-8 lg:p-12 bg-[#F5F2EC]/20">
                  <div className="w-full max-w-[400px]">
                    <h3 className="mb-6 text-sm font-medium text-[#2C2A28]/40">Invoice Summary</h3>
                    <div className="space-y-4 text-sm font-light">
                      <div className="flex justify-between gap-4">
                        <span className="text-[#2C2A28]/60">Subtotal</span>
                        <span className="font-medium text-[#2C2A28]">
                          {formatCurrency(parseFloat(String(order.subtotal)) as any, storeSettings, currencies)}
                        </span>
                      </div>
                      {parseFloat(String(order.discount)) > 0 && (
                        <div className="flex justify-between gap-4">
                          <span className="text-[#9A7E64]">Discount</span>
                          <span className="font-medium text-[#9A7E64]">
                            -{formatCurrency(parseFloat(String(order.discount)) as any, storeSettings, currencies)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between gap-4">
                        <span className="text-[#2C2A28]/60">Delivery</span>
                        <span className="font-medium text-[#2C2A28]">
                          {formatCurrency(parseFloat(String(order.shipping || 0)) as any, storeSettings, currencies)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-[#2C2A28]/60">Tax</span>
                        <span className="font-medium text-[#2C2A28]">
                          {formatCurrency(parseFloat(String(order.tax || 0)) as any, storeSettings, currencies)}
                        </span>
                      </div>
                      <div className="pt-4 mt-2 border-t border-[#2C2A28]/10">
                        <div className="flex justify-between text-base sm:text-lg items-center">
                          <span className="font-serif text-[#2C2A28]">Total</span>
                          <span className="text-xl sm:text-2xl font-serif text-[#2C2A28]">
                            {formatCurrency(parseFloat(String(order.total)) as any, storeSettings, currencies)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invoice Footer */}
                <div className="border-t border-[#2C2A28]/10 bg-white px-5 sm:px-8 py-6 text-center">
                  <p className="text-[11px] tracking-wide font-light text-[#2C2A28]/50">
                    Thank you for choosing our furniture collection. For any questions, please contact customer service.
                  </p>
                </div>
              </div>

            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}