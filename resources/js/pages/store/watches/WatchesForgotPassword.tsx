import React from 'react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Mail, ShieldCheck } from 'lucide-react';

interface WatchesForgotPasswordProps {
  store: any;
  storeContent?: any;
  customPages?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  status?: string;
}

export default function WatchesForgotPassword({
  store,
  storeContent,
  customPages = [],
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  status,
}: WatchesForgotPasswordProps) {
  const { data, setData, post, processing, errors } = useForm({
    email: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(generateStoreUrl('store.forgot-password', store));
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
        theme={store.theme}
      >
        <div className="bg-[#F0F4F8] py-14 sm:py-18 lg:py-24">
          <div className="container mx-auto max-w-6xl px-4 sm:px-8 lg:px-12">
            <div className="grid overflow-hidden rounded-sm border border-[#CAD5E2] bg-white shadow-[0_30px_80px_rgba(10,25,47,0.10)] lg:grid-cols-[0.82fr_1fr]">
              <aside className="bg-[#0A192F] p-8 text-white sm:p-10 lg:p-12">
                <div className="flex h-full flex-col justify-between gap-12">
                  <div>
                    <h1 className="font-serif text-4xl leading-tight text-white sm:text-5xl">Account Recovery</h1>
                    <p className="mt-5 max-w-sm text-sm leading-7 text-[#B8C2CF]">
                      Enter your email and we will send password reset instructions.
                    </p>
                  </div>

                  <div className="border-t border-white/15 pt-8">
                    <p className="font-serif text-2xl text-[#C39F6F]">Secure</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-[#B8C2CF]">Password Reset</p>
                  </div>
                </div>
              </aside>

              <section className="p-5 sm:p-8 lg:p-12">
                <div className="mx-auto max-w-xl rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-6 sm:p-8 lg:p-10">
                  <div className="mb-8 border-b border-[#CAD5E2] pb-6">
                    <h2 className="font-serif text-3xl text-[#0A192F]">Forgot password</h2>
                  </div>

                  {status && (
                    <div className="mb-6 flex gap-3 rounded-sm border border-[#CAD5E2] bg-white p-4 text-sm text-[#0A192F]">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C39F6F]" />
                      <span>{status}</span>
                    </div>
                  )}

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

                    <button
                      type="submit"
                      disabled={processing}
                      className="inline-flex w-full items-center justify-center gap-3 rounded-sm !border !border-[#0A192F] !bg-[#0A192F] px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] !text-white transition-colors duration-300 hover:!border-[#C39F6F] hover:!bg-[#C39F6F] disabled:cursor-not-allowed disabled:!border-[#94A3B8] disabled:!bg-[#94A3B8]"
                    >
                      {processing ? 'Sending link' : 'Send reset link'}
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
