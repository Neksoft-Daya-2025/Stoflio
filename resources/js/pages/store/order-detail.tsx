import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { getThemeComponents } from '@/config/theme-registry';
import { Package, Truck, Check, MapPin, CreditCard, ChevronRight, ArrowLeft, Calendar, Hash } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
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

interface OrderDetailProps {
  order: Order;
  store: any;
  storeContent?: any;
  theme?: string;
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

export default function OrderDetail({
  order,
  store = {},
  storeContent,
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customer = null,
  customPages = [],
}: OrderDetailProps) {
  const actualTheme = store?.theme || theme;
  const components = getThemeComponents(actualTheme);
  const { OrderDetailPage } = components;

  if (OrderDetailPage && (actualTheme === 'fashion' || actualTheme === 'electronics' || actualTheme === 'beauty-cosmetics' || actualTheme === 'jewelry' || actualTheme === 'watches' || actualTheme === 'furniture-interior' || actualTheme === 'baby-kids' || actualTheme === 'cars-automotive' || actualTheme === 'perfume-fragrances')) {
    return (
      <OrderDetailPage
        order={order}
        store={store}
        storeContent={storeContent}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
      />
    );
  }

  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return (
          <span className="inline-flex items-center px-4 py-2 text-[10px] font-bold uppercase tracking-widest bg-gray-900 text-white">
            <Check className="h-3.5 w-3.5 mr-1.5" />
            Delivered
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center px-4 py-2 text-[10px] font-bold uppercase tracking-widest bg-white text-gray-900 border border-gray-900">
            <Truck className="h-3.5 w-3.5 mr-1.5" />
            Shipped
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center px-4 py-2 text-[10px] font-bold uppercase tracking-widest bg-white text-gray-600 border border-gray-300">
            <Package className="h-3.5 w-3.5 mr-1.5" />
            Processing
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-4 py-2 text-[10px] font-bold uppercase tracking-widest bg-white text-gray-600 border border-gray-300">
            <Package className="h-3.5 w-3.5 mr-1.5" />
            {status}
          </span>
        );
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
        theme={store.theme}
      >
        {/* Breadcrumb */}
        <div className="bg-gray-50 border-b border-gray-100 py-4">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center text-[10px] font-bold uppercase tracking-widest">
              <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 hover:text-gray-900 transition-colors">Home</Link>
              <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
              <Link href={generateStoreUrl('store.my-orders', store)} className="text-gray-400 hover:text-gray-900 transition-colors">Orders</Link>
              <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
              <span className="text-gray-900 truncate max-w-[120px]">Order #{order.id}</span>
            </div>
          </div>
        </div>

        {/* Back Link */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
          <Link
            href={generateStoreUrl('store.my-orders', store)}
            className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
            Back to Orders
          </Link>
        </div>

        {/* Invoice */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-16 md:pb-24">
          <div className="max-w-4xl mx-auto">
            <div className="border border-gray-200 bg-white">

              {/* Invoice Header */}
              <div className="p-8 md:p-10 border-b border-gray-200">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  {/* LEFT: Store Logo + Name */}
                  <div className="flex flex-col items-center md:items-start gap-2">
                    {store.logo && (
                      <div className="h-10 w-auto max-w-[100px]">
                        <img
                          src={getImageUrl(store.logo)}
                          alt={store.name}
                          className="h-full w-auto object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    <h2 className="text-sm font-bold text-gray-900 tracking-tight">{store.name}</h2>
                  </div>

                  {/* CENTER: Order Title & Number */}
                  <div className="text-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-1">Invoice</span>
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight">Order #{order.id}</h1>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(order.date)}</p>
                  </div>

                  {/* RIGHT: Status */}
                  <div className="flex flex-col items-center md:items-end gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Status</span>
                    <div>{getStatusBadge(order.status)}</div>
                  </div>
                </div>
              </div>

              {/* Bill To / Ship To */}
              <div className="grid grid-cols-1 md:grid-cols-2 border-b border-gray-200">
                <div className="p-8 md:p-10 border-b md:border-b-0 md:border-r border-gray-200">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Bill To</h3>
                  <p className="text-sm font-medium text-gray-900">{customer?.name || order.shipping_address.name || 'Guest'}</p>
                  <p className="text-sm text-gray-500 mt-1">{customer?.email || ''}</p>
                  {customer?.phone && (
                    <p className="text-sm text-gray-500">{customer.phone}</p>
                  )}
                </div>
                <div className="p-8 md:p-10">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Ship To</h3>
                  <p className="text-sm font-medium text-gray-900">{order.shipping_address.name}</p>
                  <p className="text-sm text-gray-500 mt-1">{order.shipping_address.street}</p>
                  <p className="text-sm text-gray-500">{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}</p>
                  <p className="text-sm text-gray-500">{order.shipping_address.country}</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="p-4 sm:p-8 md:p-10 border-b border-gray-200">
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-6">Order Items</h3>
                <div className="border border-gray-200">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="py-3 px-2 sm:px-4 md:px-6 text-left text-[10px] font-bold uppercase tracking-widest text-gray-500">Product</th>
                        <th className="py-3 px-2 sm:px-4 md:px-6 text-right text-[10px] font-bold uppercase tracking-widest text-gray-500 hidden md:table-cell">Price</th>
                        <th className="py-3 px-2 sm:px-4 md:px-6 text-right text-[10px] font-bold uppercase tracking-widest text-gray-500">Qty</th>
                        <th className="py-3 px-2 sm:px-4 md:px-6 text-right text-[10px] font-bold uppercase tracking-widest text-gray-500">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {order.items.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                          <td className="py-4 px-2 sm:px-4 md:px-6">
                            <div className="flex items-center">
                              <div className="h-10 w-10 sm:h-14 sm:w-14 flex-shrink-0 border border-gray-200 bg-gray-50">
                                <img
                                  className="h-full w-full object-cover"
                                  src={getImageUrl(item.image)}
                                  alt={item.name}
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/100x100?text=${encodeURIComponent(item.name)}`;
                                  }}
                                />
                              </div>
                              <div className="ml-2 sm:ml-4">
                                <div className="text-xs sm:text-sm font-medium text-gray-900 line-clamp-2">{item.name}</div>
                                {item.variants && Object.entries(item.variants).length > 0 && (
                                  <div className="text-[10px] text-gray-500 mt-0.5">
                                    {Object.entries(item.variants).map(([key, value]) => (
                                      <span key={key} className="mr-2">
                                        {key}: <span className="text-gray-700 font-medium">{String(value)}</span>
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-2 sm:px-4 md:px-6 text-right text-sm text-gray-900 hidden md:table-cell">
                            {formatCurrency(item.price, storeSettings as any, currencies as any)}
                          </td>
                          <td className="py-4 px-2 sm:px-4 md:px-6 text-right text-sm text-gray-900">
                            {item.quantity}
                          </td>
                          <td className="py-4 px-2 sm:px-4 md:px-6 text-right text-sm font-bold text-gray-900">
                            {formatCurrency(item.price * item.quantity, storeSettings as any, currencies as any)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Payment, Shipping & Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 border-b border-gray-200">
                <div className="p-8 md:p-10 border-b md:border-b-0 md:border-r border-gray-200">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Payment & Shipping</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Payment Method</span>
                      <span className="font-medium text-gray-900">{order.payment_method}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Shipping Method</span>
                      <span className="font-medium text-gray-900">{order.shipping_method}</span>
                    </div>
                  </div>
                </div>
                <div className="p-8 md:p-10">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-4">Order Summary</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Subtotal</span>
                      <span className="font-medium text-gray-900">{formatCurrency(order.subtotal || 0, storeSettings as any, currencies as any)}</span>
                    </div>
                    {order.discount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Discount</span>
                        <span className="font-medium text-gray-900">-{formatCurrency(order.discount || 0, storeSettings as any, currencies as any)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Shipping</span>
                      <span className="font-medium text-gray-900">{formatCurrency(order.shipping || 0, storeSettings as any, currencies as any)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Tax</span>
                      <span className="font-medium text-gray-900">{formatCurrency(order.tax || 0, storeSettings as any, currencies as any)}</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-gray-200">
                      <span className="text-sm font-bold text-gray-900">Total</span>
                      <span className="text-sm font-bold text-gray-900">{formatCurrency(order.total || 0, storeSettings as any, currencies as any)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="py-4 px-8 md:px-10 bg-gray-50 border-t border-gray-200">
                <p className="text-[10px] text-gray-500 text-center">
                  Thank you for shopping with <span className="font-medium text-gray-900">{store.name}</span>. For any questions, please contact our customer support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </StoreLayout>
    </>
  );
}
