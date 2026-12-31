import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface BeautyResetPasswordProps {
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

export default function BeautyResetPassword({
  store = {},
  storeContent = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  token = '',
  email = '',
  customPages = [],
}: BeautyResetPasswordProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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
        customPages={customPages.length > 0 ? customPages : undefined}
        storeContent={storeContent}
        storeId={store.id}
        store={store}
        theme={store.theme || 'beauty-cosmetics'}
      >
        <main className="bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <section className="bg-white py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,0.85fr)_520px] lg:items-center">
                <section className="border-b border-[var(--primary-light)] pb-8 lg:border-r lg:border-b-0 lg:pr-12">
                  <span className="mb-5 block h-px w-16 bg-[var(--primary)]"></span>
                  <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">New Password</h1>
                  <p className="mt-4 max-w-md text-sm leading-6 text-gray-500">Create a new password for your customer account.</p>
                  <Link
                    href={generateStoreUrl('store.login', store)}
                    className="mt-7 inline-flex items-center justify-center rounded-lg border border-[var(--primary)] px-6 py-3.5 text-sm font-bold uppercase tracking-[0.16em] text-[var(--primary)] transition-colors hover:bg-[var(--primary)] hover:text-white"
                  >
                    Back to Login
                  </Link>
                </section>

                <section className="rounded-2xl border border-[var(--primary-light)] bg-white p-6 shadow-lg sm:p-8">
                  <div className="mb-7">
                    <h2 className="font-serif text-3xl leading-tight text-gray-900">Reset password</h2>
                    <p className="mt-2 text-sm text-gray-500">Enter and confirm your new password.</p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <input type="hidden" name="email" value={data.email} />
                    <input type="hidden" name="token" value={data.token} />

                    <div>
                      <label htmlFor="password" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">New Password</label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={data.password}
                          onChange={(event) => setData('password', event.target.value)}
                          className={`w-full rounded-lg border bg-[#FFFAFA] py-3.5 pl-12 pr-12 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${errors.password ? 'border-red-400' : 'border-[var(--primary-light)]'}`}
                          placeholder="New password"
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
                        <button type="button" onClick={() => setShowConfirmPassword((value) => !value)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[var(--primary)]" aria-label={showConfirmPassword ? 'Hide password confirmation' : 'Show password confirmation'}>
                          {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.password_confirmation && <p className="mt-2 text-sm text-red-600">{errors.password_confirmation}</p>}
                      {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
                    </div>

                    <button
                      type="submit"
                      disabled={processing}
                      className="flex w-full items-center justify-center rounded-lg !bg-[var(--primary)] px-6 py-4 text-sm font-bold uppercase tracking-[0.16em] text-white transition-colors hover:!bg-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {processing ? 'Updating...' : 'Reset Password'}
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
