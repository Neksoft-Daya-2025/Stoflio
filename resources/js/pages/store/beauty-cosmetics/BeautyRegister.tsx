import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';

interface BeautyRegisterProps {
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

export default function BeautyRegister({
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
}: BeautyRegisterProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { data, setData, post, processing, errors } = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    terms: false,
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    post(generateStoreUrl('store.register', store));
  };

  return (
    <>
      <Head title={`Register - ${store.name || 'Store'}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages.length > 0 ? customPages : undefined}
        storeContent={storeContent}
        storeId={store.id}
        store={store}
        theme={store.theme || 'beauty-cosmetics'}
      >
        <main className="bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <section className="bg-white py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,0.85fr)_560px] lg:items-center">
                <section className="border-b border-[var(--primary-light)] pb-8 lg:border-r lg:border-b-0 lg:pr-12">
                  <span className="mb-5 block h-px w-16 bg-[var(--primary)]"></span>
                  <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">Create Account</h1>
                  <p className="mt-4 max-w-md text-sm leading-6 text-gray-500">Create a customer account for faster checkout and saved beauty picks.</p>
                  <Link
                    href={generateStoreUrl('store.login', store)}
                    className="mt-7 inline-flex items-center justify-center rounded-lg border border-[var(--primary)] px-6 py-3.5 text-sm font-bold uppercase tracking-[0.16em] text-[var(--primary)] transition-colors hover:bg-[var(--primary)] hover:text-white"
                  >
                    Sign In
                  </Link>
                </section>

                <section className="rounded-2xl border border-[var(--primary-light)] bg-white p-6 shadow-lg sm:p-8">
                  <div className="mb-7">
                    <h2 className="font-serif text-3xl leading-tight text-gray-900">Register</h2>
                    <p className="mt-2 text-sm text-gray-500">Enter your customer details.</p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label htmlFor="name" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">Full Name</label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                        <input
                          id="name"
                          type="text"
                          value={data.name}
                          onChange={(event) => setData('name', event.target.value)}
                          className={`w-full rounded-lg border bg-[#FFFAFA] py-3.5 pl-12 pr-4 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${errors.name ? 'border-red-400' : 'border-[var(--primary-light)]'}`}
                          placeholder="Your full name"
                          required
                        />
                      </div>
                      {errors.name && <p className="mt-2 text-sm text-red-600">{errors.name}</p>}
                    </div>

                    <div>
                      <label htmlFor="email" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">Email Address</label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                        <input
                          id="email"
                          type="email"
                          value={data.email}
                          onChange={(event) => setData('email', event.target.value)}
                          className={`w-full rounded-lg border bg-[#FFFAFA] py-3.5 pl-12 pr-4 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${errors.email ? 'border-red-400' : 'border-[var(--primary-light)]'}`}
                          placeholder="you@example.com"
                          required
                        />
                      </div>
                      {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
                    </div>

                    <div>
                      <label htmlFor="password" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">Password</label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={data.password}
                          onChange={(event) => setData('password', event.target.value)}
                          className={`w-full rounded-lg border bg-[#FFFAFA] py-3.5 pl-12 pr-12 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${errors.password ? 'border-red-400' : 'border-[var(--primary-light)]'}`}
                          placeholder="Create password"
                          required
                        />
                        <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[var(--primary)]" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.password && <p className="mt-2 text-sm text-red-600">{errors.password}</p>}
                    </div>

                    <div>
                      <label htmlFor="password_confirmation" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">Confirm Password</label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                        <input
                          id="password_confirmation"
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={data.password_confirmation}
                          onChange={(event) => setData('password_confirmation', event.target.value)}
                          className={`w-full rounded-lg border bg-[#FFFAFA] py-3.5 pl-12 pr-12 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${errors.password_confirmation ? 'border-red-400' : 'border-[var(--primary-light)]'}`}
                          placeholder="Confirm password"
                          required
                        />
                        <button type="button" onClick={() => setShowConfirmPassword((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[var(--primary)]" aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>
                          {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.password_confirmation && <p className="mt-2 text-sm text-red-600">{errors.password_confirmation}</p>}
                    </div>

                    <label className="flex items-start gap-3 text-sm leading-6 text-gray-600">
                      <input
                        type="checkbox"
                        checked={data.terms}
                        onChange={(event) => setData('terms', event.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-[var(--primary-light)] text-[var(--primary)] focus:ring-[var(--primary)]"
                        required
                      />
                      I agree to the terms and privacy policy.
                    </label>
                    {errors.terms && <p className="text-sm text-red-600">{errors.terms}</p>}

                    <button
                      type="submit"
                      disabled={processing}
                      className="flex w-full items-center justify-center rounded-lg !bg-[var(--primary)] px-6 py-4 text-sm font-bold uppercase tracking-[0.16em] text-white transition-colors hover:!bg-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {processing ? 'Creating...' : 'Create Account'}
                    </button>
                  </form>
                </section>
              </div>
            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}
