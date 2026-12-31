import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Lock, Eye, EyeOff, ArrowLeft, Check, Shield } from 'lucide-react';

interface ResetPasswordProps {
  store: any;
  theme?: string;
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

export default function ResetPassword({
  store = {},
  theme = 'default',
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  token = '',
  email = '',
  customPages = [],
}: ResetPasswordProps) {
  const { props } = usePage();
  const storeSlug = props.store?.slug || props.theme || 'home-accessories';

  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setErrors({});

    const newErrors: Record<string, string> = {};

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!passwordConfirmation) {
      newErrors.passwordConfirmation = 'Please confirm your password';
    } else if (password !== passwordConfirmation) {
      newErrors.passwordConfirmation = 'Passwords do not match';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitted(true);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const togglePasswordConfirmationVisibility = () => {
    setShowPasswordConfirmation(!showPasswordConfirmation);
  };

  const requirements = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { label: 'One number', met: /[0-9]/.test(password) },
    { label: 'One special character', met: /[^A-Za-z0-9]/.test(password) },
  ];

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
      >

        <div className="bg-white py-16 md:py-24">
          <div className="container mx-auto px-4 lg:px-8">
            <div className="max-w-[480px] mx-auto">

              {submitted ? (
                /* Success State */
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-50 border border-gray-100 flex items-center justify-center mx-auto mb-6">
                    <Check className="h-7 w-7 text-gray-900" strokeWidth={1.5} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-3">Success</span>
                  <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-3">Password Updated</h1>
                  <p className="text-sm text-gray-500 mb-8">Your password has been reset successfully. Sign in with your new password.</p>
                  <Link
                    href={generateStoreUrl('store.login', store)}
                    className="inline-flex items-center justify-center py-4 px-8 text-xs font-bold uppercase tracking-widest text-white !bg-gray-900 hover:!bg-black transition-colors"
                  >
                    Sign In Now
                  </Link>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-gray-50 border border-gray-100 flex items-center justify-center mx-auto mb-6">
                      <Shield className="h-7 w-7 text-gray-900" strokeWidth={1.5} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-3">Security</span>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-3">New Password</h1>
                    <p className="text-sm text-gray-500">Create a strong password for your account</p>
                  </div>

                  {/* Form Card */}
                  <div className="border border-gray-200 p-8 md:p-10">
                    <form onSubmit={handleSubmit} className="space-y-5">
                      {/* Hidden Fields */}
                      <input type="hidden" name="email" value={email} />
                      <input type="hidden" name="token" value={token} />

                      {/* Password */}
                      <div>
                        <label htmlFor="password" className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                          New Password
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Lock className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
                          </div>
                          <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={`block w-full pl-12 pr-12 py-3.5 border ${errors.password ? 'border-red-400' : 'border-gray-200'
                              } text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all`}
                            placeholder="Min. 8 characters"
                          />
                          <button
                            type="button"
                            onClick={togglePasswordVisibility}
                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            {showPassword ? (
                              <EyeOff className="h-5 w-5" strokeWidth={1.5} />
                            ) : (
                              <Eye className="h-5 w-5" strokeWidth={1.5} />
                            )}
                          </button>
                        </div>
                        {errors.password && (
                          <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>
                        )}
                      </div>

                      {/* Password Confirmation */}
                      <div>
                        <label htmlFor="passwordConfirmation" className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">
                          Confirm Password
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Lock className="h-5 w-5 text-gray-400" strokeWidth={1.5} />
                          </div>
                          <input
                            id="passwordConfirmation"
                            type={showPasswordConfirmation ? 'text' : 'password'}
                            value={passwordConfirmation}
                            onChange={(e) => setPasswordConfirmation(e.target.value)}
                            className={`block w-full pl-12 pr-12 py-3.5 border ${errors.passwordConfirmation ? 'border-red-400' : 'border-gray-200'
                              } text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all`}
                            placeholder="Repeat your password"
                          />
                          <button
                            type="button"
                            onClick={togglePasswordConfirmationVisibility}
                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            {showPasswordConfirmation ? (
                              <EyeOff className="h-5 w-5" strokeWidth={1.5} />
                            ) : (
                              <Eye className="h-5 w-5" strokeWidth={1.5} />
                            )}
                          </button>
                        </div>
                        {errors.passwordConfirmation && (
                          <p className="mt-1.5 text-xs text-red-600">{errors.passwordConfirmation}</p>
                        )}
                      </div>

                      {/* Password Requirements */}
                      <div className="p-5 bg-gray-50 border border-gray-100">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">
                          Password Requirements
                        </h4>
                        <ul className="space-y-2">
                          {requirements.map(({ label, met }) => (
                            <li key={label} className="flex items-center text-xs">
                              <span className={`inline-flex items-center justify-center w-4 h-4 mr-3 border ${met ? 'bg-gray-900 border-gray-900' : 'border-gray-300'
                                } transition-colors`}>
                                {met && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                              </span>
                              <span className={met ? 'text-gray-900 font-medium' : 'text-gray-400'}>
                                {label}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Submit */}
                      <button
                        type="submit"
                        className="w-full flex justify-center items-center py-4 px-4 text-xs font-bold uppercase tracking-widest text-white !bg-gray-900 hover:!bg-black transition-colors"
                      >
                        Reset Password
                      </button>
                    </form>

                    {/* Back to Login */}
                    <div className="mt-6 text-center">
                      <Link
                        href={generateStoreUrl('store.login', store)}
                        className="inline-flex items-center text-sm font-bold text-gray-900 hover:text-gray-600 transition-colors"
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" strokeWidth={2} />
                        Back to Sign In
                      </Link>
                    </div>
                  </div>
                </>
              )}

            </div>
          </div>
        </div>
      </StoreLayout>
    </>
  );
}
