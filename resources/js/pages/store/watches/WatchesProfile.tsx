import React, { useState, useEffect } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { User, Mail, Phone, MapPin, Lock, Clock, Shield, Save } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface WatchesProfileProps {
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

export default function WatchesProfile({
  user,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
  countries = [],
}: WatchesProfileProps) {
  // Location states
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  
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
    country: user.address?.country || 'United States',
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
      }
    });
  };

  // Fetch states when country changes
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

  // Fetch cities when state changes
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

  // Initial load of states/cities if address exists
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
  }, [user.address]);
  

  const inputClass = 'w-full rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-4 py-3 text-sm text-[#0A192F] outline-none transition-colors duration-300 placeholder:text-[#64748B]/70 focus:border-[#C39F6F] focus:bg-white';
  const labelClass = 'mb-2 block text-sm font-medium text-[#0A192F]';
  const selectTriggerClass = 'h-auto w-full rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-4 py-3 text-sm text-[#0A192F] outline-none transition-colors duration-300 focus:border-[#C39F6F] focus:bg-white';
  const selectedCountryName = countries.find(
    (country: any) => country.id?.toString() === profileForm.data.country || country.name === profileForm.data.country,
  )?.name || profileForm.data.country || 'Not provided';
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
        theme="watches"
      >
        <section className="bg-[#F0F4F8] w-full">
          <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
            <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
              <nav className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
                <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                  Home
                </Link>
                <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                  <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
                </span>
                <span className="font-medium text-[#0A192F]">My Profile</span>
              </nav>
            </div>
          </section>

          <section className="bg-[#0A192F] py-16 text-white lg:py-20">
            <div className="container mx-auto px-4 sm:px-8 lg:px-12">
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
                <div>
                  <h1 className="font-serif text-5xl leading-tight tracking-tight text-[#C39F6F] md:text-6xl">My Profile</h1>
                </div>
                <div className="min-w-0 border-l border-[#C39F6F] pl-6">
                  <span className="block font-serif text-4xl text-[#C39F6F]">Active</span>
                  <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">
                    Customer Account
                  </span>
                </div>
              </div>
            </div>
          </section>

          <div className="w-full container mx-auto px-4 py-14 sm:px-8 lg:px-12 lg:py-20">
            <div className="grid gap-8 xl:grid-cols-[340px_minmax(0,1fr)]">
              <aside className="min-w-0 space-y-6 xl:sticky xl:top-8 xl:self-start">
                <div className="rounded-sm border border-[#CAD5E2] bg-white p-6 shadow-[0_20px_55px_rgba(10,25,47,0.06)]">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F]">
                      <User className="h-7 w-7" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate font-serif text-2xl text-[#0A192F]">
                        {profileForm.data.first_name} {profileForm.data.last_name}
                      </h2>
                      <p className="mt-1 truncate text-sm text-[#64748B]">{profileForm.data.email}</p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-3 border-t border-[#CAD5E2] pt-6 text-sm text-[#475569]">
                    <div className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-4 w-4 text-[#C39F6F]" />
                      <span className="break-all">{profileForm.data.email || 'Not provided'}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-4 w-4 text-[#C39F6F]" />
                      <span>{profileForm.data.phone || 'Not provided'}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 text-[#C39F6F]" />
                      <span>{selectedCountryName}</span>
                    </div>
                  </div>
                </div>

                <div className="rounded-sm border border-[#CAD5E2] bg-white p-6 shadow-[0_20px_55px_rgba(10,25,47,0.06)]">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-2xl text-[#0A192F]">Security</h3>
                      <p className="mt-1 text-sm text-[#64748B]">Update password access.</p>
                    </div>
                    <Shield className="h-5 w-5 text-[#C39F6F]" />
                  </div>

                  {!showPasswordForm ? (
                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(true)}
                      className="inline-flex w-full items-center justify-center gap-3 rounded-sm border border-[#0A192F] bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-white"
                    >
                      <Lock className="h-4 w-4" />
                      Change Password
                    </button>
                  ) : (
                    <form onSubmit={handlePasswordSubmit} className="space-y-4 border-t border-[#CAD5E2] pt-5">
                      <div>
                        <label className={labelClass}>Current Password</label>
                        <input
                          type="password"
                          value={passwordForm.data.current_password}
                          onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                          className={inputClass}
                          required
                        />
                      </div>
                      <div>
                        <label className={labelClass}>New Password</label>
                        <input
                          type="password"
                          value={passwordForm.data.password}
                          onChange={(e) => passwordForm.setData('password', e.target.value)}
                          className={inputClass}
                          required
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Confirm Password</label>
                        <input
                          type="password"
                          value={passwordForm.data.password_confirmation}
                          onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                          className={inputClass}
                          required
                        />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                        <button
                          type="submit"
                          disabled={passwordForm.processing}
                          className="inline-flex items-center justify-center gap-3 rounded-sm !border !border-[#0A192F] !bg-[#0A192F] px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] !text-white transition-colors duration-300 hover:!border-[#C39F6F] hover:!bg-[#C39F6F] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Shield className="h-4 w-4" />
                          {passwordForm.processing ? 'Updating' : 'Update'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowPasswordForm(false)}
                          className="inline-flex items-center justify-center rounded-sm border border-[#CAD5E2] bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:text-[#C39F6F]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </aside>

              <form onSubmit={handleProfileSubmit} className="min-w-0 rounded-sm border border-[#CAD5E2] bg-white shadow-[0_20px_55px_rgba(10,25,47,0.06)]">
                <div className="border-b border-[#CAD5E2] p-6 sm:p-8">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h3 className="font-serif text-3xl text-[#0A192F]">Account Details</h3>
                    </div>
                    <button
                      type="submit"
                      disabled={profileForm.processing}
                      className="inline-flex items-center justify-center gap-3 rounded-sm !border !border-[#0A192F] !bg-[#0A192F] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.2em] !text-white transition-colors duration-300 hover:!border-[#C39F6F] hover:!bg-[#C39F6F] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      {profileForm.processing ? 'Saving' : 'Save Changes'}
                    </button>
                  </div>
                </div>

                <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-2">
                  <div className="space-y-5">
                    <h4 className="font-serif text-2xl text-[#0A192F]">Personal</h4>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>First Name</label>
                        <input
                          type="text"
                          value={profileForm.data.first_name}
                          onChange={(e) => profileForm.setData('first_name', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Last Name</label>
                        <input
                          type="text"
                          value={profileForm.data.last_name}
                          onChange={(e) => profileForm.setData('last_name', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Date of Birth</label>
                        <input
                          type="date"
                          value={profileForm.data.date_of_birth}
                          onChange={(e) => profileForm.setData('date_of_birth', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Gender</label>
                        <Select value={profileForm.data.gender} onValueChange={(val) => profileForm.setData('gender', val)}>
                          <SelectTrigger className={selectTriggerClass}>
                            <SelectValue placeholder="Select Gender" />
                          </SelectTrigger>
                          <SelectContent className="rounded-sm border-[#CAD5E2] bg-white">
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <h4 className="font-serif text-2xl text-[#0A192F]">Contact</h4>
                    <div>
                      <label className={labelClass}>Email Address</label>
                      <input
                        type="email"
                        value={profileForm.data.email}
                        onChange={(e) => profileForm.setData('email', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Phone Number</label>
                      <input
                        type="tel"
                        value={profileForm.data.phone}
                        onChange={(e) => profileForm.setData('phone', e.target.value)}
                        placeholder="Not provided"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-5 lg:col-span-2">
                    <div className="border-t border-[#CAD5E2] pt-8">
                      <h4 className="font-serif text-2xl text-[#0A192F]">Delivery Address</h4>
                    </div>
                    <div>
                      <label className={labelClass}>Street Address</label>
                      <input
                        type="text"
                        value={profileForm.data.address}
                        onChange={(e) => profileForm.setData('address', e.target.value)}
                        placeholder="Not provided"
                        className={inputClass}
                      />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className={labelClass}>Country</label>
                        <Select value={profileForm.data.country} onValueChange={handleCountryChange}>
                          <SelectTrigger className={selectTriggerClass}>
                            <SelectValue placeholder="Select Country" />
                          </SelectTrigger>
                          <SelectContent className="rounded-sm border-[#CAD5E2] bg-white">
                            {countries.map((country: any) => (
                              <SelectItem key={country.id} value={country.id.toString()}>
                                {country.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className={labelClass}>State/Province</label>
                        <Select
                          value={profileForm.data.state}
                          onValueChange={handleStateChange}
                          disabled={!profileForm.data.country || loadingStates}
                        >
                          <SelectTrigger className={selectTriggerClass}>
                            <SelectValue placeholder={loadingStates ? 'Loading...' : 'Select State'} />
                          </SelectTrigger>
                          <SelectContent className="rounded-sm border-[#CAD5E2] bg-white">
                            {states.map((state: any) => (
                              <SelectItem key={state.id} value={state.id.toString()}>
                                {state.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className={labelClass}>City</label>
                        <Select
                          value={profileForm.data.city}
                          onValueChange={(val) => profileForm.setData('city', val)}
                          disabled={!profileForm.data.state || loadingCities}
                        >
                          <SelectTrigger className={selectTriggerClass}>
                            <SelectValue placeholder={loadingCities ? 'Loading...' : 'Select City'} />
                          </SelectTrigger>
                          <SelectContent className="rounded-sm border-[#CAD5E2] bg-white">
                            {cities.map((city: any) => (
                              <SelectItem key={city.id} value={city.id.toString()}>
                                {city.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className={labelClass}>Postal Code</label>
                        <input
                          type="text"
                          value={profileForm.data.postal_code}
                          onChange={(e) => profileForm.setData('postal_code', e.target.value)}
                          placeholder="Not provided"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </section>
      </StoreLayout>
    </>
  );
}
