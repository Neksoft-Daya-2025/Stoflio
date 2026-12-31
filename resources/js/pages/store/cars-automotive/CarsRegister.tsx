import React, { useState } from 'react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, useForm, Link } from '@inertiajs/react';
import { Eye, EyeOff, ChevronRight } from 'lucide-react';

interface CarsRegisterProps {
  store: any;
  storeContent?: any;
  customPages?: any[];
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
}

export default function CarsRegister({ 
  store, 
  storeContent, 
  customPages = [], 
  cartCount = 0, 
  wishlistCount = 0, 
  isLoggedIn = false 
}: CarsRegisterProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const { data, setData, post, processing, errors } = useForm({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(generateStoreUrl('store.register', store));
  };

  return (
    <>
      <Head title={`Register - ${store.name}`} />
      
      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store.id}
        theme={store.theme}
      >
        <main className="bg-[#F5F5F5] min-h-screen flex items-center py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              
              {/* Split Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] bg-white border border-gray-300 rounded-none shadow-xl overflow-hidden">
                
                {/* Left Side - Dark Panel */}
                <div className="bg-[#111827] p-10 lg:p-14 flex flex-col justify-center gap-10 min-h-[600px]">
                  {/* Top Section */}
                  <div>
                    <div className="w-12 h-1 bg-[#CC0000] mb-8"></div>
                    <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-tight">
                      CREATE
                      <br />
                      ACCOUNT
                    </h1>
                  </div>

                  {/* Bottom Section */}
                  <div className="space-y-6">
                    <div className="border-l-4 border-[#CC0000] pl-5">
                      <div className="text-sm font-bold uppercase tracking-wide text-white mb-1">Member Benefits</div>
                      <div className="text-xs text-white/60">Exclusive deals and pricing</div>
                    </div>
                    <div className="border-l-4 border-[#CC0000] pl-5">
                      <div className="text-sm font-bold uppercase tracking-wide text-white mb-1">Order History</div>
                      <div className="text-xs text-white/60">Track all your purchases</div>
                    </div>
                  </div>
                </div>

                {/* Right Side - Form Panel */}
                <div className="bg-white p-8 lg:p-12 flex flex-col justify-center">
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Form Title */}
                    <div className="mb-6">
                      <h2 className="text-3xl font-black text-[#111827] uppercase tracking-tight mb-2">
                        REGISTER
                      </h2>
                      <div className="w-12 h-1 bg-[#CC0000]"></div>
                    </div>

                    {/* Name Fields */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="first_name" className="block text-[10px] font-bold tracking-[0.15em] uppercase text-[#111827] mb-2">
                          First Name
                        </label>
                        <input
                          id="first_name"
                          type="text"
                          value={data.first_name}
                          onChange={(e) => setData('first_name', e.target.value)}
                          className={`w-full px-4 py-3.5 bg-[#F5F5F5] border-2 border-transparent rounded-none text-[#111827] text-sm placeholder:text-[#5A5A5A]/50 focus:outline-none focus:bg-white focus:border-[#CC0000] transition-colors ${
                            errors.first_name ? 'border-red-500 bg-white' : ''
                          }`}
                          placeholder="First name"
                          required
                        />
                        {errors.first_name && (
                          <p className="mt-2 text-xs text-red-600 font-bold">{errors.first_name}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="last_name" className="block text-[10px] font-bold tracking-[0.15em] uppercase text-[#111827] mb-2">
                          Last Name
                        </label>
                        <input
                          id="last_name"
                          type="text"
                          value={data.last_name}
                          onChange={(e) => setData('last_name', e.target.value)}
                          className={`w-full px-4 py-3.5 bg-[#F5F5F5] border-2 border-transparent rounded-none text-[#111827] text-sm placeholder:text-[#5A5A5A]/50 focus:outline-none focus:bg-white focus:border-[#CC0000] transition-colors ${
                            errors.last_name ? 'border-red-500 bg-white' : ''
                          }`}
                          placeholder="Last name"
                          required
                        />
                        {errors.last_name && (
                          <p className="mt-2 text-xs text-red-600 font-bold">{errors.last_name}</p>
                        )}
                      </div>
                    </div>

                    {/* Email Field */}
                    <div>
                      <label htmlFor="email" className="block text-[10px] font-bold tracking-[0.15em] uppercase text-[#111827] mb-2">
                        Email Address
                      </label>
                      <input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className={`w-full px-4 py-3.5 bg-[#F5F5F5] border-2 border-transparent rounded-none text-[#111827] text-sm placeholder:text-[#5A5A5A]/50 focus:outline-none focus:bg-white focus:border-[#CC0000] transition-colors ${
                          errors.email ? 'border-red-500 bg-white' : ''
                        }`}
                        placeholder="your@email.com"
                        required
                      />
                      {errors.email && (
                        <p className="mt-2 text-xs text-red-600 font-bold">{errors.email}</p>
                      )}
                    </div>

                    {/* Password Field */}
                    <div>
                      <label htmlFor="password" className="block text-[10px] font-bold tracking-[0.15em] uppercase text-[#111827] mb-2">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          value={data.password}
                          onChange={(e) => setData('password', e.target.value)}
                          className={`w-full px-4 pr-12 py-3.5 bg-[#F5F5F5] border-2 border-transparent rounded-none text-[#111827] text-sm placeholder:text-[#5A5A5A]/50 focus:outline-none focus:bg-white focus:border-[#CC0000] transition-colors ${
                            errors.password ? 'border-red-500 bg-white' : ''
                          }`}
                          placeholder="Enter password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#5A5A5A] hover:text-[#CC0000] transition-colors"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" strokeWidth={2} />
                          ) : (
                            <Eye className="h-5 w-5" strokeWidth={2} />
                          )}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="mt-2 text-xs text-red-600 font-bold">{errors.password}</p>
                      )}
                    </div>

                    {/* Confirm Password Field */}
                    <div>
                      <label htmlFor="password_confirmation" className="block text-[10px] font-bold tracking-[0.15em] uppercase text-[#111827] mb-2">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          id="password_confirmation"
                          type={showPasswordConfirmation ? 'text' : 'password'}
                          value={data.password_confirmation}
                          onChange={(e) => setData('password_confirmation', e.target.value)}
                          className={`w-full px-4 pr-12 py-3.5 bg-[#F5F5F5] border-2 border-transparent rounded-none text-[#111827] text-sm placeholder:text-[#5A5A5A]/50 focus:outline-none focus:bg-white focus:border-[#CC0000] transition-colors ${
                            errors.password_confirmation ? 'border-red-500 bg-white' : ''
                          }`}
                          placeholder="Confirm password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                          className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#5A5A5A] hover:text-[#CC0000] transition-colors"
                          aria-label={showPasswordConfirmation ? 'Hide password' : 'Show password'}
                        >
                          {showPasswordConfirmation ? (
                            <EyeOff className="h-5 w-5" strokeWidth={2} />
                          ) : (
                            <Eye className="h-5 w-5" strokeWidth={2} />
                          )}
                        </button>
                      </div>
                      {errors.password_confirmation && (
                        <p className="mt-2 text-xs text-red-600 font-bold">{errors.password_confirmation}</p>
                      )}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={processing}
                      className="w-full !bg-[#CC0000] hover:!bg-[#A30000] text-white py-3.5 px-6 rounded-none font-bold text-sm tracking-[0.1em] uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center group mt-6"
                    >
                      {processing ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          CREATING ACCOUNT...
                        </>
                      ) : (
                        <>
                          CREATE ACCOUNT
                          <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
                        </>
                      )}
                    </button>

                    {/* Login Link */}
                    <div className="pt-3 text-center">
                      <p className="text-sm text-[#5A5A5A]">
                        Already have an account?{' '}
                        <Link
                          href={generateStoreUrl('store.login', store)}
                          className="text-[#CC0000] hover:text-[#111827] font-bold transition-colors"
                        >
                          Sign In
                        </Link>
                      </p>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </main>
      </StoreLayout>
    </>
  );
}
