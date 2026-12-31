import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Mail, ArrowLeft } from 'lucide-react';

interface JewelryForgotPasswordProps {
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
  status?: string;
}

export default function JewelryForgotPassword({
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
  status,
}: JewelryForgotPasswordProps) {
  const { data, setData, post, processing, errors } = useForm({
    email: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(generateStoreUrl('store.forgot-password', store));
  };

  return (
    <>
      <Head title={`Forgot Password - ${store.name}`} />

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
                  <h1 className="font-serif text-4xl leading-tight">Forgot Password</h1>
                  <p className="mt-2 text-sm text-[#EAE0CB]/65">Enter your email and we will send a reset link.</p>
                </div>

                <div className="px-7 py-8 md:px-9 md:py-10">
                  {status && (
                    <div className="mb-6 border border-[#0D3830]/15 bg-[#EAE0CB] p-4 text-sm text-[#0D3830]">
                      {status}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="jewelry-auth-form space-y-6">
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

                    <button
                      type="submit"
                      disabled={processing}
                      className="flex w-full items-center justify-center !bg-[#0D3830] px-6 py-4 text-sm font-semibold !text-[#EAE0CB] transition-colors hover:!bg-[#082A25] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {processing ? 'Sending link...' : 'Send Reset Link'}
                    </button>

                    <div className="border-t border-[#0D3830]/10 pt-5 text-center text-sm text-[#0D3830]/65">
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
