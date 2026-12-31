import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

interface JewelryLoginProps {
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

export default function JewelryLogin({
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: JewelryLoginProps) {
  const [showPassword, setShowPassword] = useState(false);
  
  const { data, setData, post, processing, errors } = useForm({
    email: '',
    password: '',
    remember: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(generateStoreUrl('store.login', store));
  };

  return (
    <>
      <Head title={`Login - ${store.name}`} />
      
      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        theme={store.theme}
      >
        <style>{`
          .jewelry-login-form input:-webkit-autofill,
          .jewelry-login-form input:-webkit-autofill:hover,
          .jewelry-login-form input:-webkit-autofill:focus {
            -webkit-box-shadow: 0 0 0 1000px #ffffff inset !important;
            -webkit-text-fill-color: #0D3830 !important;
          }
        `}</style>
        <div className="bg-[#EAE0CB]">
          <section className="container mx-auto px-4 py-14 lg:px-12 lg:py-20">
            <div className="mx-auto max-w-2xl">
              <div className="border border-[#0D3830]/15 bg-white">
                <div className="border-b border-[#0D3830]/15 bg-[#0D3830] px-7 py-6 text-[#EAE0CB] md:px-9">
                  <h1 className="font-serif text-4xl leading-tight">Login</h1>
                  <p className="mt-2 text-sm text-[#EAE0CB]/65">Sign in to view your wishlist, cart, and order history.</p>
                </div>

                <div className="px-7 py-8 md:px-9 md:py-10">
                  <form onSubmit={handleSubmit} className="jewelry-login-form space-y-6">
                    <div className="space-y-2">
                      <label htmlFor="email" className="block text-sm font-medium text-[#0D3830]">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0D3830]/45" />
                        <input
                          id="email"
                          type="email"
                          value={data.email}
                          onChange={(e) => setData('email', e.target.value)}
                          className={`block w-full border bg-white px-4 py-3.5 pl-12 text-[#0D3830] placeholder:text-[#0D3830]/35 outline-none transition-colors ${
                            errors.email
                              ? 'border-red-300 focus:border-red-500'
                              : 'border-[#0D3830]/15 focus:border-[#0D3830]'
                          }`}
                          placeholder="you@example.com"
                          required
                        />
                      </div>
                      {errors.email && (
                        <p className="text-sm text-red-600">{errors.email}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <label htmlFor="password" className="block text-sm font-medium text-[#0D3830]">
                          Password
                        </label>
                        <Link
                          href={generateStoreUrl('store.forgot-password', store)}
                          className="text-sm font-medium text-[#0D3830]/65 transition-colors hover:text-[#0D3830]"
                        >
                          Forgot?
                        </Link>
                      </div>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0D3830]/45" />
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={data.password}
                          onChange={(e) => setData('password', e.target.value)}
                          className={`block w-full border bg-white px-4 py-3.5 pl-12 pr-12 text-[#0D3830] placeholder:text-[#0D3830]/35 outline-none transition-colors ${
                            errors.password
                              ? 'border-red-300 focus:border-red-500'
                              : 'border-[#0D3830]/15 focus:border-[#0D3830]'
                          }`}
                          placeholder="Password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 flex items-center px-4 text-[#0D3830]/55 transition-colors hover:text-[#0D3830]"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="text-sm text-red-600">{errors.password}</p>
                      )}
                    </div>

                    <label htmlFor="remember-me" className="flex items-center text-sm text-[#0D3830]/70">
                      <input
                        id="remember-me"
                        type="checkbox"
                        checked={data.remember}
                        onChange={(e) => setData('remember', e.target.checked)}
                        className="mr-3 h-4 w-4 border-[#0D3830]/25 text-[#0D3830] focus:ring-[#0D3830]"
                      />
                      Remember me
                    </label>

                    <button
                      type="submit"
                      disabled={processing}
                      className="flex w-full items-center justify-center !bg-[#0D3830] px-6 py-4 text-sm font-semibold !text-[#EAE0CB] transition-colors hover:!bg-[#082A25] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {processing ? 'Signing in...' : 'Sign In'}
                    </button>

                    <div className="border-t border-[#0D3830]/10 pt-5 text-center text-sm text-[#0D3830]/65">
                      New customer?{' '}
                      <Link
                        href={generateStoreUrl('store.register', store)}
                        className="font-semibold text-[#0D3830] transition-colors hover:text-[#082A25]"
                      >
                        Create Account
                      </Link>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </section>
        </div>
      </StoreLayout>
    </>
  );
}
