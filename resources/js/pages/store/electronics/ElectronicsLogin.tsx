import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    slug?: string;
    theme?: string;
    [key: string]: unknown;
}

interface ElectronicsLoginProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
    customPages?: Array<{ id: number; name: string; href: string }>;
    cartCount?: number;
    wishlistCount?: number;
    errors?: Record<string, string>;
}

export default function ElectronicsLogin({
    store = {},
    storeContent = {},
    customPages = [],
    cartCount = 0,
    wishlistCount = 0,
    errors: serverErrors = {},
}: ElectronicsLoginProps) {
    const [showPassword, setShowPassword] = useState(false);
    const primaryColor = (storeContent as any)?.theme_colors?.primary || '#3A86FF';

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const formErrors = { ...serverErrors, ...errors };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        post(generateStoreUrl('store.login', store));
    };

    return (
        <>
            <Head title={`Login - ${store.name || 'Store'}`} />

            <StoreLayout
                storeName={store.name || 'Store'}
                logo={store.logo || undefined}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={false}
                customPages={customPages}
                storeId={store.id}
                storeContent={storeContent}
                theme={store.theme || 'electronics'}
            >
                <main className="min-h-screen bg-white" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            <div className="mx-auto max-w-[560px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
                                <div className="border-b border-slate-200 bg-white px-6 py-6 sm:px-8">
                                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Sign in</h1>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6 sm:px-8">
                                    <div>
                                        <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-900">
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                                            <input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(event) => setData('email', event.target.value)}
                                                className={`w-full rounded border bg-slate-50 py-3 pr-4 pl-12 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:outline-none ${
                                                    formErrors.email ? 'border-red-400' : 'border-slate-200'
                                                }`}
                                                placeholder="you@example.com"
                                                required
                                            />
                                        </div>
                                        {formErrors.email && <p className="mt-2 text-sm text-red-600">{formErrors.email}</p>}
                                    </div>

                                    <div>
                                        <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-900">
                                            Password
                                        </label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                                            <input
                                                id="password"
                                                type={showPassword ? 'text' : 'password'}
                                                value={data.password}
                                                onChange={(event) => setData('password', event.target.value)}
                                                className={`w-full rounded border bg-slate-50 py-3 pr-12 pl-12 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:outline-none ${
                                                    formErrors.password ? 'border-red-400' : 'border-slate-200'
                                                }`}
                                                placeholder="Enter password"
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
                                        {formErrors.password && <p className="mt-2 text-sm text-red-600">{formErrors.password}</p>}
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <label className="flex items-center text-sm text-slate-600">
                                            <input
                                                type="checkbox"
                                                checked={data.remember}
                                                onChange={(event) => setData('remember', event.target.checked)}
                                                className="mr-2 h-4 w-4 rounded border-slate-300 focus:outline-none" style={{ accentColor: 'var(--primary)' } as React.CSSProperties}
                                            />
                                            Remember me
                                        </label>
                                        <Link
                                            href={generateStoreUrl('store.forgot-password', store)}
                                            className="text-sm font-semibold text-[var(--primary)] transition-colors hover:opacity-80"
                                        >
                                            Forgot password?
                                        </Link>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex w-full items-center justify-center rounded bg-[var(--primary)] px-6 py-4 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Signing in...' : 'Sign In'}
                                    </button>
                                </form>

                                <div className="border-t border-slate-200 bg-slate-50 px-6 py-5 text-center text-sm text-slate-600 sm:px-8">
                                    New customer?{' '}
                                    <Link
                                        href={generateStoreUrl('store.register', store)}
                                        className="font-semibold text-[var(--primary)] hover:opacity-80"
                                    >
                                        Create an account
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
