import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Check, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    slug?: string;
    theme?: string;
    [key: string]: unknown;
}

interface FashionResetPasswordProps {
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

export default function FashionResetPassword({
    store = {},
    storeContent = {},
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    token = '',
    email = '',
    customPages = [],
}: FashionResetPasswordProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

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
                            <div className="mx-auto max-w-[560px] rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-xl shadow-rose-900/5 sm:p-8 lg:p-10">
                                <div className="mb-8 text-center">
                                    <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#FCFAF8] text-[#9A3B52]">
                                        <ShieldCheck className="h-6 w-6" />
                                    </div>
                                    <p className="mb-2 text-xs font-medium text-[#9A3B52]">Secure Reset</p>
                                    <h1 className="text-3xl font-light tracking-tight text-[#4A2A33]">Create a new password</h1>
                                    <p className="mt-3 leading-relaxed font-light text-gray-500">
                                        Choose a strong password to protect your shopping account.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <input type="hidden" name="email" value={data.email} />
                                    <input type="hidden" name="token" value={data.token} />

                                    <div>
                                        <label htmlFor="password" className="mb-2 block text-xs font-medium text-[#4A2A33]">
                                            New Password
                                        </label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                            <input
                                                id="password"
                                                type={showPassword ? 'text' : 'password'}
                                                value={data.password}
                                                onChange={(event) => setData('password', event.target.value)}
                                                className={`w-full rounded-full border bg-white py-3.5 pr-12 pl-12 text-sm text-[#4A2A33] transition-colors outline-none placeholder:text-gray-400 focus:border-[#9A3B52] ${
                                                    errors.password ? 'border-red-400' : 'border-[#E8DDE1]'
                                                }`}
                                                placeholder="Minimum 8 characters"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((value) => !value)}
                                                className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#9A3B52]"
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                            </button>
                                        </div>
                                        {errors.password && <p className="mt-2 text-sm text-red-600">{errors.password}</p>}
                                    </div>

                                    <div>
                                        <label htmlFor="password_confirmation" className="mb-2 block text-xs font-medium text-[#4A2A33]">
                                            Confirm Password
                                        </label>
                                        <div className="relative">
                                            <Lock className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                            <input
                                                id="password_confirmation"
                                                type={showPasswordConfirmation ? 'text' : 'password'}
                                                value={data.password_confirmation}
                                                onChange={(event) => setData('password_confirmation', event.target.value)}
                                                className={`w-full rounded-full border bg-white py-3.5 pr-12 pl-12 text-sm text-[#4A2A33] transition-colors outline-none placeholder:text-gray-400 focus:border-[#9A3B52] ${
                                                    errors.password_confirmation ? 'border-red-400' : 'border-[#E8DDE1]'
                                                }`}
                                                placeholder="Repeat password"
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPasswordConfirmation((value) => !value)}
                                                className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#9A3B52]"
                                                aria-label={showPasswordConfirmation ? 'Hide password confirmation' : 'Show password confirmation'}
                                            >
                                                {showPasswordConfirmation ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                            </button>
                                        </div>
                                        {errors.password_confirmation && <p className="mt-2 text-sm text-red-600">{errors.password_confirmation}</p>}
                                        {errors.email && <p className="mt-2 text-sm text-red-600">{errors.email}</p>}
                                    </div>

                                    <div className="rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-5">
                                        <p className="mb-3 text-xs font-medium text-[#4A2A33]">Password Check</p>
                                        <div className="space-y-2">
                                            {requirements.map((requirement) => (
                                                <div key={requirement.label} className="flex items-center gap-3 text-sm font-light text-gray-600">
                                                    <span
                                                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                                                            requirement.met
                                                                ? 'border-[#9A3B52] bg-[#9A3B52] text-white'
                                                                : 'border-[#E8DDE1] bg-white text-transparent'
                                                        }`}
                                                    >
                                                        <Check className="h-3 w-3" />
                                                    </span>
                                                    {requirement.label}
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-full !bg-[#9A3B52] px-6 py-4 text-sm font-medium text-white transition-colors hover:!bg-[#7D2E41] disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {processing ? 'Updating...' : 'Reset Password'}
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
