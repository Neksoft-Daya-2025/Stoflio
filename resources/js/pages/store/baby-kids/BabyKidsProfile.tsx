import React, { useState, useEffect } from 'react';
import { Head, useForm, usePage, Link } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { User, Mail, Phone, MapPin, Save, Globe, Home, FileText, Lock, X, Edit3, Calendar } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BabyKidsProfileProps {
  user: any;
  store: any;
  storeContent?: any;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  userName?: string;
  customPages?: any[];
  countries?: any[];
}

export default function BabyKidsProfile({
  user,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  userName = '',
  customPages = [],
  countries = [],
}: BabyKidsProfileProps) {
  const { props } = usePage();
  const storeSettings = (props as any).storeSettings || {};
  const primaryColor = storeContent?.theme_colors?.primary || '#917EAD';
  
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // Location states
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const { data, setData, post, processing, errors } = useForm({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    date_of_birth: user?.date_of_birth || '',
    gender: user?.gender || '',
    address: user?.address?.address || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postal_code: user?.address?.postal_code || '',
    country: user?.address?.country || '',
  });

  const passwordForm = useForm({
    current_password: '',
    password: '',
    password_confirmation: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(generateStoreUrl('store.profile.update', store), {
      onSuccess: () => {
        setIsEditing(false);
      },
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    passwordForm.post(generateStoreUrl('store.profile.password', store), {
      onSuccess: () => {
        setShowPasswordForm(false);
        passwordForm.reset();
      }
    });
  };

  // Fetch states when country changes
  const handleCountryChange = async (countryId: string) => {
    setData('country', countryId);
    setData('state', '');
    setData('city', '');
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

  // Fetch cities when state changes
  const handleStateChange = async (stateId: string) => {
    setData('state', stateId);
    setData('city', '');
    setCities([]);

    if (stateId) {
      setLoadingCities(true);
      try {
        const url = (window as any).route('api.locations.cities', stateId);
        const response = await fetch(url);
        const data = await response.json();
        setCities(data.cities || []);
      } catch (error) {
        console.error('Failed to load cities:', error);
      } finally {
        setLoadingCities(false);
      }
    }
  };

  // Initial load of states/cities if address exists
  useEffect(() => {
    const initializeLocations = async () => {
      if (user?.address?.country) {
        const country = countries.find(c => c.id.toString() === user.address.country || c.name === user.address.country);
        if (country) {
          const countryId = country.id.toString();
          if (data.country !== countryId) {
            setData('country', countryId);
          }
          
          setLoadingStates(true);
          try {
            const stateRes = await fetch((window as any).route('api.locations.states', countryId));
            const stateData = await stateRes.json();
            const loadedStates = stateData.states || [];
            setStates(loadedStates);

            if (user.address.state) {
              const state = loadedStates.find((s: any) => s.id.toString() === user.address.state || s.name === user.address.state);
              if (state) {
                const stateId = state.id.toString();
                if (data.state !== stateId) {
                  setData('state', stateId);
                }
                
                setLoadingCities(true);
                const cityRes = await fetch((window as any).route('api.locations.cities', stateId));
                const cityData = await cityRes.json();
                const loadedCities = cityData.cities || [];
                setCities(loadedCities);
                
                if (user.address.city) {
                  const city = loadedCities.find((c: any) => c.id.toString() === user.address.city || c.name === user.address.city);
                  if (city && data.city !== city.id.toString()) {
                    setData('city', city.id.toString());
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

  const inputClasses = (disabled: boolean) => 
    `w-full pl-11 pr-4 py-3.5 border rounded-2xl text-sm font-medium focus:outline-none transition-all duration-300 ${
      !disabled 
        ? 'border-[#EAE4F2] bg-white text-[#342A45] focus:border-[#917EAD] focus:ring-1 focus:ring-[#917EAD]/20 shadow-sm' 
        : 'border-transparent bg-[#EFECF3] text-[#837398] cursor-not-allowed'
    }`;

  const labelClasses = "block text-sm font-bold text-[#837398] mb-2 pl-1";
  const iconClasses = (disabled: boolean) => `absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 ${!disabled ? 'text-[#917EAD]' : 'text-[#837398]/60'}`;

  return (
    <>
      <Head title={`My Profile - ${store.name}`} />
      
      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        userName={userName}
        customPages={customPages}
        storeContent={storeContent}
        storeId={store.id}
        theme="baby-kids"
      >
        <div style={{ '--primary': primaryColor } as React.CSSProperties}>
        {/* Breadcrumb Section */}
        <section className="bg-[#EFECF3] border-b border-[#EAE4F2]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-3">
            <nav className="flex items-center gap-2.5 text-sm" aria-label="Breadcrumb">
              <Link 
                href={generateStoreUrl('store.home', store)} 
                className="text-[#837398] hover:text-[#917EAD] transition-colors duration-300 font-medium"
              >
                Home
              </Link>
              <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-[#342A45] font-bold">My Profile</span>
            </nav>
          </div>
        </section>

        {/* Banner Section */}
        <section className="bg-[var(--primary)] py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight">
                My Profile
              </h1>
            </div>
          </div>
        </section>

        {/* Profile Content */}
        <div className="bg-[#EFECF3] py-12 lg:py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12 max-w-6xl">
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              
              {/* Sidebar Info Card */}
              <div className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-3xl border border-[#EAE4F2] p-8 shadow-sm">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 bg-[#EFECF3] border border-[#EAE4F2] rounded-[1.5rem] flex items-center justify-center mx-auto mb-4">
                    <User className="h-8 w-8 text-[#917EAD]" />
                  </div>
                  <h2 className="text-xl font-extrabold text-[#342A45]">
                    {user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : user?.name || 'User'}
                  </h2>
                </div>
                
                <div className="space-y-5 border-t border-[#EAE4F2] pt-6">
                  <div className="flex items-start gap-3">
                    <Mail className="h-5 w-5 text-[#837398] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#837398]">Email</p>
                      <p className="text-sm font-medium text-[#342A45] break-all">{user?.email || 'N/A'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <Phone className="h-5 w-5 text-[#837398] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-[#837398]">Phone</p>
                      <p className="text-sm font-medium text-[#342A45]">{user?.phone || 'N/A'}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-[#837398] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-[#837398]">Location</p>
                      <p className="text-sm font-medium text-[#342A45] leading-snug">
                        {[user?.address?.city, user?.address?.state, user?.address?.country].filter(Boolean).join(', ') || 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Forms Section */}
              <div className="lg:col-span-8 space-y-8">
                
                {/* Main Form Card */}
                <div className="bg-white rounded-3xl border border-[#EAE4F2] overflow-hidden shadow-sm">
                  
                  <div className="p-6 sm:p-8 lg:p-10">
                    <div className="flex items-center gap-4 mb-8 pb-4 border-b border-[#EAE4F2]">
                      <div className="w-14 h-14 bg-[#EAE4F2] rounded-2xl flex items-center justify-center shrink-0">
                        <User className="h-6 w-6 text-[#917EAD]" />
                      </div>
                      <div>
                        <h2 className="text-xl font-extrabold text-[#342A45]">Personal Details</h2>
                        <p className="text-sm text-[#837398] font-medium mt-1">Update your personal information and address.</p>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                        
                        {/* First Name */}
                        <div>
                          <label className={labelClasses}>First Name</label>
                          <div className="relative">
                            <User className={iconClasses(false)} />
                            <input
                              type="text"
                              value={data.first_name}
                              onChange={(e) => setData('first_name', e.target.value)}
                              placeholder="First name"
                              className={inputClasses(false)}
                            />
                          </div>
                          {errors.first_name && <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.first_name}</p>}
                        </div>

                        {/* Last Name */}
                        <div>
                          <label className={labelClasses}>Last Name</label>
                          <div className="relative">
                            <User className={iconClasses(false)} />
                            <input
                              type="text"
                              value={data.last_name}
                              onChange={(e) => setData('last_name', e.target.value)}
                              placeholder="Last name"
                              className={inputClasses(false)}
                            />
                          </div>
                          {errors.last_name && <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.last_name}</p>}
                        </div>

                        {/* Email */}
                        <div>
                          <label className={labelClasses}>Email Address</label>
                          <div className="relative">
                            <Mail className={iconClasses(false)} />
                            <input
                              type="email"
                              value={data.email}
                              onChange={(e) => setData('email', e.target.value)}
                              placeholder="Email address"
                              className={inputClasses(false)}
                            />
                          </div>
                          {errors.email && <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.email}</p>}
                        </div>

                        {/* Phone */}
                        <div>
                          <label className={labelClasses}>Phone Number</label>
                          <div className="relative">
                            <Phone className={iconClasses(false)} />
                            <input
                              type="tel"
                              value={data.phone}
                              onChange={(e) => setData('phone', e.target.value)}
                              placeholder="Phone number"
                              className={inputClasses(false)}
                            />
                          </div>
                          {errors.phone && <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.phone}</p>}
                        </div>

                        {/* Address Row */}
                        <div className="md:col-span-2">
                          <label className={labelClasses}>Street Address</label>
                          <div className="relative">
                            <MapPin className={iconClasses(false)} />
                            <input
                              type="text"
                              value={data.address}
                              onChange={(e) => setData('address', e.target.value)}
                              placeholder="Street address"
                              className={inputClasses(false)}
                            />
                          </div>
                          {errors.address && <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.address}</p>}
                        </div>

                        {/* Country */}
                        <div>
                          <label className={labelClasses}>Country</label>
                          <Select value={data.country} onValueChange={handleCountryChange}>
                            <SelectTrigger className="w-full h-auto px-4 py-3.5 border border-[#EAE4F2] bg-white rounded-2xl text-sm font-medium text-[#342A45] focus:border-[#917EAD] focus:ring-1 focus:ring-[#917EAD]/20 shadow-sm transition-all duration-300">
                              <SelectValue placeholder="Select Country" />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-[#EAE4F2] rounded-2xl shadow-xl">
                              {countries?.map((country: any) => (
                                <SelectItem key={country.id} value={country.id.toString()} className="font-medium">
                                  {country.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors.country && <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.country}</p>}
                        </div>

                        {/* State */}
                        <div>
                          <label className={labelClasses}>State / Province</label>
                          <Select value={data.state} onValueChange={handleStateChange} disabled={!data.country || loadingStates}>
                            <SelectTrigger className="w-full h-auto px-4 py-3.5 border border-[#EAE4F2] bg-white rounded-2xl text-sm font-medium text-[#342A45] focus:border-[#917EAD] focus:ring-1 focus:ring-[#917EAD]/20 shadow-sm transition-all duration-300 disabled:opacity-50">
                              <SelectValue placeholder={loadingStates ? 'Loading...' : 'Select State'} />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-[#EAE4F2] rounded-2xl shadow-xl">
                              {states.map((state: any) => (
                                <SelectItem key={state.id} value={state.id.toString()} className="font-medium">
                                  {state.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors.state && <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.state}</p>}
                        </div>

                        {/* City */}
                        <div>
                          <label className={labelClasses}>City</label>
                          <Select value={data.city} onValueChange={(val) => setData('city', val)} disabled={!data.state || loadingCities}>
                            <SelectTrigger className="w-full h-auto px-4 py-3.5 border border-[#EAE4F2] bg-white rounded-2xl text-sm font-medium text-[#342A45] focus:border-[#917EAD] focus:ring-1 focus:ring-[#917EAD]/20 shadow-sm transition-all duration-300 disabled:opacity-50">
                              <SelectValue placeholder={loadingCities ? 'Loading...' : 'Select City'} />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-[#EAE4F2] rounded-2xl shadow-xl">
                              {cities.map((city: any) => (
                                <SelectItem key={city.id} value={city.id.toString()} className="font-medium">
                                  {city.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors.city && <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.city}</p>}
                        </div>

                        {/* ZIP Code */}
                        <div>
                          <label className={labelClasses}>ZIP / Postal Code</label>
                          <div className="relative">
                            <FileText className={iconClasses(false)} />
                            <input
                              type="text"
                              value={data.postal_code}
                              onChange={(e) => setData('postal_code', e.target.value)}
                              placeholder="ZIP Code"
                              className={inputClasses(false)}
                            />
                          </div>
                          {errors.postal_code && <p className="mt-2 text-xs font-bold text-red-500 pl-1">{errors.postal_code}</p>}
                        </div>

                      </div>

                      <div className="flex justify-end pt-6 border-t border-[#EAE4F2] mt-8">
                        <button
                          type="submit"
                          disabled={processing}
                          className="text-white !bg-[var(--primary)] px-8 py-3.5 rounded-2xl font-extrabold text-sm transition-all duration-300 shadow-md hover:shadow-[0_4px_14px_rgba(90,139,156,0.25)] flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                          <Save className="h-4 w-4" />
                          <span>{processing ? 'Saving Changes...' : 'Save Profile Details'}</span>
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                {/* Security Section */}
                <div className="bg-white rounded-3xl border border-[#EAE4F2] overflow-hidden shadow-sm">
                  <div className="p-6 sm:p-8 lg:p-10">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-4 border-b border-[#EAE4F2]">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-[#EAE4F2] rounded-2xl flex items-center justify-center shrink-0">
                          <Lock className="h-6 w-6 text-[#917EAD]" />
                        </div>
                        <div>
                          <h3 className="text-xl font-extrabold text-[#342A45]">Security</h3>
                          <p className="text-sm text-[#837398] font-medium mt-1">Update your password to keep your account secure.</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setShowPasswordForm(!showPasswordForm)}
                        className="bg-white text-[#917EAD] border border-[#EAE4F2] hover:border-[#917EAD] px-6 py-3 rounded-2xl font-extrabold text-xs transition-colors shrink-0"
                      >
                        {showPasswordForm ? 'Cancel Edit' : 'Change Password'}
                      </button>
                    </div>

                    {showPasswordForm && (
                      <form onSubmit={handlePasswordSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="md:col-span-2 max-w-md">
                            <label className={labelClasses}>Current Password</label>
                            <input
                              type="password"
                              value={passwordForm.data.current_password}
                              onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                              className={inputClasses(false)}
                              required
                            />
                          </div>
                          <div>
                            <label className={labelClasses}>New Password</label>
                            <input
                              type="password"
                              value={passwordForm.data.password}
                              onChange={(e) => passwordForm.setData('password', e.target.value)}
                              className={inputClasses(false)}
                              required
                            />
                          </div>
                          <div>
                            <label className={labelClasses}>Confirm New Password</label>
                            <input
                              type="password"
                              value={passwordForm.data.password_confirmation}
                              onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                              className={inputClasses(false)}
                              required
                            />
                          </div>
                        </div>
                        <div className="pt-2">
                          <button
                            type="submit"
                            disabled={passwordForm.processing}
                            className="text-white !bg-[var(--primary)] px-8 py-3.5 rounded-2xl font-extrabold text-sm transition-all duration-300 shadow-md hover:shadow-[0_4px_14px_rgba(90,139,156,0.25)] disabled:opacity-70 disabled:cursor-not-allowed"
                          >
                            {passwordForm.processing ? 'Updating Password...' : 'Update Password'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
        </div>
      </StoreLayout>
    </>
  );
}