import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Mail, ShieldCheck } from 'lucide-react';

interface PerfumeForgotPasswordProps {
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
    status?: string;
}

export default function PerfumeForgotPassword({
    store = {},
    storeContent = {},
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
    status,
}: PerfumeForgotPasswordProps) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(generateStoreUrl('store.forgot-password.send', store));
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
                storeContent={storeContent}
                storeId={store.id}
                store={store}
                theme={store.theme || 'perfume-fragrances'}
            >
                <div className="min-h-[calc(100vh-160px)] bg-[#F5EDE6]">
                    <div className="grid min-h-[calc(100vh-160px)] lg:grid-cols-2">

                        {/* Left - Info */}
                        <div
                            className="flex items-center justify-center px-8 py-16 lg:px-16 lg:py-24"
                            style={{ '--primary': primaryColor } as React.CSSProperties}
                        >
                            <div className="max-w-sm text-center">
                                <span className="mx-auto mb-6 block h-px w-12 bg-[var(--primary)]"></span>
                                <h1 className="font-serif text-5xl leading-tight text-[#2C1810] sm:text-6xl">
                                    Forgot Password.
                                </h1>
                                <p className="mt-6 text-sm leading-7 text-[#2C1810]/60">
                                    Enter your email address and we will send you a link to reset your password.
                                </p>
                            </div>
                        </div>

                        {/* Right - Form */}
                        <div
                            className="flex items-center justify-center bg-white px-8 py-16 lg:px-16 lg:py-24"
                            style={{ '--primary': primaryColor } as React.CSSProperties}
                        >
                            <div className="w-full max-w-sm">
                                <div className="mb-8">
                                    <h2 className="font-serif text-3xl text-[#2C1810]">Reset Password</h2>
                                    <p className="mt-2 text-sm text-[#2C1810]/50">We'll send a reset link to your email.</p>
                                </div>

                                {status && (
                                    <div className="mb-6 flex items-start gap-3 rounded-sm border border-[#D9C4B8] bg-[#F5EDE6]/60 p-4 text-sm text-[#2C1810]">
                                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                                        <span>{status}</span>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#2C1810]">
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--primary)]/50" />
                                            <input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className={`w-full rounded-sm border bg-[#F5EDE6]/40 py-3 pl-11 pr-4 text-sm text-[#2C1810] outline-none transition-colors duration-500 placeholder:text-[#2C1810]/30 focus:border-[var(--primary)] focus:bg-white ${
                                                    errors.email ? 'border-red-400' : 'border-[#D9C4B8]'
                                                }`}
                                                placeholder="you@example.com"
                                                required
                                            />
                                        </div>
                                        {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-sm border border-[var(--primary)] !bg-[var(--primary)] px-6 py-3.5 text-sm font-medium text-white transition-colors duration-500 hover:!bg-transparent hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Sending...' : 'Send Reset Link'}
                                    </button>
                                </form>

                                <p className="mt-6 text-center text-sm text-[#2C1810]/50">
                                    Remember your password?{' '}
                                    <Link
                                        href={generateStoreUrl('store.login', store)}
                                        className="font-medium text-[var(--primary)] transition-colors duration-500 hover:!text-[var(--primary)] hover:underline"
                                    >
                                        Sign In
                                    </Link>
                                </p>
                            </div>
                        </div>

                    </div>
                </div>
            </StoreLayout>
        </>
    );
}
