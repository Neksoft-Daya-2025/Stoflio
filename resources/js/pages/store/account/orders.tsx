import React from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import AccountLayout from '@/layouts/AccountLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

import { Eye, Package, ShoppingBag, ArrowRight } from 'lucide-react';
import { formatCurrency } from '@/utils/currency-formatter'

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

interface OrdersProps {
  orders: Order[];
  store: any;
  storeContent?: any;
  theme?: string;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  customer?: any;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

export default function Orders({
  orders = [],
  store = {},
  storeContent,
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  customer,
  customPages = [],
}: OrdersProps) {
  const actualTheme = store?.theme || theme;

  const [ThemeOrdersPage, setThemeOrdersPage] = React.useState<React.ComponentType<any> | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadThemeOrdersPage = async () => {
      if (actualTheme === 'default' || actualTheme === 'home-accessories') {
        setThemeOrdersPage(null);
        setIsLoading(false);
        return;
      }

      try {
        let ordersPageModule;
        switch (actualTheme) {
          case 'beauty-cosmetics':
            ordersPageModule = await import('@/pages/store/beauty-cosmetics/BeautyOrders');
            break;
          case 'fashion':
            ordersPageModule = await import('@/pages/store/fashion/FashionOrders');
            break;
          case 'electronics':
            ordersPageModule = await import('@/pages/store/electronics/ElectronicsOrders');
            break;
          case 'jewelry':
            ordersPageModule = await import('@/pages/store/jewelry/JewelryOrders');
            break;
          case 'watches':
            ordersPageModule = await import('@/pages/store/watches/WatchesOrders');
            break;
          case 'furniture-interior':
            ordersPageModule = await import('@/pages/store/furniture-interior/FurnitureOrders');
            break;
          case 'cars-automotive':
            ordersPageModule = await import('@/pages/store/cars-automotive/CarsOrders');
            break;
          case 'baby-kids':
            ordersPageModule = await import('@/pages/store/baby-kids/BabyKidsOrders');
            break;
          case 'perfume-fragrances':
            ordersPageModule = await import('@/pages/store/perfume-fragrances/PerfumeOrders');
            break;
          default:
            setThemeOrdersPage(null);
            setIsLoading(false);
            return;
        }
        setThemeOrdersPage(() => ordersPageModule.default);
      } catch (error) {
        console.error('Failed to load theme orders page:', error);
        setThemeOrdersPage(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadThemeOrdersPage();
  }, [actualTheme]);

  if (isLoading) {
    return null;
  }

  if (ThemeOrdersPage) {
    return (
      <ThemeOrdersPage
        orders={orders}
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

  // Fix: construct userName from customer prop if available
  const displayUserName = userName || customer?.full_name || 'Customer';

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-gray-900 text-white border-gray-900';
      case 'shipped':
        return 'bg-white text-gray-900 border-gray-900';
      case 'processing':
        return 'bg-white text-gray-600 border-gray-300';
      default:
        return 'bg-white text-gray-500 border-gray-200';
    }
  };

  return (
    <>
      <Head title={`My Orders - ${store.name}`} />

      <AccountLayout
        title="My Orders"
        description="Track and manage your order history"
        activeTab="orders"
        store={store}
        storeContent={storeContent}
        theme={theme}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        userName={displayUserName}
        customPages={customPages}
      >
        <div className="border border-gray-200">
          {/* Header */}
          <div className="p-6 md:p-8 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-gray-900 flex items-center justify-center">
                <ShoppingBag className="h-4 w-4 text-white" strokeWidth={1.5} />
              </div>
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-gray-900">Order History</h2>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  {orders.length > 0
                    ? `${orders.length} ${orders.length === 1 ? 'order' : 'orders'} on record`
                    : 'Check the status of recent orders'}
                </p>
              </div>
            </div>
          </div>

          {orders.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {orders.map((order) => (
                <div key={order.id} className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    {/* Left: Order Info */}
                    <div>
                      <div className="flex items-center gap-3 mb-1.5">
                        <h3 className="text-sm font-semibold text-gray-900">Order #{order.id}</h3>
                        <span className={`inline-flex items-center px-2 py-1 text-[10px] font-bold uppercase tracking-widest border ${getStatusStyle(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">
                        Placed on {formatDate(order.date)}
                      </p>
                    </div>

                    {/* Right: Total + Action */}
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Total</p>
                        <p className="text-base font-bold text-gray-900">
                          {formatCurrency(order.total, storeSettings, currencies)}
                        </p>
                      </div>
                      <Link
                        href={generateStoreUrl('store.order-detail', store, { orderNumber: order.id })}
                        target="_blank"
                        className="inline-flex items-center gap-2 px-5 py-2.5 border border-gray-200 text-xs font-bold uppercase tracking-widest text-gray-700 bg-white hover:border-gray-900 hover:text-gray-900 transition-colors focus:outline-none"
                      >
                        <Eye className="h-4 w-4" strokeWidth={1.5} />
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Empty State */
            <div className="p-10 md:p-16 text-center">
              <div className="w-16 h-16 bg-gray-50 border border-gray-100 flex items-center justify-center mx-auto mb-6">
                <Package className="h-7 w-7 text-gray-400" strokeWidth={1.5} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet</h3>
              <p className="text-sm text-gray-500 mb-8 max-w-sm mx-auto">
                You haven't placed any orders yet. Start shopping to see your orders here.
              </p>
              <Link
                href={generateStoreUrl('store.products', store)}
                className="inline-flex items-center gap-2 px-8 py-3 text-xs font-bold uppercase tracking-widest text-white !bg-gray-900 hover:!bg-black transition-colors focus:outline-none"
              >
                Start Shopping
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            </div>
          )}
        </div>
      </AccountLayout>
    </>
  );
}
