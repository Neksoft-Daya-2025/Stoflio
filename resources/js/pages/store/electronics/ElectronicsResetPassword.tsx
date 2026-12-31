import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Check, Eye, EyeOff, Lock } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    slug?: string;
    theme?: string;
    [key: string]: unknown;
}

interface ElectronicsResetPasswordProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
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

export default function ElectronicsResetPassword({
    store = {},
    storeContent = {},
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    token = '',
    email = '',
    customPages = [],
}: ElectronicsResetPasswordProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
    const primaryColor = (storeContent as any)?.theme_colors?.primary || '#3A86FF';

    const { data, setData, post, processing, errors } = useForm({
        email,
        token,
        password: '',
        password_confirmation: '',
    });

    const requirements = [
        { label: 'At least 8 characters', met: data.password.length >= 8 },
        { label: 'Password confirmation matches', met: data.password.length > 0 && data.password === data.password_confirmation },
    ];

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        post(generateStoreUrl('store.reset-password', store, { token }));
    };

    return (
        <>
            <Head title={`Reset Password - ${store.name || 'Store'}`} />

            <StoreLayout
                storeName={store.name || 'Store'}
                logo={store.logo || undefined}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                customPages={customPages}
                storeContent={storeContent}
                storeId={store.id}
                theme={store.theme || 'electronics'}
            >
                <main className="min-h-screen bg-white" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            <div className="mx-auto max-w-[560px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
                                <div className="border-b border-slate-200 bg-white px-6 py-6 sm:px-8">
                                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Create new password</h1>
                                </div>

                                <div className="px-6 py-6 sm:px-8">
                                    <form onSubmit={handleSubmit} className="space-y-5">
                                        <input type="hidden" name="email" value={data.email} />
                                        <input type="hidden" name="token" value={data.token} />

                                        <div>
                                            <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-900">
                                                New Password
                                            </label>
                                            <div className="relative">
                                                <Lock className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    id="password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    value={data.password}
                                                    onChange={(event) => setData('password', event.target.value)}
                                                    className={`w-full rounded border bg-slate-50 py-3 pr-12 pl-12 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:outline-none ${
                                                        errors.password ? 'border-red-400' : 'border-slate-200'
                                                    }`}
                                                    placeholder="Minimum 8 characters"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword((value) => !value)}
                                                    className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-400 transition-colors hover:text-[var(--primary)]"
                                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                                >
                                                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                                </button>
                                            </div>
                                            {errors.password && <p className="mt-2 text-sm text-red-600">{errors.password}</p>}
                                        </div>

                                        <div>
                                            <label htmlFor="password_confirmation" className="mb-2 block text-sm font-semibold text-slate-900">
                                                Confirm Password
                                            </label>
                                            <div className="relative">
                                                <Lock className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    id="password_confirmation"
                                                    type={showPasswordConfirmation ? 'text' : 'password'}
                                                    value={data.password_confirmation}
                                                    onChange={(event) => setData('password_confirmation', event.target.value)}
                                                    className={`w-full rounded border bg-slate-50 py-3 pr-12 pl-12 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:outline-none ${
                                                        errors.password_confirmation ? 'border-red-400' : 'border-slate-200'
                                                    }`}
                                                    placeholder="Repeat password"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPasswordConfirmation((value) => !value)}
                                                    className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-400 transition-colors hover:text-[var(--primary)]"
                                                    aria-label={
                                                        showPasswordConfirmation ? 'Hide password confirmation' : 'Show password confirmation'
                                                    }
                                                >
                                                    {showPasswordConfirmation ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                                </button>
                                            </div>
                                            {errors.password_confirmation && (
                                                <p className="mt-2 text-sm text-red-600">{errors.password_confirmation}</p>
                                            )}
                                            {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="flex w-full items-center justify-center rounded bg-[var(--primary)] px-6 py-4 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {processing ? 'Updating...' : 'Reset Password'}
                                        </button>
                                    </form>

                                    <div className="mt-5 border border-slate-200 bg-slate-50 p-4">
                                        <div className="space-y-2">
                                            {requirements.map((requirement) => (
                                                <div key={requirement.label} className="flex items-center gap-3 text-sm text-slate-600">
                                                    <span
                                                        className={`flex h-5 w-5 items-center justify-center rounded border ${
                                                            requirement.met
                                                                ? 'border-[var(--primary)] bg-[var(--primary)] text-white'
                                                                : 'border-slate-200 bg-white text-transparent'
                                                        }`}
                                                    >
                                                        <Check className="h-3 w-3" />
                                                    </span>
                                                    <span className={requirement.met ? 'font-semibold text-slate-900' : ''}>{requirement.label}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-slate-200 bg-slate-50 px-6 py-5 text-center sm:px-8">
                                    <Link
                                        href={generateStoreUrl('store.login', store)}
                                        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] transition-colors hover:opacity-80"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Back to Login
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}
