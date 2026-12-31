import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Eye, EyeOff, Lock, ArrowLeft } from 'lucide-react';

interface JewelryResetPasswordProps {
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  token?: string;
  email?: string;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
}

export default function JewelryResetPassword({
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  token = '',
  email = '',
  customPages = [],
}: JewelryResetPasswordProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

  const { data, setData, post, processing, errors } = useForm({
    email,
    token,
    password: '',
    password_confirmation: '',
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    post(generateStoreUrl('store.reset-password', store, { token }));
  };

  return (
    <>
      <Head title={`Reset Password - ${store.name || 'Store'}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store.id}
        store={store}
        theme={store.theme || 'jewelry'}
      >
        <style>{`
          .jewelry-auth-form input:-webkit-autofill,
          .jewelry-auth-form input:-webkit-autofill:hover,
          .jewelry-auth-form input:-webkit-autofill:focus {
            -webkit-box-shadow: 0 0 0 1000px #ffffff inset !important;
            -webkit-text-fill-color: #0D3830 !important;
          }
        `}</style>
        <div className="bg-[#EAE0CB]">
          <section className="container mx-auto px-4 py-14 lg:px-12 lg:py-20">
            <div className="mx-auto max-w-2xl">
              <div className="border border-[#0D3830]/15 bg-white">
                <div className="border-b border-[#0D3830]/15 bg-[#0D3830] px-7 py-6 text-[#EAE0CB] md:px-9">
                  <h1 className="font-serif text-4xl leading-tight">Reset Password</h1>
                  <p className="mt-2 text-sm text-[#EAE0CB]/65">Create a new password for your customer account.</p>
                </div>

                <div className="px-7 py-8 md:px-9 md:py-10">
                  <form onSubmit={handleSubmit} className="jewelry-auth-form space-y-6">
                    <input type="hidden" name="email" value={data.email} />
                    <input type="hidden" name="token" value={data.token} />

                    <div className="space-y-2">
                      <label htmlFor="password" className="block text-sm font-medium text-[#0D3830]">
                        New Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0D3830]/45" />
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={data.password}
                          onChange={(event) => setData('password', event.target.value)}
                          className={`block w-full border bg-white px-4 py-3.5 pl-12 pr-12 text-[#0D3830] placeholder:text-[#0D3830]/35 outline-none transition-colors ${
                            errors.password
                              ? 'border-red-300 focus:border-red-500'
                              : 'border-[#0D3830]/15 focus:border-[#0D3830]'
                          }`}
                          placeholder="New password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((value) => !value)}
                          className="absolute inset-y-0 right-0 flex items-center px-4 text-[#0D3830]/55 transition-colors hover:text-[#0D3830]"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.password && <p className="text-sm text-red-600">{errors.password}</p>}
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="password_confirmation" className="block text-sm font-medium text-[#0D3830]">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0D3830]/45" />
                        <input
                          id="password_confirmation"
                          type={showPasswordConfirmation ? 'text' : 'password'}
                          value={data.password_confirmation}
                          onChange={(event) => setData('password_confirmation', event.target.value)}
                          className={`block w-full border bg-white px-4 py-3.5 pl-12 pr-12 text-[#0D3830] placeholder:text-[#0D3830]/35 outline-none transition-colors ${
                            errors.password_confirmation
                              ? 'border-red-300 focus:border-red-500'
                              : 'border-[#0D3830]/15 focus:border-[#0D3830]'
                          }`}
                          placeholder="Confirm password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasswordConfirmation((value) => !value)}
                          className="absolute inset-y-0 right-0 flex items-center px-4 text-[#0D3830]/55 transition-colors hover:text-[#0D3830]"
                          aria-label={showPasswordConfirmation ? 'Hide password confirmation' : 'Show password confirmation'}
                        >
                          {showPasswordConfirmation ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.password_confirmation && <p className="text-sm text-red-600">{errors.password_confirmation}</p>}
                      {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
                    </div>

                    <button
                      type="submit"
                      disabled={processing}
                      className="flex w-full items-center justify-center !bg-[#0D3830] px-6 py-4 text-sm font-semibold !text-[#EAE0CB] transition-colors hover:!bg-[#082A25] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {processing ? 'Updating password...' : 'Reset Password'}
                    </button>

                    <div className="border-t border-[#0D3830]/10 pt-5 text-center text-sm text-[#0D3830]/65">
                      Back to account access?{' '}
                      <Link
                        href={generateStoreUrl('store.login', store)}
                        className="inline-flex items-center font-semibold text-[#0D3830] transition-colors hover:text-[#082A25]"
                      >
                        <ArrowLeft className="mr-1.5 h-4 w-4" />
                        Back to Login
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
