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

interface FashionRegisterProps {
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

export default function FashionRegister({
    store = {},
    storeContent = {},
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
}: FashionRegisterProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        post(generateStoreUrl('store.register', store));
    };

    return (
        <>
            <Head title={`Create Account - ${store.name || 'Store'}`} />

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
                            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_560px] lg:items-center">
                                <div>
                                    <div className="border-b border-[#F1E8EB] pb-6 lg:pb-8">
                                        <p className="mb-2 text-xs font-medium text-[#9A3B52]">Join The Store</p>
                                        <h1 className="text-4xl leading-tight font-light tracking-tight text-[#4A2A33] md:text-5xl">
                                            Build your fashion profile
                                        </h1>
                                        <p className="mt-5 max-w-xl leading-relaxed font-light text-gray-500">
                                            Create an account for faster checkout, order history, and a wishlist that keeps every style idea close.
                                        </p>
                                    </div>
                                </div>

                                <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-xl shadow-rose-900/5 sm:p-8 lg:p-10">
                                    <div className="mb-8">
                                        <p className="mb-2 text-xs font-medium text-[#9A3B52]">Create Account</p>
                                        <h2 className="text-3xl font-light tracking-tight text-[#4A2A33]">Start shopping smarter</h2>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-5">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <label htmlFor="first_name" className="mb-2 block text-xs font-medium text-[#4A2A33]">
                                                    First Name
                                                </label>
                                                <div className="relative">
                                                    <User className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                                    <input
                                                        id="first_name"
                                                        type="text"
                                                        value={data.first_name}
                                                        onChange={(event) => setData('first_name', event.target.value)}
                                                        className={`w-full rounded-full border bg-white py-3.5 pr-4 pl-12 text-sm text-[#4A2A33] transition-colors outline-none placeholder:text-gray-400 focus:border-[#9A3B52] ${
                                                            errors.first_name ? 'border-red-400' : 'border-[#E8DDE1]'
                                                        }`}
                                                        placeholder="First name"
                                                        required
                                                    />
                                                </div>
                                                {errors.first_name && <p className="mt-2 text-sm text-red-600">{errors.first_name}</p>}
                                            </div>

                                            <div>
                                                <label htmlFor="last_name" className="mb-2 block text-xs font-medium text-[#4A2A33]">
                                                    Last Name
                                                </label>
                                                <div className="relative">
                                                    <User className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                                    <input
                                                        id="last_name"
                                                        type="text"
                                                        value={data.last_name}
                                                        onChange={(event) => setData('last_name', event.target.value)}
                                                        className={`w-full rounded-full border bg-white py-3.5 pr-4 pl-12 text-sm text-[#4A2A33] transition-colors outline-none placeholder:text-gray-400 focus:border-[#9A3B52] ${
                                                            errors.last_name ? 'border-red-400' : 'border-[#E8DDE1]'
                                                        }`}
                                                        placeholder="Last name"
                                                        required
                                                    />
                                                </div>
                                                {errors.last_name && <p className="mt-2 text-sm text-red-600">{errors.last_name}</p>}
                                            </div>
                                        </div>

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

                                        <div>
                                            <label htmlFor="password" className="mb-2 block text-xs font-medium text-[#4A2A33]">
                                                Password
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
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full rounded-full !bg-[#9A3B52] px-6 py-4 text-sm font-medium text-white transition-colors hover:!bg-[#7D2E41] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {processing ? 'Creating Account...' : 'Create Account'}
                                        </button>
                                    </form>

                                    <p className="mt-8 text-center text-sm font-light text-gray-500">
                                        Already have an account?{' '}
                                        <Link
                                            href={generateStoreUrl('store.login', store)}
                                            className="font-medium text-[#9A3B52] hover:text-[#7D2E41]"
                                        >
                                            Sign In
                                        </Link>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}
