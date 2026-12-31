import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { User, Mail, Phone, MapPin, Lock, Save, Eye, EyeOff, ChevronRight } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface CarsProfileProps {
  user: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
    date_of_birth?: string;
    gender?: string;
    address?: {
      address: string;
      city: string;
      state: string;
      postal_code: string;
      country: string;
    };
  };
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
  countries?: any[];
}

export default function CarsProfile({
  user,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
  countries = [],
}: CarsProfileProps) {
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const profileForm = useForm({
    first_name: user.first_name || '',
    last_name: user.last_name || '',
    email: user.email || '',
    phone: user.phone || '',
    date_of_birth: user.date_of_birth || '',
    gender: user.gender || '',
    address: user.address?.address || '',
    city: user.address?.city || '',
    state: user.address?.state || '',
    postal_code: user.address?.postal_code || '',
    country: user.address?.country || '',
  });

  const passwordForm = useForm({
    current_password: '',
    password: '',
    password_confirmation: '',
  });

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    profileForm.post(generateStoreUrl('store.profile.update', store));
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    passwordForm.post(generateStoreUrl('store.profile.password', store), {
      onSuccess: () => {
        setShowPasswordForm(false);
        passwordForm.reset();
      },
    });
  };

  const handleCountryChange = async (countryId: string) => {
    profileForm.setData('country', countryId);
    profileForm.setData('state', '');
    profileForm.setData('city', '');
    setStates([]);
    setCities([]);

    if (countryId) {
      setLoadingStates(true);
      try {
        const url = (window as any).route('api.locations.states', countryId);
        const response = await fetch(url);
        const data = await response.json();
        setStates(data.states || []);
      } catch (error) {
        console.error('Failed to load states:', error);
      } finally {
        setLoadingStates(false);
      }
    }
  };

  const handleStateChange = async (stateId: string) => {
    profileForm.setData('state', stateId);
    profileForm.setData('city', '');
    setCities([]);

    if (stateId) {
      setLoadingCities(true);
      try {
        const url = (window as any).route('api.locations.cities', stateId);
        const response = await fetch(url);
        const data = await response.json();
        setCities(data.city || data.cities || []);
      } catch (error) {
        console.error('Failed to load cities:', error);
      } finally {
        setLoadingCities(false);
      }
    }
  };

  useEffect(() => {
    const initializeLocations = async () => {
      if (user?.address?.country) {
        const country = countries.find(
          (c) => c.id.toString() === user.address?.country || c.name === user.address?.country
        );
        if (country) {
          const countryId = country.id.toString();
          if (profileForm.data.country !== countryId) {
            profileForm.setData('country', countryId);
          }

          setLoadingStates(true);
          try {
            const stateRes = await fetch(
              (window as any).route('api.locations.states', countryId)
            );
            const stateData = await stateRes.json();
            const loadedStates = stateData.states || [];
            setStates(loadedStates);

            if (user.address?.state) {
              const state = loadedStates.find(
                (s: any) => s.id.toString() === user.address?.state || s.name === user.address?.state
              );
              if (state) {
                const stateId = state.id.toString();
                if (profileForm.data.state !== stateId) {
                  profileForm.setData('state', stateId);
                }

                setLoadingCities(true);
                const cityRes = await fetch(
                  (window as any).route('api.locations.cities', stateId)
                );
                const cityData = await cityRes.json();
                const loadedCities = cityData.city || cityData.cities || [];
                setCities(loadedCities);

                if (user.address?.city) {
                  const city = loadedCities.find(
                    (c: any) => c.id.toString() === user.address?.city || c.name === user.address?.city
                  );
                  if (city && profileForm.data.city !== city.id.toString()) {
                    profileForm.setData('city', city.id.toString());
                  }
                }
              }
            }
          } catch (error) {
            console.error('Failed to initialize locations:', error);
          } finally {
            setLoadingStates(false);
            setLoadingCities(false);
          }
        }
      }
    };

    initializeLocations();
  }, [user.address]);

  const getCountryName = () => {
    if (!profileForm.data.country) return 'Not provided';
    const country = countries?.find(
      (c: any) => c.id.toString() === profileForm.data.country || c.name === profileForm.data.country
    );
    return country?.name || profileForm.data.country;
  };

  const inputClass =
    'w-full px-4 py-3.5 bg-[#F5F5F5] border-2 border-transparent rounded-none text-[#111827] text-sm placeholder:text-[#5A5A5A]/50 focus:outline-none focus:bg-white focus:border-[#CC0000] transition-colors';
  const labelClass = 'block text-[10px] font-bold tracking-[0.15em] uppercase text-[#111827] mb-2';

  return (
    <>
      <Head title={`My Profile - ${store.name}`} />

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
        {/* Banner & Breadcrumbs */}
        <section className="bg-[#111827]">
          <div className="container mx-auto px-4 py-8 lg:py-12">
            <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">
                HOME
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">MY PROFILE</span>
            </nav>
            
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-none">
                  MY PROFILE
                </h1>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <main className="bg-[#F5F5F5] py-12 lg:py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              
              {/* User Info Card - Full Width Top */}
              <div className="bg-[#111827] border-2 border-[#111827] rounded-none p-6 lg:p-8 mb-8">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-[#CC0000] rounded-none flex items-center justify-center shrink-0">
                      <User className="w-10 h-10 text-white" strokeWidth={2.5} />
                    </div>
                    <div>
                      <h2 className="text-2xl lg:text-3xl font-black text-white uppercase tracking-tight">
                        {[user.first_name, user.last_name].filter(Boolean).join(' ') || 'Customer'}
                      </h2>
                      <p className="text-sm text-white/60 mt-1">{user.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-4">
                    <div className="bg-white/10 px-4 py-3 rounded-none border-l-4 border-[#CC0000]">
                      <div className="text-[12px] font-bold tracking-[0.1em] uppercase text-white/60 mb-1">Phone</div>
                      <div className="text-sm font-bold text-white">{user.phone || 'Not provided'}</div>
                    </div>
                    <div className="bg-white/10 px-4 py-3 rounded-none border-l-4 border-[#CC0000]">
                      <div className="text-[12px] font-bold tracking-[0.1em] uppercase text-white/60 mb-1">Location</div>
                      <div className="text-sm font-bold text-white">{getCountryName()}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Forms - Single Column */}
              <div className="space-y-8">
                
                {/* Profile Form */}
                <form onSubmit={handleProfileSubmit} className="bg-white border-2 border-gray-300 rounded-none">
                  <div className="bg-[#F5F5F5] border-b-2 border-gray-300 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-black text-[#111827] uppercase tracking-tight">
                        PROFILE DETAILS
                      </h2>
                      <p className="text-sm text-[#5A5A5A] mt-1">
                        Update your personal information
                      </p>
                    </div>
                  </div>

                  <div className="p-6 lg:p-8">
                    {/* Personal Info Section */}
                    <div className="mb-10">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-1 bg-[#CC0000]"></div>
                        <h3 className="text-sm font-bold tracking-[0.15em] uppercase text-[#111827]">
                          Personal Information
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div>
                          <label htmlFor="first_name" className={labelClass}>
                            First Name
                          </label>
                          <input
                            id="first_name"
                            type="text"
                            value={profileForm.data.first_name}
                            onChange={(e) => profileForm.setData('first_name', e.target.value)}
                            className={inputClass}
                            required
                          />
                          {profileForm.errors.first_name && (
                            <p className="mt-2 text-xs text-red-600 font-bold">{profileForm.errors.first_name}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="last_name" className={labelClass}>
                            Last Name
                          </label>
                          <input
                            id="last_name"
                            type="text"
                            value={profileForm.data.last_name}
                            onChange={(e) => profileForm.setData('last_name', e.target.value)}
                            className={inputClass}
                            required
                          />
                          {profileForm.errors.last_name && (
                            <p className="mt-2 text-xs text-red-600 font-bold">{profileForm.errors.last_name}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="date_of_birth" className={labelClass}>
                            Date of Birth
                          </label>
                          <input
                            id="date_of_birth"
                            type="date"
                            value={profileForm.data.date_of_birth}
                            onChange={(e) => profileForm.setData('date_of_birth', e.target.value)}
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
                        <div>
                          <label htmlFor="gender" className={labelClass}>
                            Gender
                          </label>
                          <Select
                            value={profileForm.data.gender}
                            onValueChange={(val) => profileForm.setData('gender', val)}
                          >
                            <SelectTrigger className={`${inputClass} h-auto justify-between`}>
                              <SelectValue placeholder="Select Gender" />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-2 border-gray-300 rounded-none">
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <label htmlFor="email" className={labelClass}>
                            Email Address
                          </label>
                          <input
                            id="email"
                            type="email"
                            value={profileForm.data.email}
                            onChange={(e) => profileForm.setData('email', e.target.value)}
                            className={inputClass}
                            required
                          />
                          {profileForm.errors.email && (
                            <p className="mt-2 text-xs text-red-600 font-bold">{profileForm.errors.email}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="phone" className={labelClass}>
                            Phone Number
                          </label>
                          <input
                            id="phone"
                            type="tel"
                            value={profileForm.data.phone}
                            onChange={(e) => profileForm.setData('phone', e.target.value)}
                            placeholder="Enter phone number"
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Address Section */}
                    <div>
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-1 bg-[#CC0000]"></div>
                        <h3 className="text-sm font-bold tracking-[0.15em] uppercase text-[#111827]">
                          Delivery Address
                        </h3>
                      </div>
                      <div className="grid grid-cols-1 gap-5">
                        <div>
                          <label htmlFor="address" className={labelClass}>
                            Street Address
                          </label>
                          <input
                            id="address"
                            type="text"
                            value={profileForm.data.address}
                            onChange={(e) => profileForm.setData('address', e.target.value)}
                            placeholder="Enter your street address"
                            className={inputClass}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                          <div>
                            <label htmlFor="country" className={labelClass}>
                              Country
                            </label>
                            <Select value={profileForm.data.country} onValueChange={handleCountryChange}>
                              <SelectTrigger className={`${inputClass} h-auto justify-between`}>
                                <SelectValue placeholder="Select Country" />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-2 border-gray-300 rounded-none">
                                {countries?.map((country: any) => (
                                  <SelectItem key={country.id} value={country.id.toString()}>
                                    {country.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <label htmlFor="state" className={labelClass}>
                              State
                            </label>
                            <Select
                              value={profileForm.data.state}
                              onValueChange={handleStateChange}
                              disabled={!profileForm.data.country || loadingStates}
                            >
                              <SelectTrigger className={`${inputClass} h-auto justify-between disabled:opacity-50`}>
                                <SelectValue placeholder={loadingStates ? 'Loading...' : 'Select State'} />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-2 border-gray-300 rounded-none">
                                {states.map((state: any) => (
                                  <SelectItem key={state.id} value={state.id.toString()}>
                                    {state.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <label htmlFor="city" className={labelClass}>
                              City
                            </label>
                            <Select
                              value={profileForm.data.city}
                              onValueChange={(val) => profileForm.setData('city', val)}
                              disabled={!profileForm.data.state || loadingCities}
                            >
                              <SelectTrigger className={`${inputClass} h-auto justify-between disabled:opacity-50`}>
                                <SelectValue placeholder={loadingCities ? 'Loading...' : 'Select City'} />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-2 border-gray-300 rounded-none">
                                {cities.map((city: any) => (
                                  <SelectItem key={city.id} value={city.id.toString()}>
                                    {city.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <label htmlFor="postal_code" className={labelClass}>
                              Postal Code
                            </label>
                            <input
                              id="postal_code"
                              type="text"
                              value={profileForm.data.postal_code}
                              onChange={(e) => profileForm.setData('postal_code', e.target.value)}
                              placeholder="ZIP / Postal Code"
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="border-t-2 border-gray-200 pt-6 mt-10 flex flex-col sm:flex-row gap-4">
                      <button
                        type="submit"
                        disabled={profileForm.processing}
                        className="inline-flex items-center justify-center px-6 py-3 !bg-[#CC0000] hover:!bg-[#A30000] text-white font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none disabled:opacity-50"
                      >
                        <Save className="w-4 h-4 mr-2" strokeWidth={2.5} />
                        {profileForm.processing ? 'SAVING...' : 'SAVE CHANGES'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPasswordForm(!showPasswordForm)}
                        className="inline-flex items-center px-6 py-3 bg-white border-2 border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-white font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none"
                      >
                        <Lock className="w-4 h-4 mr-2" strokeWidth={2.5} />
                        {showPasswordForm ? 'HIDE PASSWORD FORM' : 'CHANGE PASSWORD'}
                      </button>
                    </div>
                  </div>
                </form>

                {/* Password Form */}
                {showPasswordForm && (
                    <div className="bg-white border-2 border-gray-300 rounded-none">
                      <div className="bg-[#F5F5F5] border-b-2 border-gray-300 p-6">
                        <h2 className="text-2xl font-black text-[#111827] uppercase tracking-tight">
                          CHANGE PASSWORD
                        </h2>
                        <p className="text-sm text-[#5A5A5A] mt-1">
                          Update your password to keep your account secure
                        </p>
                      </div>

                      <form onSubmit={handlePasswordSubmit} className="p-6 lg:p-8 space-y-5">
                        <div>
                          <label htmlFor="current_password" className={labelClass}>
                            Current Password
                          </label>
                          <div className="relative">
                            <input
                              id="current_password"
                              type={showCurrentPassword ? 'text' : 'password'}
                              value={passwordForm.data.current_password}
                              onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                              className={`${inputClass} pr-12`}
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                              className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#5A5A5A] hover:text-[#CC0000] transition-colors"
                            >
                              {showCurrentPassword ? (
                                <EyeOff className="h-5 w-5" strokeWidth={2} />
                              ) : (
                                <Eye className="h-5 w-5" strokeWidth={2} />
                              )}
                            </button>
                          </div>
                          {passwordForm.errors.current_password && (
                            <p className="mt-2 text-xs text-red-600 font-bold">{passwordForm.errors.current_password}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="password" className={labelClass}>
                            New Password
                          </label>
                          <div className="relative">
                            <input
                              id="password"
                              type={showNewPassword ? 'text' : 'password'}
                              value={passwordForm.data.password}
                              onChange={(e) => passwordForm.setData('password', e.target.value)}
                              className={`${inputClass} pr-12`}
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#5A5A5A] hover:text-[#CC0000] transition-colors"
                            >
                              {showNewPassword ? (
                                <EyeOff className="h-5 w-5" strokeWidth={2} />
                              ) : (
                                <Eye className="h-5 w-5" strokeWidth={2} />
                              )}
                            </button>
                          </div>
                          {passwordForm.errors.password && (
                            <p className="mt-2 text-xs text-red-600 font-bold">{passwordForm.errors.password}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="password_confirmation" className={labelClass}>
                            Confirm New Password
                          </label>
                          <div className="relative">
                            <input
                              id="password_confirmation"
                              type={showConfirmPassword ? 'text' : 'password'}
                              value={passwordForm.data.password_confirmation}
                              onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                              className={`${inputClass} pr-12`}
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                              className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#5A5A5A] hover:text-[#CC0000] transition-colors"
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="h-5 w-5" strokeWidth={2} />
                              ) : (
                                <Eye className="h-5 w-5" strokeWidth={2} />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-200">
                          <button
                            type="submit"
                            disabled={passwordForm.processing}
                            className="inline-flex items-center justify-center px-6 py-3 !bg-[#CC0000] hover:!bg-[#A30000] text-white font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none disabled:opacity-50"
                          >
                            {passwordForm.processing ? 'UPDATING...' : 'UPDATE PASSWORD'}
                            <ChevronRight className="w-4 h-4 ml-2" strokeWidth={3} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowPasswordForm(false)}
                            className="inline-flex items-center justify-center px-6 py-3 bg-white border-2 border-gray-300 text-[#111827] hover:border-[#111827] font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none"
                          >
                            CANCEL
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </main>
      </StoreLayout>
    </>
  );
}
