import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Mail, Lock, User, Eye, EyeOff } from 'lucide-react';

interface JewelryRegisterProps {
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

export default function JewelryRegister({
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: JewelryRegisterProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  
  const { data, setData, post, processing, errors } = useForm({
    first_name: '',
    last_name: '',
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
      <Head title={`Create Account - ${store.name}`} />
      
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
            <div className="mx-auto max-w-3xl">
              <div className="border border-[#0D3830]/15 bg-white">
                <div className="border-b border-[#0D3830]/15 bg-[#0D3830] px-7 py-6 text-[#EAE0CB] md:px-9">
                  <h1 className="font-serif text-4xl leading-tight">Create Account</h1>
                  <p className="mt-2 text-sm text-[#EAE0CB]/65">Create your account to save pieces and checkout faster.</p>
                </div>

                <div className="px-7 py-8 md:px-9 md:py-10">
                  <form onSubmit={handleSubmit} className="jewelry-auth-form space-y-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label htmlFor="first_name" className="block text-sm font-medium text-[#0D3830]">First Name</label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0D3830]/45" />
                          <input
                            id="first_name"
                            type="text"
                            value={data.first_name}
                            onChange={(e) => setData('first_name', e.target.value)}
                            className={`block w-full border bg-white px-4 py-3.5 pl-12 text-[#0D3830] placeholder:text-[#0D3830]/35 outline-none transition-colors ${errors.first_name ? 'border-red-300 focus:border-red-500' : 'border-[#0D3830]/15 focus:border-[#0D3830]'}`}
                            placeholder="First name"
                            required
                          />
                        </div>
                        {errors.first_name && <p className="text-sm text-red-600">{errors.first_name}</p>}
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="last_name" className="block text-sm font-medium text-[#0D3830]">Last Name</label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0D3830]/45" />
                          <input
                            id="last_name"
                            type="text"
                            value={data.last_name}
                            onChange={(e) => setData('last_name', e.target.value)}
                            className={`block w-full border bg-white px-4 py-3.5 pl-12 text-[#0D3830] placeholder:text-[#0D3830]/35 outline-none transition-colors ${errors.last_name ? 'border-red-300 focus:border-red-500' : 'border-[#0D3830]/15 focus:border-[#0D3830]'}`}
                            placeholder="Last name"
                            required
                          />
                        </div>
                        {errors.last_name && <p className="text-sm text-red-600">{errors.last_name}</p>}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="block text-sm font-medium text-[#0D3830]">Email Address</label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0D3830]/45" />
                        <input
                          id="email"
                          type="email"
                          value={data.email}
                          onChange={(e) => setData('email', e.target.value)}
                          className={`block w-full border bg-white px-4 py-3.5 pl-12 text-[#0D3830] placeholder:text-[#0D3830]/35 outline-none transition-colors ${errors.email ? 'border-red-300 focus:border-red-500' : 'border-[#0D3830]/15 focus:border-[#0D3830]'}`}
                          placeholder="you@example.com"
                          required
                        />
                      </div>
                      {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <label htmlFor="password" className="block text-sm font-medium text-[#0D3830]">Password</label>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0D3830]/45" />
                          <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className={`block w-full border bg-white px-4 py-3.5 pl-12 pr-12 text-[#0D3830] placeholder:text-[#0D3830]/35 outline-none transition-colors ${errors.password ? 'border-red-300 focus:border-red-500' : 'border-[#0D3830]/15 focus:border-[#0D3830]'}`}
                            placeholder="Password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 flex items-center px-4 text-[#0D3830]/55 transition-colors hover:text-[#0D3830]"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                        {errors.password && <p className="text-sm text-red-600">{errors.password}</p>}
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="password_confirmation" className="block text-sm font-medium text-[#0D3830]">Confirm Password</label>
                        <div className="relative">
                          <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#0D3830]/45" />
                          <input
                            id="password_confirmation"
                            type={showPasswordConfirmation ? 'text' : 'password'}
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            className={`block w-full border bg-white px-4 py-3.5 pl-12 pr-12 text-[#0D3830] placeholder:text-[#0D3830]/35 outline-none transition-colors ${errors.password_confirmation ? 'border-red-300 focus:border-red-500' : 'border-[#0D3830]/15 focus:border-[#0D3830]'}`}
                            placeholder="Confirm password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                            className="absolute inset-y-0 right-0 flex items-center px-4 text-[#0D3830]/55 transition-colors hover:text-[#0D3830]"
                            aria-label={showPasswordConfirmation ? 'Hide password' : 'Show password'}
                          >
                            {showPasswordConfirmation ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                        {errors.password_confirmation && <p className="text-sm text-red-600">{errors.password_confirmation}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="terms" className="flex items-start text-sm leading-6 text-[#0D3830]/70">
                        <input
                          id="terms"
                          type="checkbox"
                          checked={data.terms}
                          onChange={(e) => setData('terms', e.target.checked)}
                          className="mr-3 mt-1 h-4 w-4 border-[#0D3830]/25 text-[#0D3830] focus:ring-[#0D3830]"
                          required
                        />
                        <span>
                          I agree to the <Link href="#" className="font-medium text-[#0D3830] hover:underline">Terms of Service</Link> and <Link href="#" className="font-medium text-[#0D3830] hover:underline">Privacy Policy</Link>
                        </span>
                      </label>
                      {errors.terms && <p className="mt-2 text-sm text-red-600">{errors.terms}</p>}
                    </div>

                    <button
                      type="submit"
                      disabled={processing}
                      className="flex w-full items-center justify-center !bg-[#0D3830] px-6 py-4 text-sm font-semibold !text-[#EAE0CB] transition-colors hover:!bg-[#082A25] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {processing ? 'Creating account...' : 'Create Account'}
                    </button>

                    <div className="border-t border-[#0D3830]/10 pt-5 text-center text-sm text-[#0D3830]/65">
                      Already have an account?{' '}
                      <Link
                        href={generateStoreUrl('store.login', store)}
                        className="font-semibold text-[#0D3830] transition-colors hover:text-[#082A25]"
                      >
                        Sign In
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
