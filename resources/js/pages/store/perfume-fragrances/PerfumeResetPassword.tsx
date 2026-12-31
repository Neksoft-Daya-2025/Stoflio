import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';

interface PerfumeResetPasswordProps {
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

export default function PerfumeResetPassword({
    store = {},
    storeContent = {},
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
    token = '',
    email = '',
}: PerfumeResetPasswordProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        email,
        token,
        password: '',
        password_confirmation: '',
    });

    const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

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
                                    New<br />Password.
                                </h1>
                                <p className="mt-6 text-sm leading-7 text-[#2C1810]/60">
                                    Choose a strong new password to restore secure access to your fragrance account.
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
                                    <p className="mt-2 text-sm text-[#2C1810]/50">Enter and confirm your new password.</p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <input type="hidden" name="email" value={data.email} />
                                    <input type="hidden" name="token" value={data.token} />

                                    {/* New Password */}
                                    <div>
                                        <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#2C1810]">
                                            New Password
                                        </label>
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
                                                placeholder="New password"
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

                                    {/* Confirm Password */}
                                    <div>
                                        <label htmlFor="password_confirmation" className="mb-2 block text-sm font-medium text-[#2C1810]">
                                            Confirm Password
                                        </label>
                                        <div className="relative">
                                            <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--primary)]/50" />
                                            <input
                                                id="password_confirmation"
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                                className={`w-full rounded-sm border bg-[#F5EDE6]/40 py-3 pl-11 pr-11 text-sm text-[#2C1810] outline-none transition-colors duration-500 placeholder:text-[#2C1810]/30 focus:border-[var(--primary)] focus:bg-white ${
                                                    errors.password_confirmation ? 'border-red-400' : 'border-[#D9C4B8]'
                                                }`}
                                                placeholder="Confirm password"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--primary)]/50 transition-colors duration-500 hover:text-[var(--primary)]"
                                                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </button>
                                        </div>
                                        {errors.password_confirmation && <p className="mt-1.5 text-xs text-red-600">{errors.password_confirmation}</p>}
                                        {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-sm border border-[var(--primary)] !bg-[var(--primary)] px-6 py-3.5 text-sm font-medium text-white transition-colors duration-500 hover:!bg-transparent hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Updating...' : 'Reset Password'}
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
