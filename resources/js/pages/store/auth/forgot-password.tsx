import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

import { Mail, ArrowLeft, KeyRound, ShieldCheck, Clock, ArrowRight } from 'lucide-react';

interface ForgotPasswordProps {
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

export default function ForgotPassword({
  store = {},
  storeContent,
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: ForgotPasswordProps) {
  const { data, setData, post, processing, errors } = useForm({
    email: '',
  });

  const actualTheme = store?.theme || theme;

  const [ThemeForgotPasswordPage, setThemeForgotPasswordPage] = React.useState<React.ComponentType<any> | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const loadThemeForgotPasswordPage = async () => {
      if (actualTheme === 'default' || actualTheme === 'home-accessories') {
        setThemeForgotPasswordPage(null);
        setIsLoading(false);
        return;
      }

      try {
        let forgotPasswordPageModule;
        switch (actualTheme) {
          case 'beauty-cosmetics':
            forgotPasswordPageModule = await import('@/pages/store/beauty-cosmetics/BeautyForgotPassword');
            break;
          case 'fashion':
            forgotPasswordPageModule = await import('@/pages/store/fashion/FashionForgotPassword');
            break;
          case 'electronics':
            forgotPasswordPageModule = await import('@/pages/store/electronics/ElectronicsForgotPassword');
            break;
          case 'jewelry':
            forgotPasswordPageModule = await import('@/pages/store/jewelry/JewelryForgotPassword');
            break;
          case 'watches':
            forgotPasswordPageModule = await import('@/pages/store/watches/WatchesForgotPassword');
            break;
          case 'furniture-interior':
            forgotPasswordPageModule = await import('@/pages/store/furniture-interior/FurnitureForgotPassword');
            break;
          case 'cars-automotive':
            forgotPasswordPageModule = await import('@/pages/store/cars-automotive/CarsForgotPassword');
            break;
          case 'baby-kids':
            forgotPasswordPageModule = await import('@/pages/store/baby-kids/BabyKidsLogin');
            break;
          case 'perfume-fragrances':
            forgotPasswordPageModule = await import('@/pages/store/perfume-fragrances/PerfumeForgotPassword');
            break;
          default:
            setThemeForgotPasswordPage(null);
            setIsLoading(false);
            return;
        }
        setThemeForgotPasswordPage(() => forgotPasswordPageModule.default);
      } catch (error) {
        console.error('Failed to load theme forgot password page:', error);
        setThemeForgotPasswordPage(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadThemeForgotPasswordPage();
  }, [actualTheme]);

  if (isLoading) {
    return null;
  }

  if (ThemeForgotPasswordPage) {
    return (
      <ThemeForgotPasswordPage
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
    post(generateStoreUrl('store.forgot-password', store));
  };

  return (
    <>
      <Head title={`Reset Password - ${store.name}`} />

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

        <div className="bg-white py-16 md:py-24">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="max-w-[480px] mx-auto">

              {/* Header */}
              <div className="text-center mb-10">
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-3">Account Recovery</span>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-3">Forgot Password?</h1>
                <p className="text-sm text-gray-500">Enter your email and we'll send you a reset link</p>
              </div>

              {/* Form Card */}
              <div className="border border-gray-200 p-8 md:p-10">
                <form onSubmit={handleSubmit} className="space-y-6">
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

                  <button
                    type="submit"
                    disabled={processing}
                    className="w-full flex justify-center items-center py-4 px-4 text-xs font-bold uppercase tracking-widest text-white !bg-gray-900 hover:!bg-black transition-colors disabled:opacity-50"
                  >
                    {processing ? 'Sending...' : 'Send Reset Link'}
                    {!processing && <ArrowRight className="ml-2 h-4 w-4" />}
                  </button>
                </form>

                {/* Back to Login */}
                <div className="mt-6 text-center">
                  <Link
                    href={generateStoreUrl('store.login', store)}
                    className="inline-flex items-center text-sm font-bold text-gray-900 hover:text-gray-600 transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" strokeWidth={2} />
                    Back to Sign In
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </div>
      </StoreLayout>
    </>
  );
}
