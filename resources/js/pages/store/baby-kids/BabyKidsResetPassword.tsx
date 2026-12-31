import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BabyKidsResetPasswordProps {
  store: any;
  storeContent: any;
  customPages: any[];
  cartCount: number;
  wishlistCount: number;
  isLoggedIn: boolean;
  token?: string;
  email?: string;
}

export default function BabyKidsResetPassword({
  store,
  storeContent,
  customPages,
  cartCount,
  wishlistCount,
  isLoggedIn,
  token = '',
  email = '',
}: BabyKidsResetPasswordProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const primaryColor = storeContent?.theme_colors?.primary || '#917EAD';

  const { data, setData, post, processing, errors } = useForm({
    email,
    token,
    password: '',
    password_confirmation: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(generateStoreUrl('store.reset-password', store, { token }));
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
                  Set a new password.
                </h1>
                <p className="text-[#837398] font-medium text-base lg:text-lg leading-relaxed max-w-sm">
                  Choose a strong, unique password to keep your boutique account safe and secure.
                </p>

                {/* Security hints */}
                <div className="mt-10 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-[#917EAD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-[#837398]">At least 8 characters</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-[#917EAD]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-[#837398]">Both passwords must match</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel - Form Area */}
            <div className="lg:w-7/12 p-10 lg:p-16 xl:p-20 bg-white flex items-center">
              <div className="max-w-md mx-auto w-full">
                <h2 className="text-2xl font-extrabold text-[#342A45] mb-2">Create new password</h2>
                <p className="text-[#837398] text-sm font-medium mb-10">Enter and confirm your new password below.</p>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <input type="hidden" name="email" value={data.email} />
                  <input type="hidden" name="token" value={data.token} />

                  {/* New Password */}
                  <div>
                    <label htmlFor="password" className="block text-sm font-bold text-[#837398] mb-2 pl-1">
                      New Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className={`h-5 w-5 ${errors.password ? 'text-red-400' : 'text-[#837398]'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className={`w-full pl-12 pr-12 py-3.5 rounded-2xl border bg-[#EFECF3] text-sm font-medium text-[#342A45] placeholder:text-[#A99CB8] focus:bg-white focus:outline-none transition-all duration-300 ${
                          errors.password ? 'border-red-300 focus:border-red-400 focus:ring-1 focus:ring-red-400/20' : 'border-transparent focus:border-[#917EAD] focus:ring-1 focus:ring-[#917EAD]/20'
                        }`}
                        placeholder="Enter new password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#837398] hover:text-[#342A45] transition-colors"
                      >
                        {showPassword ? (
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.password}</p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label htmlFor="password_confirmation" className="block text-sm font-bold text-[#837398] mb-2 pl-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <svg className={`h-5 w-5 ${errors.password_confirmation ? 'text-red-400' : 'text-[#837398]'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      </div>
                      <input
                        id="password_confirmation"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        className={`w-full pl-12 pr-12 py-3.5 rounded-2xl border bg-[#EFECF3] text-sm font-medium text-[#342A45] placeholder:text-[#A99CB8] focus:bg-white focus:outline-none transition-all duration-300 ${
                          errors.password_confirmation ? 'border-red-300 focus:border-red-400 focus:ring-1 focus:ring-red-400/20' : 'border-transparent focus:border-[#917EAD] focus:ring-1 focus:ring-[#917EAD]/20'
                        }`}
                        placeholder="Confirm new password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#837398] hover:text-[#342A45] transition-colors"
                      >
                        {showConfirmPassword ? (
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                    {errors.password_confirmation && (
                      <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.password_confirmation}</p>
                    )}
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
                          <span>Updating Password...</span>
                        </>
                      ) : (
                        <span>Reset Password</span>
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
