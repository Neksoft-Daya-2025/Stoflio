import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

import { Mail, Lock, User, Eye, EyeOff, ArrowRight, ShieldCheck, Truck, RotateCcw } from 'lucide-react';

interface RegisterProps {
  store: any;
  storeContent?: any;
  theme?: string;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

export default function Register({
  store = {},
  storeContent = {},
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: RegisterProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const { data, setData, post, processing, errors } = useForm({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const actualTheme = store?.theme || theme;

  const [ThemeRegisterPage, setThemeRegisterPage] = React.useState<React.ComponentType<any> | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadThemeRegisterPage = async () => {
      if (actualTheme === 'default' || actualTheme === 'home-accessories') {
        setThemeRegisterPage(null);
        setIsLoading(false);
        return;
      }

      try {
        let registerPageModule;
        switch (actualTheme) {
          case 'beauty-cosmetics':
            registerPageModule = await import('@/pages/store/beauty-cosmetics/BeautyRegister');
            break;
          case 'fashion':
            registerPageModule = await import('@/pages/store/fashion/FashionRegister');
            break;
          case 'electronics':
            registerPageModule = await import('@/pages/store/electronics/ElectronicsRegister');
            break;
          case 'jewelry':
            registerPageModule = await import('@/pages/store/jewelry/JewelryRegister');
            break;
          case 'watches':
            registerPageModule = await import('@/pages/store/watches/WatchesRegister');
            break;
          case 'furniture-interior':
            registerPageModule = await import('@/pages/store/furniture-interior/FurnitureRegister');
            break;
          case 'cars-automotive':
            registerPageModule = await import('@/pages/store/cars-automotive/CarsRegister');
            break;
          case 'baby-kids':
            registerPageModule = await import('@/pages/store/baby-kids/BabyKidsLogin');
            break;
          case 'perfume-fragrances':
            registerPageModule = await import('@/pages/store/perfume-fragrances/PerfumeRegister');
            break;
          default:
            setThemeRegisterPage(null);
            setIsLoading(false);
            return;
        }
        setThemeRegisterPage(() => registerPageModule.default);
      } catch (error) {
        console.error('Failed to load theme register page:', error);
        setThemeRegisterPage(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadThemeRegisterPage();
  }, [actualTheme]);

  if (isLoading) {
    return null;
  }

  if (ThemeRegisterPage) {
    return (
      <ThemeRegisterPage
        store={store}
        storeContent={storeContent}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
      />
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(generateStoreUrl('store.register', store));
  };

  return (
    <>
      <Head title={`Create Account - ${store.name}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store.id}
        theme={store.theme || theme}
      >

        {/* Main Content */}
        <div className="bg-white py-16 md:py-24">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="max-w-[480px] mx-auto">

              {/* Header */}
              <div className="text-center mb-10">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-3">Get Started</span>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-3">Create Account</h1>
                <p className="text-sm text-gray-500">Join us for exclusive offers and a personalized experience</p>
              </div>

              {/* Form Card */}
              <div className="border border-gray-200 p-8 md:p-10">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name Row */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="first_name" className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                        First Name
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <User className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
                        </div>
                        <input
                          id="first_name"
                          type="text"
                          value={data.first_name}
                          onChange={(e) => setData('first_name', e.target.value)}
                          className={`block w-full pl-12 pr-4 py-3.5 border ${errors.first_name ? 'border-red-400' : 'border-gray-200'
                            } text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all`}
                          placeholder="John"
                          required
                        />
                      </div>
                      {errors.first_name && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.first_name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="last_name" className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                        Last Name
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <User className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
                        </div>
                        <input
                          id="last_name"
                          type="text"
                          value={data.last_name}
                          onChange={(e) => setData('last_name', e.target.value)}
                          className={`block w-full pl-12 pr-4 py-3.5 border ${errors.last_name ? 'border-red-400' : 'border-gray-200'
                            } text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all`}
                          placeholder="Doe"
                          required
                        />
                      </div>
                      {errors.last_name && (
                        <p className="mt-1.5 text-xs text-red-600">{errors.last_name}</p>
                      )}
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
                      </div>
                      <input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className={`block w-full pl-12 pr-4 py-3.5 border ${errors.email ? 'border-red-400' : 'border-gray-200'
                          } text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all`}
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>
                    )}
                  </div>

                  {/* Password */}
                  <div>
                    <label htmlFor="password" className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
                      </div>
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className={`block w-full pl-12 pr-12 py-3.5 border ${errors.password ? 'border-red-400' : 'border-gray-200'
                          } text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all`}
                        placeholder="Min. 8 characters"
                        required
                      />
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" strokeWidth={1.5} />
                          ) : (
                            <Eye className="h-5 w-5" strokeWidth={1.5} />
                          )}
                        </button>
                      </div>
                    </div>
                    {errors.password && (
                      <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label htmlFor="password-confirmation" className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
                      </div>
                      <input
                        id="password-confirmation"
                        type={showPasswordConfirmation ? 'text' : 'password'}
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        className={`block w-full pl-12 pr-12 py-3.5 border ${errors.password_confirmation ? 'border-red-400' : 'border-gray-200'
                          } text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all`}
                        placeholder="Repeat your password"
                        required
                      />
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                        <button
                          type="button"
                          onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                          className="text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                        >
                          {showPasswordConfirmation ? (
                            <EyeOff className="h-5 w-5" strokeWidth={1.5} />
                          ) : (
                            <Eye className="h-5 w-5" strokeWidth={1.5} />
                          )}
                        </button>
                      </div>
                    </div>
                    {errors.password_confirmation && (
                      <p className="mt-1.5 text-xs text-red-600">{errors.password_confirmation}</p>
                    )}
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={processing}
                    className="w-full flex justify-center items-center py-4 px-4 text-xs font-bold uppercase tracking-widest text-white !bg-gray-900 hover:!bg-black transition-colors disabled:opacity-50"
                  >
                    {processing ? 'Creating Account...' : 'Create Account'}
                    {!processing && <ArrowRight className="ml-2 h-4 w-4" />}
                  </button>
                </form>                
              </div>

              {/* Login Link */}
              <div className="mt-8 text-center">
                <p className="text-sm text-gray-500">
                  Already have an account?{' '}
                  <Link
                    href={generateStoreUrl('store.login', store)}
                    className="font-bold text-gray-900 hover:text-gray-600 transition-colors"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </StoreLayout>
    </>
  );
}
