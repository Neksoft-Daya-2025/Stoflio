import React, { useState, useEffect } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { User, Lock, Save, X } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PerfumeProfileProps {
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

export default function PerfumeProfile({
  user,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
  countries = [],
}: PerfumeProfileProps) {
  // Location states
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';
  
  const profileForm = useForm({
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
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
  
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    passwordForm.post(generateStoreUrl('store.profile.password', store), {
      onSuccess: () => {
        setShowPasswordForm(false);
        passwordForm.reset();
      }
    });
  };
  
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    profileForm.post(generateStoreUrl('store.profile.update', store));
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
        const country = countries.find(c => c.id.toString() === user.address?.country || c.name === user.address?.country);
        if (country) {
          const countryId = country.id.toString();
          if (profileForm.data.country !== countryId) {
            profileForm.setData('country', countryId);
          }
          
          setLoadingStates(true);
          try {
            const stateRes = await fetch((window as any).route('api.locations.states', countryId));
            const stateData = await stateRes.json();
            const loadedStates = stateData.states || [];
            setStates(loadedStates);

            if (user.address?.state) {
              const state = loadedStates.find((s: any) => s.id.toString() === user.address?.state || s.name === user.address?.state);
              if (state) {
                const stateId = state.id.toString();
                if (profileForm.data.state !== stateId) {
                  profileForm.setData('state', stateId);
                }
                
                setLoadingCities(true);
                const cityRes = await fetch((window as any).route('api.locations.cities', stateId));
                const cityData = await cityRes.json();
                const loadedCities = cityData.city || cityData.cities || [];
                setCities(loadedCities);
                
                if (user.address?.city) {
                  const city = loadedCities.find((c: any) => c.id.toString() === user.address?.city || c.name === user.address?.city);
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
  }, [user.address, countries]);

  const getCountryName = () => {
    if (!profileForm.data.country) return '';
    const country = countries?.find((c: any) => c.id.toString() === profileForm.data.country || c.name === profileForm.data.country);
    return country?.name || profileForm.data.country;
  };

  const getStateName = () => {
    if (!profileForm.data.state) return '';
    const state = states.find((s: any) => s.id.toString() === profileForm.data.state || s.name === profileForm.data.state);
    return state?.name || profileForm.data.state;
  };

  const getCityName = () => {
    if (!profileForm.data.city) return '';
    const city = cities.find((c: any) => c.id.toString() === profileForm.data.city || c.name === profileForm.data.city);
    return city?.name || profileForm.data.city;
  };

  const locationLabel = [getCityName(), getCountryName()].filter((value) => value && value !== 'Not provided').join(', ') || 'Not provided';
  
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
        theme="perfume-fragrances"
      >
        <main className="min-h-screen bg-white" style={{ '--primary': primaryColor } as any}>
          {/* Breadcrumb */}
          <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                  <Link
                    href={generateStoreUrl('store.home', store)}
                    className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap"
                  >
                    Home
                  </Link>
                  <span className="mx-3 text-gray-400 shrink-0">/</span>
                  <span className="text-[var(--primary)] font-medium">My Profile</span>
                </nav>
              </div>
            </div>
          </section>

          {/* Banner */}
          <section className="bg-[var(--primary)] py-16 lg:py-20">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto text-center">
                <h1 className="text-4xl lg:text-5xl font-serif text-[#F5EDE6]">
                  My Profile
                </h1>
              </div>
            </div>
          </section>

          <section className="py-10 lg:py-16">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-[300px_minmax(0,1fr)]">
                  
                  {/* Sidebar Profile Card */}
                  <aside className="lg:sticky lg:top-8 lg:self-start">
                    <div className="border border-[var(--primary)]/15 bg-[#F5EDE6] p-8 text-center rounded-sm">
                      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center border border-[var(--primary)] text-[var(--primary)] rounded-sm bg-white">
                        <User className="h-8 w-8" />
                      </div>
                      <h2 className="text-2xl font-serif text-[#1A1A1A]">
                        {[user.first_name, user.last_name].filter(Boolean).join(' ') || 'Customer'}
                      </h2>
                      <p className="mt-1 text-xs text-gray-500 tracking-[0.05em]">{user.email || 'No email provided'}</p>

                      <div className="mt-8 pt-8 border-t border-[var(--primary)]/15 space-y-5 text-left">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-1">Phone</p>
                          <p className="text-sm text-[#1A1A1A] font-light">{user.phone || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400 mb-1">Location</p>
                          <p className="text-sm text-[#1A1A1A] font-light leading-relaxed">{locationLabel}</p>
                        </div>
                      </div>

                      <div className="mt-8 pt-8 border-t border-[var(--primary)]/15 space-y-3">
                        <Link 
                          href={generateStoreUrl('store.my-profile', store)}
                          className="block w-full py-3 px-4 text-center text-[11px] font-bold uppercase tracking-[0.15em] !bg-[var(--primary)] !text-white border !border-[var(--primary)] hover:!bg-transparent hover:!text-[var(--primary)] rounded-sm transition-all"
                        >
                          My Profile
                        </Link>
                        <Link 
                          href={generateStoreUrl('store.my-orders', store)}
                          className="block w-full py-3 px-4 text-center text-[11px] font-bold uppercase tracking-[0.15em] border !border-[var(--primary)] !text-[var(--primary)] hover:!bg-[var(--primary)] hover:!text-white rounded-sm transition-all"
                        >
                          My Orders
                        </Link>
                      </div>
                    </div>
                  </aside>

                  {/* Main Content Area */}
                  <div className="space-y-12">
                    
                    {/* Profile Details Form */}
                    <div className="border border-gray-100 p-8 sm:p-10 rounded-sm shadow-sm">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 pb-6 border-b border-gray-100 gap-4">
                        <div>
                          <h3 className="font-serif text-2xl text-[#1A1A1A]">Profile Details</h3>
                          <p className="text-sm text-gray-500 font-light mt-1">Keep your information accurate and up to date.</p>
                        </div>
                      </div>

                      <form onSubmit={handleProfileSubmit} className="space-y-10">
                        {/* Personal Info Grid */}
                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--primary)] mb-6">Personal Information</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">First Name</label>
                              <input
                                type="text"
                                value={profileForm.data.first_name}
                                onChange={(e) => profileForm.setData('first_name', e.target.value)}
                                className="w-full rounded-sm border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">Last Name</label>
                              <input
                                type="text"
                                value={profileForm.data.last_name}
                                onChange={(e) => profileForm.setData('last_name', e.target.value)}
                                className="w-full rounded-sm border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">Email Address</label>
                              <input
                                type="email"
                                value={profileForm.data.email}
                                onChange={(e) => profileForm.setData('email', e.target.value)}
                                className="w-full rounded-sm border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">Phone Number</label>
                              <input
                                type="tel"
                                value={profileForm.data.phone}
                                onChange={(e) => profileForm.setData('phone', e.target.value)}
                                placeholder="Enter phone number"
                                className="w-full rounded-sm border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)]"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Address Grid */}
                        <div className="pt-8 border-t border-gray-100">
                          <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--primary)] mb-6">Delivery Address</h4>
                          <div className="space-y-6">
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">Street Address</label>
                              <input
                                type="text"
                                value={profileForm.data.address}
                                onChange={(e) => profileForm.setData('address', e.target.value)}
                                placeholder="Enter your street address"
                                className="w-full rounded-sm border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)]"
                              />
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">Country</label>
                                <Select value={profileForm.data.country} onValueChange={handleCountryChange}>
                                  <SelectTrigger className="w-full h-auto rounded-sm border-gray-200 bg-white px-4 py-3 text-sm font-light text-[#1A1A1A] focus:border-[var(--primary)] focus:ring-0">
                                    <SelectValue placeholder="Select Country" />
                                  </SelectTrigger>
                                  <SelectContent className="rounded-sm border-gray-200 bg-white shadow-lg">
                                    {countries?.map((country: any) => (
                                      <SelectItem key={country.id} value={country.id.toString()}>
                                        {country.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">State</label>
                                <Select value={profileForm.data.state} onValueChange={handleStateChange} disabled={!profileForm.data.country || loadingStates}>
                                  <SelectTrigger className="w-full h-auto rounded-sm border-gray-200 bg-white px-4 py-3 text-sm font-light text-[#1A1A1A] focus:border-[var(--primary)] focus:ring-0 disabled:opacity-50">
                                    <SelectValue placeholder={loadingStates ? 'Loading...' : 'Select State'} />
                                  </SelectTrigger>
                                  <SelectContent className="rounded-sm border-gray-200 bg-white shadow-lg">
                                    {states.map((state: any) => (
                                      <SelectItem key={state.id} value={state.id.toString()}>
                                        {state.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">City</label>
                                <Select value={profileForm.data.city} onValueChange={(val) => profileForm.setData('city', val)} disabled={!profileForm.data.state || loadingCities}>
                                  <SelectTrigger className="w-full h-auto rounded-sm border-gray-200 bg-white px-4 py-3 text-sm font-light text-[#1A1A1A] focus:border-[var(--primary)] focus:ring-0 disabled:opacity-50">
                                    <SelectValue placeholder={loadingCities ? 'Loading...' : 'Select City'} />
                                  </SelectTrigger>
                                  <SelectContent className="rounded-sm border-gray-200 bg-white shadow-lg">
                                    {cities.map((city: any) => (
                                      <SelectItem key={city.id} value={city.id.toString()}>
                                        {city.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">Postal Code</label>
                                <input
                                  type="text"
                                  value={profileForm.data.postal_code}
                                  onChange={(e) => profileForm.setData('postal_code', e.target.value)}
                                  placeholder="ZIP / Postal Code"
                                  className="w-full rounded-sm border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)]"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="pt-8 border-t border-gray-100 flex justify-end">
                          <button
                            type="submit"
                            disabled={profileForm.processing}
                            className="!bg-[var(--primary)] px-8 py-4 text-[11px] font-bold tracking-[0.15em] uppercase text-white hover:!bg-transparent hover:!text-[var(--primary)] border !border-[var(--primary)] transition-all rounded-sm disabled:opacity-50 flex items-center gap-2"
                          >
                            <Save className="w-4 h-4" />
                            {profileForm.processing ? 'Saving...' : 'Save Profile'}
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Password Section */}
                    <div className="border border-gray-100 p-8 sm:p-10 rounded-sm shadow-sm">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 pb-6 border-b border-gray-100 gap-4">
                        <div>
                          <h3 className="font-serif text-2xl text-[#1A1A1A]">Security</h3>
                          <p className="text-sm text-gray-500 font-light mt-1">Update your password to keep your account secure.</p>
                        </div>
                        {!showPasswordForm ? (
                          <button
                            onClick={() => setShowPasswordForm(true)}
                            className="px-6 py-3 border border-[var(--primary)] text-[var(--primary)] text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm hover:bg-[var(--primary)] hover:text-white transition-all flex items-center gap-2"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            Change Password
                          </button>
                        ) : (
                          <button
                            onClick={() => setShowPasswordForm(false)}
                            className="px-6 py-3 border border-gray-300 text-gray-600 text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm hover:bg-gray-100 transition-all flex items-center gap-2"
                          >
                            <X className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                        )}
                      </div>

                      {showPasswordForm && (
                        <form onSubmit={handlePasswordSubmit} className="space-y-6">
                          <div className="grid grid-cols-1 gap-6 max-w-xl">
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">Current Password</label>
                              <input
                                type="password"
                                value={passwordForm.data.current_password}
                                onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                className="w-full rounded-sm border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)]"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">New Password</label>
                              <input
                                type="password"
                                value={passwordForm.data.password}
                                onChange={(e) => passwordForm.setData('password', e.target.value)}
                                className="w-full rounded-sm border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)]"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500 mb-2">Confirm New Password</label>
                              <input
                                type="password"
                                value={passwordForm.data.password_confirmation}
                                onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                className="w-full rounded-sm border border-gray-200 bg-white px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors focus:border-[var(--primary)]"
                                required
                              />
                            </div>
                          </div>
                          <div className="pt-6 border-t border-gray-100 flex justify-start">
                            <button
                              type="submit"
                              disabled={passwordForm.processing}
                              className="!bg-[var(--primary)] px-8 py-4 text-[11px] font-bold tracking-[0.15em] uppercase !text-white hover:!bg-transparent hover:!text-[var(--primary)] border !border-[var(--primary)] transition-all rounded-sm disabled:opacity-50"
                            >
                              {passwordForm.processing ? 'Updating...' : 'Update Password'}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </section>

        </main>
      </StoreLayout>
    </>
  );
}