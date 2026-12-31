import React from 'react';
import { Link } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';
import StoreLayout from '@/layouts/StoreLayout';
import { User, Package, LogOut, ChevronRight } from 'lucide-react';

interface AccountLayoutProps {
  children: React.ReactNode;
  title: string;
  description?: string;
  activeTab: 'profile' | 'orders' | 'payment' | 'wishlist';
  store: any;
  storeContent?: any;
  theme?: string;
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

export default function AccountLayout({
  children,
  title,
  description,
  activeTab,
  store = {},
  storeContent,
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  customPages = [],
}: AccountLayoutProps) {
  const tabs = [
    {
      id: 'profile',
      name: 'My Profile',
      icon: User,
      route: 'store.my-profile',
    },
    {
      id: 'orders',
      name: 'My Orders',
      icon: Package,
      route: 'store.my-orders',
    },
  ];

  return (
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
      theme={store.theme}
    >
      {/* Breadcrumb */}
      <div className="bg-gray-50 py-4">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center text-[10px] font-bold uppercase tracking-widest">
            <Link
              href={generateStoreUrl('store.home', store)}
              className="text-gray-400 hover:text-gray-900 transition-colors"
            >
              Home
            </Link>
            <ChevronRight className="h-3 w-3 mx-2 text-gray-300" />
            <span className="text-gray-900">{title}</span>
          </div>
        </div>
      </div>

      {/* Page Header */}
      <div className="bg-white py-12 md:py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-400 block mb-3">
            My Account
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-2">
            {title}
          </h1>
          {description && (
            <p className="text-gray-500 text-sm">{description}</p>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="bg-white py-12 md:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-12">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* User Info Card */}
              <div className="border border-gray-200 p-6 mb-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-gray-900 text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{userName}</p>
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <nav className="border border-gray-200">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <Link
                      key={tab.id}
                      href={route(tab.route, store.slug || store.theme || 'demo')}
                      className={`flex items-center px-5 py-3.5 border-b border-gray-100 last:border-b-0 transition-colors ${
                        isActive
                          ? 'bg-gray-900 text-white'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 mr-3 flex-shrink-0 ${
                          isActive ? 'text-white' : 'text-gray-400'
                        }`}
                        strokeWidth={1.5}
                      />
                      <span className="text-xs font-bold uppercase tracking-widest">
                        {tab.name}
                      </span>
                    </Link>
                  );
                })}
                <Link
                  href={generateStoreUrl('store.logout', store)}
                  method="post"
                  as="button"
                  className="flex items-center px-5 py-3.5 text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors w-full text-left"
                >
                  <LogOut
                    className="h-4 w-4 text-gray-400 mr-3 flex-shrink-0"
                    strokeWidth={1.5}
                  />
                  <span className="text-xs font-bold uppercase tracking-widest">
                    Logout
                  </span>
                </Link>
              </nav>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {children}
            </div>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}
