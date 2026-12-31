import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Lock, Eye, EyeOff, ArrowLeft } from 'lucide-react';

interface FurnitureResetPasswordProps {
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
  token?: string;
  email?: string;
}

export default function FurnitureResetPassword({
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
  token = '',
  email = '',
}: FurnitureResetPasswordProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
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
        storeContent={storeContent}
        storeId={store.id}
        theme={store.theme || 'furniture-interior'}
      >
        <main className="min-h-screen bg-[#F5F2EC] overflow-x-hidden">
          {/* Main Reset Password Section */}
          <section className="py-16 lg:py-24">
            <div className="container mx-auto px-6 lg:px-12">
              <div className="max-w-6xl mx-auto">
                <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
                  
                  {/* Left - Security Content */}
                  <div className="space-y-8">
                    <div>
                      <h1 className="text-4xl lg:text-5xl font-serif text-[#2C2A28] leading-[1.1] mb-6">
                        Create new password
                      </h1>
                      <p className="text-lg text-[#2C2A28]/70 leading-relaxed font-light max-w-lg">
                        Choose a strong password to secure your furniture account and protect your collection.
                      </p>
                    </div>

                    {/* Security Points */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#9A7E64]/10 flex items-center justify-center">
                          <svg className="w-5 h-5 text-[#9A7E64]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-serif text-lg text-[#2C2A28]">Secure Protection</h3>
                          <p className="text-sm text-[#2C2A28]/60 font-light">Your account will be encrypted</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#9A7E64]/10 flex items-center justify-center">
                          <svg className="w-5 h-5 text-[#9A7E64]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-serif text-lg text-[#2C2A28]">Access Restored</h3>
                          <p className="text-sm text-[#2C2A28]/60 font-light">Full account functionality</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right - Arched Reset Form */}
                  <div className="relative">
                    {/* Decorative ambient shapes */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-[#9A7E64]/5 blur-3xl"></div>
                    <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-[#9A7E64]/10 blur-3xl"></div>
                    
                    {/* Arch Container */}
                    <div className="relative bg-white rounded-t-[4rem] rounded-b-[2rem] p-8 lg:p-10 shadow-2xl border-8 border-white">
                      <div className="mb-8">
                        <Link
                          href={generateStoreUrl('store.login', store)}
                          className="inline-flex items-center gap-2 text-[#9A7E64] hover:text-[#2C2A28] font-light text-sm transition-colors duration-300 mb-6"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          Back to Sign In
                        </Link>
                        <h2 className="text-3xl font-serif text-[#2C2A28] mb-2">New Password</h2>
                        <p className="text-[#2C2A28]/60 font-light">Enter your new secure password</p>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-6">
                        <input type="hidden" name="email" value={data.email} />
                        <input type="hidden" name="token" value={data.token} />

                        {/* Password Field */}
                        <div>
                          <label htmlFor="password" className="block text-sm font-medium text-[#2C2A28] mb-3">
                            New Password
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                              <Lock className="h-5 w-5 text-[#2C2A28]/40" />
                            </div>
                            <input
                              id="password"
                              type={showPassword ? 'text' : 'password'}
                              value={data.password}
                              onChange={(e) => setData('password', e.target.value)}
                              className={`w-full pl-14 pr-14 py-4 rounded-full border bg-white text-[#2C2A28] placeholder:text-[#2C2A28]/50 focus:outline-none focus:bg-white transition-all duration-500 ${
                                errors.password 
                                  ? 'border-red-400 focus:border-red-500' 
                                  : 'border-[#2C2A28]/20 focus:border-[#9A7E64]'
                              }`}
                              placeholder="Enter new password"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute inset-y-0 right-0 pr-5 flex items-center text-[#2C2A28]/40 hover:text-[#9A7E64] transition-colors"
                            >
                              {showPassword ? (
                                <EyeOff className="h-5 w-5" />
                              ) : (
                                <Eye className="h-5 w-5" />
                              )}
                            </button>
                          </div>
                          {errors.password && (
                            <p className="mt-2 text-sm text-red-600">{errors.password}</p>
                          )}
                        </div>

                        {/* Confirm Password Field */}
                        <div>
                          <label htmlFor="password_confirmation" className="block text-sm font-medium text-[#2C2A28] mb-3">
                            Confirm Password
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                              <Lock className="h-5 w-5 text-[#2C2A28]/40" />
                            </div>
                            <input
                              id="password_confirmation"
                              type={showConfirmPassword ? 'text' : 'password'}
                              value={data.password_confirmation}
                              onChange={(e) => setData('password_confirmation', e.target.value)}
                              className={`w-full pl-14 pr-14 py-4 rounded-full border bg-white text-[#2C2A28] placeholder:text-[#2C2A28]/50 focus:outline-none focus:bg-white transition-all duration-500 ${
                                errors.password_confirmation 
                                  ? 'border-red-400 focus:border-red-500' 
                                  : 'border-[#2C2A28]/20 focus:border-[#9A7E64]'
                              }`}
                              placeholder="Confirm new password"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute inset-y-0 right-0 pr-5 flex items-center text-[#2C2A28]/40 hover:text-[#9A7E64] transition-colors"
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="h-5 w-5" />
                              ) : (
                                <Eye className="h-5 w-5" />
                              )}
                            </button>
                          </div>
                          {errors.password_confirmation && (
                            <p className="mt-2 text-sm text-red-600">{errors.password_confirmation}</p>
                          )}
                          {errors.email && (
                            <p className="mt-2 text-sm text-red-600">{errors.email}</p>
                          )}
                        </div>

                        {/* Submit Button */}
                        <button
                          type="submit"
                          disabled={processing}
                          className="w-full !bg-[#2C2A28] text-white py-4 px-8 rounded-full font-light text-sm hover:!bg-[#9A7E64] transition-colors duration-500 flex items-center justify-center gap-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {processing ? (
                            <>
                              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Updating Password...
                            </>
                          ) : (
                            <>
                              <span>Reset Password</span>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                              </svg>
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}