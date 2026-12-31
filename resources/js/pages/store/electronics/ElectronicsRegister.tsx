import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    slug?: string;
    theme?: string;
    [key: string]: unknown;
}

interface ElectronicsRegisterProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
    customPages?: Array<{ id: number; name: string; href: string }>;
    cartCount?: number;
    wishlistCount?: number;
    errors?: Record<string, string>;
}

export default function ElectronicsRegister({
    store = {},
    storeContent = {},
    customPages = [],
    cartCount = 0,
    wishlistCount = 0,
    errors: serverErrors = {},
}: ElectronicsRegisterProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const primaryColor = (storeContent as any)?.theme_colors?.primary || '#3A86FF';

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        terms: false,
    });

    const formErrors = { ...serverErrors, ...errors };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        post(generateStoreUrl('store.register', store));
    };

    return (
        <>
            <Head title={`Register - ${store.name || 'Store'}`} />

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
                            <div className="mx-auto max-w-[720px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
                                <div className="border-b border-slate-200 bg-white px-6 py-6 sm:px-8">
                                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Create account</h1>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6 sm:px-8">
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <div>
                                            <label htmlFor="name" className="mb-2 block text-sm font-semibold text-slate-900">
                                                Full Name
                                            </label>
                                            <div className="relative">
                                                <User className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    id="name"
                                                    type="text"
                                                    value={data.name}
                                                    onChange={(event) => setData('name', event.target.value)}
                                                    className={`w-full rounded border bg-slate-50 py-3 pr-4 pl-12 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:outline-none ${
                                                        formErrors.name ? 'border-red-400' : 'border-slate-200'
                                                    }`}
                                                    placeholder="Full name"
                                                    required
                                                />
                                            </div>
                                            {formErrors.name && <p className="mt-2 text-sm text-red-600">{formErrors.name}</p>}
                                        </div>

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
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2">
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
                                                    placeholder="Create password"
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

                                        <div>
                                            <label htmlFor="password_confirmation" className="mb-2 block text-sm font-semibold text-slate-900">
                                                Confirm Password
                                            </label>
                                            <div className="relative">
                                                <Lock className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" />
                                                <input
                                                    id="password_confirmation"
                                                    type={showConfirmPassword ? 'text' : 'password'}
                                                    value={data.password_confirmation}
                                                    onChange={(event) => setData('password_confirmation', event.target.value)}
                                                    className={`w-full rounded border bg-slate-50 py-3 pr-12 pl-12 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:outline-none ${
                                                        formErrors.password_confirmation ? 'border-red-400' : 'border-slate-200'
                                                    }`}
                                                    placeholder="Repeat password"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowConfirmPassword((value) => !value)}
                                                    className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-400 transition-colors hover:text-[var(--primary)]"
                                                    aria-label={showConfirmPassword ? 'Hide password confirmation' : 'Show password confirmation'}
                                                >
                                                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                                </button>
                                            </div>
                                            {formErrors.password_confirmation && (
                                                <p className="mt-2 text-sm text-red-600">{formErrors.password_confirmation}</p>
                                            )}
                                        </div>
                                    </div>

                                    <label className="flex items-start text-sm text-slate-600">
                                        <input
                                            type="checkbox"
                                            checked={data.terms}
                                            onChange={(event) => setData('terms', event.target.checked)}
                                            className="mt-1 mr-3 h-4 w-4 rounded border-slate-300 focus:outline-none" style={{ accentColor: 'var(--primary)' } as React.CSSProperties}
                                            required
                                        />
                                        <span>I agree to the store terms and privacy policy.</span>
                                    </label>
                                    {formErrors.terms && <p className="text-sm text-red-600">{formErrors.terms}</p>}

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex w-full items-center justify-center rounded bg-[var(--primary)] px-6 py-4 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Creating account...' : 'Create Account'}
                                    </button>
                                </form>

                                <div className="border-t border-slate-200 bg-slate-50 px-6 py-5 text-center text-sm text-slate-600 sm:px-8">
                                    Already have an account?{' '}
                                    <Link
                                        href={generateStoreUrl('store.login', store)}
                                        className="font-semibold text-[var(--primary)] hover:opacity-80"
                                    >
                                        Sign in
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
