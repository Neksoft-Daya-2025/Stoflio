import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ChevronRight, CheckCircle, Package, Truck, Calendar, MapPin, CreditCard, MessageCircle } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { getThemeComponents } from '@/config/theme-registry';
import { formatCurrency } from '@/utils/currency-formatter';
import { autoHandleWhatsAppRedirect } from '@/utils/whatsapp-helper';


interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  variants?: any;
}

interface Address {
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
  total: number;
  items: OrderItem[];
  shipping_address: Address;
  billing_address: Address;
  payment_method: string;
  shipping_method: string;
  subtotal?: number;
  discount?: number;
  shipping?: number;
  tax?: number;
  coupon_code?: string;
}

interface OrderConfirmationProps {
  order?: Order;
  store: any;
  storeContent?: any;
  theme?: string;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  whatsappRedirectUrl?: string;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

export default function OrderConfirmation({
  order,
  store = {},
  storeContent,
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  whatsappRedirectUrl,
  customPages = [],
}: OrderConfirmationProps) {
  const [showWhatsAppPrompt, setShowWhatsAppPrompt] = useState(false);

  // Auto handle WhatsApp redirect on page load
  // Primary: use Inertia prop (from PHP session via ThemeController)
  // Fallback: check sessionStorage (for AJAX-based checkout flows)
  useEffect(() => {
    if (whatsappRedirectUrl) {
      // Open WhatsApp in a new tab immediately
      window.open(whatsappRedirectUrl, '_blank');
      setShowWhatsAppPrompt(true);
    } else {
      // Fallback for AJAX-based checkouts that stored in sessionStorage
      autoHandleWhatsAppRedirect();
    }
  }, [whatsappRedirectUrl]);

  // Handle manual WhatsApp click
  const handleWhatsAppClick = () => {
    if (whatsappRedirectUrl) {
      window.open(whatsappRedirectUrl, '_blank');
    }
  };

  // Dismiss WhatsApp prompt
  const dismissWhatsAppPrompt = () => {
    setShowWhatsAppPrompt(false);
  };

  // Provide default order data if none provided
  const defaultOrder = {
    id: 'ORD-12345',
    date: new Date().toISOString(),
    status: 'Processing',
    total: 0,
    items: [],
    shipping_address: {
      name: '',
      street: '',
      city: '',
      state: '',
      zip: '',
      country: ''
    },
    billing_address: {
      name: '',
      street: '',
      city: '',
      state: '',
      zip: '',
      country: ''
    },
    payment_method: 'Credit Card',
    shipping_method: 'Standard Shipping',
    subtotal: 0,
    discount: 0,
    shipping: 0,
    tax: 0,
    coupon_code: '',
  };

  const orderData = order || defaultOrder;

  // Get theme-specific components
  const actualTheme = store?.theme || theme;
  const components = getThemeComponents(actualTheme);
  const { OrderConfirmationPage } = components;

  // If theme has a specific order confirmation page, use it
  if (OrderConfirmationPage && (actualTheme === 'fashion' || actualTheme === 'electronics' || actualTheme === 'beauty-cosmetics' || actualTheme === 'jewelry' || actualTheme === 'watches' || actualTheme === 'furniture-interior' || actualTheme === 'baby-kids' || actualTheme === 'perfume-fragrances')) {
    return (
      <OrderConfirmationPage
        order={orderData}
        store={store}
        storeContent={storeContent}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        userName={userName}
        customPages={customPages}
        whatsappRedirectUrl={whatsappRedirectUrl}
      />
    );
  }

  const { props } = usePage() as any;
  const storeSlug = props.store?.slug || props.theme || 'home-accessories';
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

  return (
    <>
      <Head title={`Order Confirmation - ${store.name}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        userName={userName}
        customPages={customPages}
        storeContent={storeContent}
        theme={actualTheme}
      >
        {/* Breadcrumb */}
        <div className="bg-gray-50 py-4">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="flex items-center text-[10px] font-bold uppercase tracking-widest">
              <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 hover:text-gray-900 transition-colors">Home</Link>
              <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
              <span className="text-gray-900">Order Confirmation</span>
            </div>
          </div>
        </div>

        {/* Page Header */}
        <div className="bg-white py-12 md:py-16">
          <div className="container mx-auto px-4 lg:px-8">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-3">Thank You</span>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-2">Order Confirmed</h1>
            <p className="text-sm text-gray-500">We've received your order and will process it right away.</p>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white py-12">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
              {/* Success Message */}
              <div className="border border-gray-200 p-8 mb-8 text-center">
                <CheckCircle className="h-8 w-8 text-gray-900 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Your order has been placed!</h2>
                <p className="text-gray-600 mb-4">
                  We've sent a confirmation email to {orderData.shipping_address?.name ? orderData.shipping_address.name.split(' ')[0] : 'you'} with the order details.
                </p>
                <div className="inline-flex items-center justify-center bg-white px-4 py-2 border border-gray-200">
                  <span className="text-xs font-bold uppercase tracking-widest text-gray-700 mr-2">Order Number:</span>
                  <span className="text-sm font-bold text-gray-900">{orderData.id}</span>
                </div>
              </div>

              {/* WhatsApp Auto Redirect */}
              {showWhatsAppPrompt && whatsappRedirectUrl && (
                <div className="border border-gray-200 p-6 mb-8 text-center">
                  <MessageCircle className="h-8 w-8 text-gray-900 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    Opening WhatsApp...
                  </h3>
                  <p className="text-gray-600 mb-4 text-sm">
                    Your order confirmation will open in WhatsApp automatically.
                  </p>
                  <div className="flex justify-center gap-3">
                    <button
                      onClick={handleWhatsAppClick}
                      className="inline-flex items-center px-4 py-2 text-xs font-bold uppercase tracking-widest text-white !bg-gray-900 hover:!bg-black"
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Open Now
                    </button>
                    <button
                      onClick={dismissWhatsAppPrompt}
                      className="inline-flex items-center px-4 py-2 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 hover:text-gray-900 text-xs font-bold uppercase tracking-widest"
                    >
                      Skip
                    </button>
                  </div>
                </div>
              )}

              {/* Order Details */}
              <div className="border border-gray-200 overflow-hidden mb-8">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">Order Details</h2>
                    <span className="inline-flex items-center px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest border border-gray-200 text-gray-900">
                      {orderData.status}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="flex items-start">
                      <Calendar className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Order Date</p>
                        <p className="text-sm text-gray-900">{formatDate(orderData.date)}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Truck className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Shipping Method</p>
                        <p className="text-sm text-gray-900">{orderData.shipping_method}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <MapPin className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Shipping Address</p>
                        <p className="text-sm text-gray-900">
                          {orderData.shipping_address.name}<br />
                          {orderData.shipping_address.street}<br />
                          {orderData.shipping_address.city}, {orderData.shipping_address.state} {orderData.shipping_address.zip}<br />
                          {orderData.shipping_address.country}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <CreditCard className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Payment Method</p>
                        <p className="text-sm text-gray-900">{orderData.payment_method}</p>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="mt-8">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Order Items</h3>

                    <div className="overflow-hidden border border-gray-200">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th scope="col" className="px-6 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-gray-400">
                              Product
                            </th>
                            <th scope="col" className="px-6 py-3 text-right text-[10px] font-bold uppercase tracking-widest text-gray-400">
                              Price
                            </th>
                            <th scope="col" className="px-6 py-3 text-right text-[10px] font-bold uppercase tracking-widest text-gray-400">
                              Quantity
                            </th>
                            <th scope="col" className="px-6 py-3 text-right text-[10px] font-bold uppercase tracking-widest text-gray-400">
                              Total
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {orderData.items?.map((item) => {
                            const itemTotal = Number(item.price) * item.quantity;

                            return (
                              <tr key={item.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <div className="h-10 w-10 flex-shrink-0">
                                      <img
                                        className="h-10 w-10 object-cover"
                                        src={item.image ? getImageUrl(item.image) : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`}
                                        alt={item.name}
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src = `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`;
                                        }}
                                      />
                                    </div>
                                    <div className="ml-4">
                                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                                      {item.variants && Object.entries(item.variants).length > 0 && (
                                        <div className="text-xs text-gray-500 font-light mt-1">
                                          {Object.entries(item.variants).map(([key, value]) => (
                                            <span key={key} className="mr-2">
                                              {key}: <span className="text-gray-700">{String(value)}</span>
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                                  {formatCurrency(item.price, storeSettings as any, currencies as any)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                                  {item.quantity}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                  {formatCurrency(itemTotal, storeSettings as any, currencies as any)}
                                </td>
                              </tr>
                            );
                          })}
                          {orderData.subtotal && orderData.discount && orderData.discount > 0 && (
                            <tr>
                              <td colSpan={3} className="px-6 py-4 text-right text-sm text-gray-600">
                                Subtotal
                              </td>
                              <td className="px-6 py-4 text-right text-sm text-gray-600">
                                {formatCurrency(orderData.subtotal || 0, storeSettings as any, currencies as any)}
                              </td>
                            </tr>
                          )}
                          {orderData.discount && orderData.discount > 0 && (
                            <tr>
                              <td colSpan={3} className="px-6 py-4 text-right text-sm text-gray-900">
                                Discount {orderData.coupon_code && `(${orderData.coupon_code})`}
                              </td>
                              <td className="px-6 py-4 text-right text-sm text-gray-900">
                                -{formatCurrency(orderData.discount || 0, storeSettings as any, currencies as any)}
                              </td>
                            </tr>
                          )}
                          {orderData.shipping && orderData.shipping > 0 && (
                            <tr>
                              <td colSpan={3} className="px-6 py-4 text-right text-sm text-gray-600">
                                Shipping
                              </td>
                              <td className="px-6 py-4 text-right text-sm text-gray-600">
                                {formatCurrency(orderData.shipping || 0, storeSettings as any, currencies as any)}
                              </td>
                            </tr>
                          )}
                          {orderData.tax && orderData.tax > 0 && (
                            <tr>
                              <td colSpan={3} className="px-6 py-4 text-right text-sm text-gray-600">
                                Tax
                              </td>
                              <td className="px-6 py-4 text-right text-sm text-gray-600">
                                {formatCurrency(orderData.tax || 0, storeSettings as any, currencies as any)}
                              </td>
                            </tr>
                          )}
                          <tr className="bg-gray-50">
                            <td colSpan={3} className="px-6 py-4 text-right text-sm font-bold text-gray-900">
                              Total
                            </td>
                            <td className="px-6 py-4 text-right text-sm font-bold text-gray-900">
                              {formatCurrency(orderData.total || 0, storeSettings as any, currencies as any)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Next Steps */}
              <div className="border border-gray-200 overflow-hidden mb-8">
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-gray-400">What is Next?</h2>
                </div>

                <div className="p-6">
                  <div className="space-y-6">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <div className="flex items-center justify-center h-12 w-12 border border-gray-200 text-gray-900">
                          <Package className="h-6 w-6" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <h3 className="text-lg font-bold text-gray-900">Order Processing</h3>
                        <p className="mt-2 text-base text-gray-500">
                          We are currently processing your order. You will receive an email when your order ships.
                        </p>
                      </div>
                    </div>

                    <div className="flex">
                      <div className="flex-shrink-0">
                        <div className="flex items-center justify-center h-12 w-12 border border-gray-200 text-gray-900">
                          <Truck className="h-6 w-6" />
                        </div>
                      </div>
                      <div className="ml-4">
                        <h3 className="text-lg font-bold text-gray-900">Shipping</h3>
                        <p className="mt-2 text-base text-gray-500">
                          Your order will be shipped via {orderData.shipping_method}. You can track your order in your account.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                <Link
                  href={generateStoreUrl('store.my-orders', store)}
                  className="inline-flex justify-center items-center px-6 py-3 !bg-gray-900 hover:!bg-black text-white text-xs font-bold uppercase tracking-widest"
                >
                  View My Orders
                </Link>
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-flex justify-center items-center px-6 py-3 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 hover:text-gray-900 text-xs font-bold uppercase tracking-widest"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </StoreLayout>
    </>
  );
}
