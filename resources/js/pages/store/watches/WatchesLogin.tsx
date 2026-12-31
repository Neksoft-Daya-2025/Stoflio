import React, { useState } from 'react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, useForm, Link } from '@inertiajs/react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';

interface WatchesLoginProps {
  store: any;
  storeContent?: any;
  customPages?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
}

export default function WatchesLogin({ 
  store, 
  storeContent, 
  customPages = [], 
  cartCount = 0, 
  wishlistCount = 0, 
  isLoggedIn = false 
}: WatchesLoginProps) {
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
        storeId={store.id}
        theme={store.theme}
      >
        <div className="bg-[#F0F4F8] py-14 sm:py-18 lg:py-24">
          <div className="container mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">
            <div className="grid overflow-hidden rounded-sm border border-[#CAD5E2] bg-white shadow-[0_30px_80px_rgba(10,25,47,0.10)] lg:grid-cols-[0.82fr_1fr]">
              <aside className="bg-[#0A192F] p-8 text-white sm:p-10 lg:p-12">
                <div className="flex h-full flex-col justify-between gap-12">
                  <div>
                    <h1 className="font-serif text-4xl leading-tight text-white sm:text-5xl">Member Login</h1>
                    <p className="mt-5 max-w-sm text-sm leading-7 text-[#B8C2CF]">
                      Sign in to manage saved watches, orders, and collection details.
                    </p>
                  </div>

                  <div className="grid gap-4 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-1">
                    <div>
                      <p className="font-serif text-2xl text-[#C39F6F]">Curated</p>
                      <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-[#B8C2CF]">Watch Selection</p>
                    </div>
                    <div>
                      <p className="font-serif text-2xl text-[#C39F6F]">Secure</p>
                      <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-[#B8C2CF]">Account Access</p>
                    </div>
                  </div>
                </div>
              </aside>

              <section className="p-5 sm:p-8 lg:p-12">
                <div className="mx-auto max-w-xl rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-6 sm:p-8 lg:p-10">
                  <div className="mb-8 border-b border-[#CAD5E2] pb-6">
                    <div>
                      <h2 className="font-serif text-3xl text-[#0A192F]">Sign in</h2>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#0A192F]">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" />
                        <input
                          id="email"
                          type="email"
                          value={data.email}
                          onChange={(e) => setData('email', e.target.value)}
                          className="w-full rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-4 py-2.5 pl-12 text-sm text-[#0A192F] outline-none transition-colors duration-300 placeholder:text-[#64748B]/70 focus:border-[#C39F6F] focus:bg-white"
                          placeholder="you@example.com"
                          required
                        />
                      </div>
                      {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between gap-4">
                        <label htmlFor="password" className="block text-sm font-medium text-[#0A192F]">
                          Password
                        </label>
                        <Link
                          href={generateStoreUrl('store.forgot-password', store)}
                          className="text-xs font-bold uppercase tracking-[0.16em] text-[#0A192F] transition-colors duration-300 hover:text-[#C39F6F]"
                        >
                          Forgot?
                        </Link>
                      </div>
                      <div className="relative">
                        <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" />
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={data.password}
                          onChange={(e) => setData('password', e.target.value)}
                          className="w-full rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-4 py-2.5 pl-12 pr-12 text-sm text-[#0A192F] outline-none transition-colors duration-300 placeholder:text-[#64748B]/70 focus:border-[#C39F6F] focus:bg-white"
                          placeholder="Enter your password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] transition-colors duration-300 hover:text-[#C39F6F]"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.password && <p className="mt-2 text-sm text-red-600">{errors.password}</p>}
                    </div>

                    <label className="flex items-center gap-3 text-sm text-[#475569]">
                      <input
                        type="checkbox"
                        checked={data.remember}
                        onChange={(e) => setData('remember', e.target.checked)}
                        className="h-4 w-4 rounded-sm border-[#CAD5E2] text-[#0A192F] focus:ring-[#C39F6F]"
                      />
                      Remember me
                    </label>

                    <button
                      type="submit"
                      disabled={processing}
                      className="inline-flex w-full items-center justify-center gap-3 rounded-sm !border !border-[#0A192F] !bg-[#0A192F] px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] !text-white transition-colors duration-300 hover:!border-[#C39F6F] hover:!bg-[#C39F6F] hover:!text-white disabled:cursor-not-allowed disabled:!border-[#94A3B8] disabled:!bg-[#94A3B8]"
                    >
                      {processing ? 'Signing in' : 'Sign in'}
                      {!processing && <ArrowRight className="h-4 w-4" />}
                    </button>

                    <div className="text-center text-sm text-[#475569]">
                      <span>New to this store?</span>
                      <Link
                        href={generateStoreUrl('store.register', store)}
                        className="ml-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0A192F] transition-colors duration-300 hover:text-[#C39F6F]"
                      >
                        Create account
                      </Link>
                    </div>
                  </form>
                </div>
              </section>
            </div>
          </div>
        </div>
      </StoreLayout>
    </>
  );
}
