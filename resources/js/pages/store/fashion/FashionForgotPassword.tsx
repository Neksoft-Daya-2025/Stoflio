import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Mail, ShieldCheck } from 'lucide-react';
import { FormEvent } from 'react';

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    slug?: string;
    theme?: string;
    [key: string]: unknown;
}

interface FashionForgotPasswordProps {
    store: StoreData;
    storeContent?: Record<string, unknown>;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
}

export default function FashionForgotPassword({
    store = {},
    storeContent = {},
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: FashionForgotPasswordProps) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        post(generateStoreUrl('store.forgot-password', store));
    };

    return (
        <>
            <Head title={`Forgot Password - ${store.name || 'Store'}`} />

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
                theme={store.theme || 'fashion'}
            >
                <main className="min-h-screen bg-[#FCFAF8]">
                    <section className="py-12 lg:py-20">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="mx-auto max-w-[520px] rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-xl shadow-rose-900/5 sm:p-8 lg:p-10">
                                <div className="mb-8 text-center">
                                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#FCFAF8] text-[#9A3B52]">
                                        <ShieldCheck className="h-6 w-6" />
                                    </div>
                                    <p className="mb-2 text-xs font-medium text-[#9A3B52]">Account Help</p>
                                    <h1 className="text-3xl font-light tracking-tight text-[#4A2A33]">Reset your password</h1>
                                    <p className="mt-3 leading-relaxed font-light text-gray-500">
                                        Enter your email and we will send password reset instructions if an account exists.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label htmlFor="email" className="mb-2 block text-xs font-medium text-[#4A2A33]">
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                            <input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(event) => setData('email', event.target.value)}
                                                className={`w-full rounded-full border bg-white py-3.5 pr-4 pl-12 text-sm text-[#4A2A33] transition-colors outline-none placeholder:text-gray-400 focus:border-[#9A3B52] ${
                                                    errors.email ? 'border-red-400' : 'border-[#E8DDE1]'
                                                }`}
                                                placeholder="you@example.com"
                                                required
                                            />
                                        </div>
                                        {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-full !bg-[#9A3B52] px-6 py-4 text-sm font-medium text-white transition-colors hover:!bg-[#7D2E41] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Sending...' : 'Send Reset Link'}
                                    </button>
                                </form>

                                <div className="mt-8 text-center">
                                    <Link
                                        href={generateStoreUrl('store.login', store)}
                                        className="inline-flex items-center gap-2 text-sm font-medium text-[#9A3B52] transition-colors hover:text-[#7D2E41]"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                        Back to Sign In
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
