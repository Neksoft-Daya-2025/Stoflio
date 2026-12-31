import React, { useState } from 'react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react';

interface WatchesResetPasswordProps {
  store: any;
  storeContent?: any;
  customPages?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  token?: string;
  email?: string;
}

export default function WatchesResetPassword({
  store,
  storeContent,
  customPages = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  token = '',
  email = '',
}: WatchesResetPasswordProps) {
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

  const inputClass = 'w-full rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-4 py-2.5 pl-12 pr-12 text-sm text-[#0A192F] outline-none transition-colors duration-300 placeholder:text-[#64748B]/70 focus:border-[#C39F6F] focus:bg-white';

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
        theme={store.theme}
      >
        <div className="bg-[#F0F4F8] py-14 sm:py-18 lg:py-24">
          <div className="container mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">
            <div className="grid overflow-hidden rounded-sm border border-[#CAD5E2] bg-white shadow-[0_30px_80px_rgba(10,25,47,0.10)] lg:grid-cols-[0.82fr_1fr]">
              <aside className="bg-[#0A192F] p-8 text-white sm:p-10 lg:p-12">
                <div className="flex h-full flex-col justify-between gap-12">
                  <div>
                    <h1 className="font-serif text-4xl leading-tight text-white sm:text-5xl">Set New Password</h1>
                    <p className="mt-5 max-w-sm text-sm leading-7 text-[#B8C2CF]">
                      Choose a new password to restore secure account access.
                    </p>
                  </div>

                  <div className="border-t border-white/15 pt-8">
                    <p className="font-serif text-2xl text-[#C39F6F]">Protected</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-[#B8C2CF]">Account Update</p>
                  </div>
                </div>
              </aside>

              <section className="p-5 sm:p-8 lg:p-12">
                <div className="mx-auto max-w-xl rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-6 sm:p-8 lg:p-10">
                  <div className="mb-8 border-b border-[#CAD5E2] pb-6">
                    <h2 className="font-serif text-3xl text-[#0A192F]">Reset password</h2>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <input type="hidden" name="email" value={data.email} />
                    <input type="hidden" name="token" value={data.token} />

                    <div>
                      <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#0A192F]">
                        New Password
                      </label>
                      <div className="relative">
                        <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" />
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={data.password}
                          onChange={(e) => setData('password', e.target.value)}
                          className={inputClass}
                          placeholder="New password"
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

                    <div>
                      <label htmlFor="password_confirmation" className="mb-2 block text-sm font-medium text-[#0A192F]">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <LockKeyhole className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#64748B]" />
                        <input
                          id="password_confirmation"
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={data.password_confirmation}
                          onChange={(e) => setData('password_confirmation', e.target.value)}
                          className={inputClass}
                          placeholder="Confirm password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#64748B] transition-colors duration-300 hover:text-[#C39F6F]"
                          aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                        >
                          {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.password_confirmation && <p className="mt-2 text-sm text-red-600">{errors.password_confirmation}</p>}
                      {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
                    </div>

                    <button
                      type="submit"
                      disabled={processing}
                      className="inline-flex w-full items-center justify-center gap-3 rounded-sm !border !border-[#0A192F] !bg-[#0A192F] px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] !text-white transition-colors duration-300 hover:!border-[#C39F6F] hover:!bg-[#C39F6F] disabled:cursor-not-allowed disabled:!border-[#94A3B8] disabled:!bg-[#94A3B8]"
                    >
                      {processing ? 'Updating password' : 'Reset password'}
                      {!processing && <ArrowRight className="h-4 w-4" />}
                    </button>

                    <div className="text-center text-sm text-[#475569]">
                      <Link
                        href={generateStoreUrl('store.login', store)}
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0A192F] transition-colors duration-300 hover:text-[#C39F6F]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        Back to sign in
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
