import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';

interface PerfumeLoginProps {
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

export default function PerfumeLogin({
    store = {},
    storeContent = {},
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: PerfumeLoginProps) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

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
                store={store}
                theme={store.theme || 'perfume-fragrances'}
            >
                <div className="min-h-[calc(100vh-160px)] bg-[#F5EDE6]">
                    <div className="grid min-h-[calc(100vh-160px)] lg:grid-cols-2">

                        {/* Left - Welcome */}
                        <div
                            className="flex items-center justify-center px-8 py-16 lg:px-16 lg:py-24"
                            style={{ '--primary': primaryColor } as React.CSSProperties}
                        >
                            <div className="max-w-sm text-center">
                                <span className="mx-auto mb-6 block h-px w-12 bg-[var(--primary)]"></span>
                                <h1 className="font-serif text-5xl leading-tight text-[#2C1810] sm:text-6xl">
                                    Welcome Back.
                                </h1>
                                <p className="mt-6 text-sm leading-7 text-[#2C1810]/60">
                                    Sign in to your fragrance account to explore your collection, track orders, and discover new scents.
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
                                    <h2 className="font-serif text-3xl text-[#2C1810]">Sign in</h2>
                                    <p className="mt-2 text-sm text-[#2C1810]/50">Use your account details below.</p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    {/* Email */}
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

                                    {/* Password */}
                                    <div>
                                        <div className="mb-2 flex items-center justify-between">
                                            <label htmlFor="password" className="block text-sm font-medium text-[#2C1810]">
                                                Password
                                            </label>
                                            <Link
                                                href={generateStoreUrl('store.forgot-password', store)}
                                                className="text-xs text-[var(--primary)] transition-colors duration-500 hover:text-[#2C1810]"
                                            >
                                                Forgot?
                                            </Link>
                                        </div>
                                        <div className="relative">
                                            <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--primary)]/50" />
                                            <input
                                                id="password"
                                                type={showPassword ? 'text' : 'password'}
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                className={`w-full rounded-sm border bg-[#F5EDE6]/40 py-3 pl-11 pr-11 text-sm text-[#2C1810] outline-none transition-colors duration-500 placeholder:text-[#2C1810]/30 focus:border-[var(--primary)] focus:bg-white ${
                                                    errors.password ? 'border-red-400' : 'border-[#D9C4B8]'
                                                }`}
                                                placeholder="Enter your password"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--primary)]/50 transition-colors duration-500 hover:text-[var(--primary)]"
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </button>
                                        </div>
                                        {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>}
                                    </div>

                                    {/* Remember Me */}
                                    <label className="flex cursor-pointer items-center gap-3 text-sm text-[#2C1810]/60">
                                        <input
                                            type="checkbox"
                                            checked={data.remember}
                                            onChange={(e) => setData('remember', e.target.checked)}
                                            className="h-4 w-4 rounded-sm border-[#D9C4B8] text-[var(--primary)] focus:ring-[var(--primary)]"
                                        />
                                        Remember me
                                    </label>

                                    {/* Submit */}
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-sm border border-[var(--primary)] !bg-[var(--primary)] px-6 py-3.5 text-sm font-medium text-white transition-colors duration-500 hover:!bg-transparent hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Signing in...' : 'Sign In'}
                                    </button>
                                </form>

                                <p className="mt-6 text-center text-sm text-[#2C1810]/50">
                                    New here?{' '}
                                    <Link
                                        href={generateStoreUrl('store.register', store)}
                                        className="font-medium text-[var(--primary)] transition-colors duration-500 hover:!text-[var(--primary)] hover:underline"
                                    >
                                        Create Account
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
