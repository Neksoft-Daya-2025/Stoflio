import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BabyKidsForgotPasswordProps {
  store: any;
  storeContent: any;
  customPages: any[];
  cartCount: number;
  wishlistCount: number;
  isLoggedIn: boolean;
  status?: string;
}

export default function BabyKidsForgotPassword({
  store,
  storeContent,
  customPages,
  cartCount,
  wishlistCount,
  isLoggedIn,
  status
}: BabyKidsForgotPasswordProps) {
  const primaryColor = storeContent?.theme_colors?.primary || '#917EAD';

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
        storeId={store.id}
        storeContent={storeContent}
        theme={store.theme || 'baby-kids'}
      >
        <main className="min-h-screen bg-[#EFECF3] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
          
          <div className="max-w-5xl w-full bg-white rounded-[2.5rem] shadow-sm border border-[#EAE4F2] overflow-hidden flex flex-col lg:flex-row">
            
            {/* Left Panel - Brand/Welcome Area */}
            <div className="lg:w-5/12 bg-[#EAE4F2] p-10 lg:p-14 flex flex-col justify-start relative overflow-hidden">
              {/* Subtle Decorative Shapes */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/40 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#917EAD]/10 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
              
              <div className="relative z-10">
                <Link href={generateStoreUrl('store.login', store)} className="inline-flex items-center gap-2 text-[#917EAD] hover:text-[#342A45] font-bold text-sm transition-colors mb-16">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to Sign In
                </Link>

                <h1 className="text-4xl lg:text-5xl font-extrabold text-[#342A45] leading-tight tracking-tight mb-4">
                  Forgot your password?
                </h1>
                <p className="text-[#837398] font-medium text-base lg:text-lg leading-relaxed max-w-sm">
                  No worries! Enter your email address below and we'll send you a link to reset your password.
                </p>
              </div>
            </div>

            {/* Right Panel - Form Area */}
            <div className="lg:w-7/12 p-10 lg:p-16 xl:p-20 bg-white flex items-center">
              <div className="max-w-md mx-auto w-full">
                <h2 className="text-2xl font-extrabold text-[#342A45] mb-2">Reset your password</h2>
                <p className="text-[#837398] text-sm font-medium mb-10">We'll send a reset link to your email.</p>

                {/* Success Status */}
                {status && (
                  <div className="mb-8 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-start gap-3">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="text-sm font-bold text-green-700">{status}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-bold text-[#837398] mb-2 pl-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className={`h-5 w-5 ${errors.email ? 'text-red-400' : 'text-[#837398]'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className={`w-full pl-12 pr-4 py-3.5 rounded-2xl border bg-[#EFECF3] text-sm font-medium text-[#342A45] placeholder:text-[#A99CB8] focus:bg-white focus:outline-none transition-all duration-300 ${
                          errors.email ? 'border-red-300 focus:border-red-400 focus:ring-1 focus:ring-red-400/20' : 'border-transparent focus:border-[#917EAD] focus:ring-1 focus:ring-[#917EAD]/20'
                        }`}
                        placeholder="name@example.com"
                        required
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.email}</p>
                    )}
                  </div>

                  {/* Submit */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={processing}
                      style={{ backgroundColor: primaryColor }}
                      className="w-full text-white py-4 px-6 rounded-2xl font-extrabold text-sm transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                    >
                      {processing ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Sending Link...</span>
                        </>
                      ) : (
                        <span>Send Reset Link</span>
                      )}
                    </button>
                  </div>
                </form>

                {/* Back to login */}
                <div className="mt-10 pt-8 border-t border-[#EAE4F2] text-center">
                  <p className="text-[#837398] text-sm font-medium">
                    Remembered your password?{' '}
                    <Link
                      href={generateStoreUrl('store.login', store)}
                      className="text-[#342A45] hover:text-[#917EAD] font-extrabold transition-colors"
                    >
                      Sign In
                    </Link>
                  </p>
                </div>
              </div>
            </div>
            
          </div>
        </main>
      </StoreLayout>
    </>
  );
}