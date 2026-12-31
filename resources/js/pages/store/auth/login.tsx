import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Truck, RotateCcw } from 'lucide-react';

interface LoginProps {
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

export default function Login({
  store = {},
  storeContent = {},
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: LoginProps) {
  const [showPassword, setShowPassword] = useState(false);
  const { data, setData, post, processing, errors, reset } = useForm({
    email: '',
    password: '',
    remember: false,
  });

  const actualTheme = store?.theme || theme;

  const [ThemeLoginPage, setThemeLoginPage] = React.useState<React.ComponentType<any> | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadThemeLoginPage = async () => {
      if (actualTheme === 'default' || actualTheme === 'home-accessories') {
        setThemeLoginPage(null);
        setIsLoading(false);
        return;
      }

      try {
        let loginPageModule;
        switch (actualTheme) {
          case 'beauty-cosmetics':
            loginPageModule = await import('@/pages/store/beauty-cosmetics/BeautyLogin');
            break;
          case 'fashion':
            loginPageModule = await import('@/pages/store/fashion/FashionLogin');
            break;
          case 'electronics':
            loginPageModule = await import('@/pages/store/electronics/ElectronicsLogin');
            break;
          case 'jewelry':
            loginPageModule = await import('@/pages/store/jewelry/JewelryLogin');
            break;
          case 'watches':
            loginPageModule = await import('@/pages/store/watches/WatchesLogin');
            break;
          case 'furniture-interior':
            loginPageModule = await import('@/pages/store/furniture-interior/FurnitureLogin');
            break;
          case 'cars-automotive':
            loginPageModule = await import('@/pages/store/cars-automotive/CarsLogin');
            break;
          case 'baby-kids':
            loginPageModule = await import('@/pages/store/baby-kids/BabyKidsLogin');
            break;
          case 'perfume-fragrances':
            loginPageModule = await import('@/pages/store/perfume-fragrances/PerfumeLogin');
            break;
          default:
            setThemeLoginPage(null);
            setIsLoading(false);
            return;
        }
        setThemeLoginPage(() => loginPageModule.default);
      } catch (error) {
        console.error('Failed to load theme login page:', error);
        setThemeLoginPage(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadThemeLoginPage();
  }, [actualTheme]);

  if (isLoading) {
    return null;
  }

  if (ThemeLoginPage) {
    return (
      <ThemeLoginPage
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
    post(generateStoreUrl('store.login', store), { onFinish: () => reset('password') });
  };

  return (
    <>
      <Head title={`Sign In - ${store.name}`} />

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
        <div className={actualTheme === 'heritage' ? 'heritage-signin bg-white py-16 md:py-24' : 'bg-white py-16 md:py-24'}>
          <div className="container mx-auto px-4 lg:px-8">
            <div className="max-w-[480px] mx-auto">

              {/* Header */}
              <div className="text-center mb-10">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-3">Welcome Back</span>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-3">Sign In</h1>
                <p className="text-sm text-gray-500">Access your orders and personal settings</p>
              </div>

              {/* Form Card */}
              <div className="signin-card border border-gray-200 p-8 md:p-10">
                <form onSubmit={handleSubmit} className="space-y-6">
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
                        name="email"
                        autoComplete="email"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? 'signin-email-error' : undefined}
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
                      <p id="signin-email-error" role="alert" className="mt-1.5 text-xs text-red-600">{errors.email}</p>
                    )}
                  </div>

                  {/* Password */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label htmlFor="password" className="block text-xs font-bold uppercase tracking-widest text-gray-500">
                        Password
                      </label>
                      <Link
                        href={generateStoreUrl('store.forgot-password', store)}
                        className="text-[10px] font-bold uppercase tracking-widest text-gray-900 hover:text-gray-600 transition-colors"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
                      </div>
                      <input
                        id="password"
                        name="password"
                        autoComplete="current-password"
                        aria-invalid={!!errors.password}
                        aria-describedby={errors.password ? 'signin-password-error' : undefined}
                        type={showPassword ? 'text' : 'password'}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className={`block w-full pl-12 pr-12 py-3.5 border ${errors.password ? 'border-red-400' : 'border-gray-200'
                          } text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all`}
                        placeholder="Enter your password"
                        required
                      />
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                        <button
                          type="button"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          aria-pressed={showPassword}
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
                      <p id="signin-password-error" role="alert" className="mt-1.5 text-xs text-red-600">{errors.password}</p>
                    )}
                  </div>

                  {/* Remember Me */}
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      type="checkbox"
                      checked={data.remember}
                      onChange={(e) => setData('remember', e.target.checked)}
                      className="h-4 w-4 border-gray-300 text-gray-900 focus:ring-gray-900 cursor-pointer"
                    />
                    <label htmlFor="remember-me" className="ml-2.5 text-sm text-gray-600 cursor-pointer select-none">
                      Keep me signed in
                    </label>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={processing}
                    aria-busy={processing}
                    className={`w-full flex justify-center items-center py-4 px-4 text-xs font-bold uppercase tracking-widest text-white transition-colors disabled:opacity-50 ${actualTheme === 'heritage' ? 'signin-submit' : '!bg-gray-900 hover:!bg-black'}`}
                  >
                    {processing ? 'Signing In...' : 'Sign In'}
                    {!processing && <ArrowRight className="ml-2 h-4 w-4" />}
                  </button>
                </form>                
              </div>

              {/* Register Link */}
              <div className="mt-8 text-center">
                <p className="text-sm text-gray-500">
                  New to our store?{' '}
                  <Link
                    href={generateStoreUrl('store.register', store)}
                    className="font-bold text-gray-900 hover:text-gray-600 transition-colors"
                  >
                    Create an account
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
