import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Mail, Lock, Eye, EyeOff, User } from 'lucide-react';

interface FurnitureRegisterProps {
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

export default function FurnitureRegister({
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: FurnitureRegisterProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { data, setData, post, processing, errors } = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    terms: false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(generateStoreUrl('store.register', store));
  };

  return (
    <>
      <Head title={`Register - ${store.name}`} />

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
          {/* Main Register Section */}
          <section className="py-16 lg:py-24">
            <div className="container mx-auto px-6 lg:px-12">
              <div className="max-w-6xl mx-auto">
                <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">

                  {/* Left - Welcome Content */}
                  <div className="space-y-8">
                    <div>
                      <h1 className="text-4xl lg:text-5xl font-serif text-[#2C2A28] leading-[1.1] mb-6">
                        Join our furniture family
                      </h1>
                      <p className="text-lg text-[#2C2A28]/70 leading-relaxed font-light max-w-lg">
                        Create your account to start building your dream space with our curated collection.
                      </p>
                    </div>

                    {/* Benefits */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#9A7E64]/10 flex items-center justify-center">
                          <svg className="w-5 h-5 text-[#9A7E64]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-serif text-lg text-[#2C2A28]">Wishlist & Cart</h3>
                          <p className="text-sm text-[#2C2A28]/60 font-light">Save favorites and manage purchases</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-[#9A7E64]/10 flex items-center justify-center">
                          <svg className="w-5 h-5 text-[#9A7E64]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-serif text-lg text-[#2C2A28]">Order Tracking</h3>
                          <p className="text-sm text-[#2C2A28]/60 font-light">Track orders and order history</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right - Arched Register Form */}
                  <div className="relative">
                    {/* Decorative ambient shapes */}
                    <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-[#9A7E64]/5 blur-3xl"></div>
                    <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-[#9A7E64]/10 blur-3xl"></div>

                    {/* Arch Container */}
                    <div className="relative bg-white rounded-t-[4rem] rounded-b-[2rem] p-8 lg:p-10 shadow-2xl border-8 border-white">
                      <div className="mb-8">
                        <h2 className="text-3xl font-serif text-[#2C2A28] mb-2">Create Account</h2>
                        <p className="text-[#2C2A28]/60 font-light">Join our furniture collection</p>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Name Field */}
                        <div>
                          <label htmlFor="name" className="block text-sm font-medium text-[#2C2A28] mb-3">
                            Full Name
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                              <User className="h-5 w-5 text-[#2C2A28]/40" />
                            </div>
                            <input
                              id="name"
                              type="text"
                              value={data.name}
                              onChange={(e) => setData('name', e.target.value)}
                              className={`w-full pl-14 pr-5 py-4 rounded-full border bg-white text-[#2C2A28] placeholder:text-[#2C2A28]/50 focus:outline-none focus:bg-white transition-all duration-500 ${errors.name
                                  ? 'border-red-400 focus:border-red-500'
                                  : 'border-[#2C2A28]/20 focus:border-[#9A7E64]'
                                }`}
                              placeholder="Enter your full name"
                              required
                            />
                          </div>
                          {errors.name && (
                            <p className="mt-2 text-sm text-red-600">{errors.name}</p>
                          )}
                        </div>

                        {/* Email Field */}
                        <div>
                          <label htmlFor="email" className="block text-sm font-medium text-[#2C2A28] mb-3">
                            Email Address
                          </label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                              <Mail className="h-5 w-5 text-[#2C2A28]/40" />
                            </div>
                            <input
                              id="email"
                              type="email"
                              value={data.email}
                              onChange={(e) => setData('email', e.target.value)}
                              className={`w-full pl-14 pr-5 py-4 rounded-full border bg-white text-[#2C2A28] placeholder:text-[#2C2A28]/50 focus:outline-none focus:bg-white transition-all duration-500 ${errors.email
                                  ? 'border-red-400 focus:border-red-500'
                                  : 'border-[#2C2A28]/20 focus:border-[#9A7E64]'
                                }`}
                              placeholder="your@email.com"
                              required
                            />
                          </div>
                          {errors.email && (
                            <p className="mt-2 text-sm text-red-600">{errors.email}</p>
                          )}
                        </div>

                        {/* Password Field */}
                        <div>
                          <label htmlFor="password" className="block text-sm font-medium text-[#2C2A28] mb-3">
                            Password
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
                              className={`w-full pl-14 pr-14 py-4 rounded-full border bg-white text-[#2C2A28] placeholder:text-[#2C2A28]/50 focus:outline-none focus:bg-white transition-all duration-500 ${errors.password
                                  ? 'border-red-400 focus:border-red-500'
                                  : 'border-[#2C2A28]/20 focus:border-[#9A7E64]'
                                }`}
                              placeholder="Create password"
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
                              className={`w-full pl-14 pr-14 py-4 rounded-full border bg-white text-[#2C2A28] placeholder:text-[#2C2A28]/50 focus:outline-none focus:bg-white transition-all duration-500 ${errors.password_confirmation
                                  ? 'border-red-400 focus:border-red-500'
                                  : 'border-[#2C2A28]/20 focus:border-[#9A7E64]'
                                }`}
                              placeholder="Confirm password"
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
                        </div>

                        {/* Terms Checkbox */}
                        <div className="flex items-start">
                          <input
                            id="terms"
                            type="checkbox"
                            checked={data.terms}
                            onChange={(e) => setData('terms', e.target.checked)}
                            className="mt-1 h-4 w-4 rounded border-[#2C2A28]/20 text-[#9A7E64] focus:ring-[#9A7E64] focus:ring-offset-0"
                          />
                          <label htmlFor="terms" className="ml-3 text-sm text-[#2C2A28]/70 font-light">
                            I agree to the{' '}
                            <Link
                              href="/terms"
                              className="text-[#9A7E64] hover:text-[#2C2A28] font-medium transition-colors duration-300"
                            >
                              Terms of Service
                            </Link>{' '}
                            and{' '}
                            <Link
                              href="/privacy"
                              className="text-[#9A7E64] hover:text-[#2C2A28] font-medium transition-colors duration-300"
                            >
                              Privacy Policy
                            </Link>
                          </label>
                        </div>
                        {errors.terms && (
                          <p className="text-sm text-red-600">{errors.terms}</p>
                        )}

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
                              Creating Account...
                            </>
                          ) : (
                            <>
                              <span>Create Account</span>
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                              </svg>
                            </>
                          )}
                        </button>
                      </form>

                      {/* Login Link */}
                      <div className="mt-8 pt-6 border-t border-[#2C2A28]/10 text-center">
                        <p className="text-[#2C2A28]/60 font-light">
                          Already part of our family?{' '}
                          <Link
                            href={generateStoreUrl('store.login', store)}
                            className="text-[#9A7E64] hover:text-[#2C2A28] font-medium transition-colors duration-300"
                          >
                            Sign In
                          </Link>
                        </p>
                      </div>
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