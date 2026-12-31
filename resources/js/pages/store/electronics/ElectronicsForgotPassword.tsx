import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCircle, Mail } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    slug?: string;
    theme?: string;
    [key: string]: unknown;
}

interface ElectronicsForgotPasswordProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
    cartCount?: number;
    wishlistCount?: number;
    errors?: Record<string, string>;
    status?: string;
}

export default function ElectronicsForgotPassword({
    store = {},
    storeContent = {},
    customPages = [],
    cartCount = 0,
    wishlistCount = 0,
    errors: serverErrors = {},
    status = '',
}: ElectronicsForgotPasswordProps) {
    const [emailSent, setEmailSent] = useState(!!status);
    const primaryColor = (storeContent as any)?.theme_colors?.primary || '#3A86FF';

    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const formErrors = { ...serverErrors, ...errors };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        post(generateStoreUrl('store.forgot-password', store), {
            onSuccess: () => setEmailSent(true),
        });
    };

    return (
        <>
            <Head title={`Forgot Password - ${store.name || 'Store'}`} />

            <StoreLayout
                storeName={store.name || 'Store'}
                logo={store.logo || undefined}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={false}
                customPages={customPages}
                storeContent={storeContent}
                storeId={store.id}
                theme={store.theme || 'electronics'}
            >
                <main className="min-h-screen bg-white" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            <div className="mx-auto max-w-[560px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-200/70">
                                {!emailSent ? (
                                    <>
                                        <div className="border-b border-slate-200 bg-white px-6 py-6 sm:px-8">
                                            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Reset password</h1>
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

                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="flex w-full items-center justify-center rounded bg-[var(--primary)] px-6 py-4 text-sm font-semibold text-white shadow-lg transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                {processing ? 'Sending...' : 'Send Reset Link'}
                                            </button>
                                        </form>
                                    </>
                                ) : (
                                    <div className="px-6 py-10 text-center sm:px-8">
                                        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                            <CheckCircle className="h-7 w-7" />
                                        </div>
                                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Reset link requested</h2>
                                        <p className="mt-3 text-sm leading-6 text-slate-500">
                                            Check your inbox and spam folder for password reset instructions.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setEmailSent(false)}
                                            className="mt-5 text-sm font-semibold text-[var(--primary)] transition-colors hover:opacity-80"
                                        >
                                            Try another email
                                        </button>
                                    </div>
                                )}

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
