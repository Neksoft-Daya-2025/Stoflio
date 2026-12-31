import React, { useState, useEffect } from 'react';
import { Head, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { User, Mail, Phone, MapPin, Lock, Save } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FurnitureProfileProps {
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

export default function FurnitureProfile({
  user,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
  countries = [],
}: FurnitureProfileProps) {
  // Location states
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  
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
        theme="furniture-interior"
      >
        <main className="min-h-screen bg-white pb-24">

          {/* Breadcrumb */}
          <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
            <div className="container mx-auto px-6 lg:px-12">
              <nav className="flex items-center text-sm font-light">
                <a href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors">
                  Home
                </a>
                <span className="mx-3 text-[#2C2A28]/30">/</span>
                <span className="text-[#2C2A28] font-light">My Profile</span>
              </nav>
            </div>
          </section>

          {/* Banner */}
          <section className="bg-[#2C2A28] py-12 lg:py-16">
            <div className="container mx-auto px-6 lg:px-12 text-center">
              <h1 className="text-3xl lg:text-5xl font-serif text-[#F5F2EC] mx-auto">
                My Profile
              </h1>
            </div>
          </section>

          {/* Main Content */}
          <section className="py-12 lg:py-20">
            <div className="container mx-auto px-6 lg:px-12 max-w-[1100px]">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">

                {/* Sidebar */}
                <aside className="lg:sticky lg:top-28 lg:self-start">
                  <div className="rounded-[2rem] border border-[#2C2A28]/10 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F5F2EC] text-[#9A7E64]">
                      <User className="h-7 w-7" />
                    </div>
                    <h2 className="text-2xl font-serif text-[#2C2A28]">
                      {[user.first_name, user.last_name].filter(Boolean).join(' ') || 'Customer'}
                    </h2>
                    <p className="mt-2 text-sm font-light text-[#2C2A28]/50">{user.email || ''}</p>

                    <div className="mt-6 border-t border-[#2C2A28]/8 pt-5 space-y-4">
                      {[
                        { label: 'Email', value: user.email || 'Not provided' },
                        { label: 'Phone', value: user.phone || 'Not provided' },
                        { label: 'Location', value: locationLabel },
                      ].map((stat) => (
                        <div key={stat.label} className="border-b border-[#2C2A28]/5 pb-4 last:border-0 last:pb-0">
                          <p className="text-xs font-light text-[#2C2A28]/40">{stat.label}</p>
                          <p className="mt-1 text-sm font-light text-[#2C2A28] break-words">{stat.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </aside>

                {/* Main Forms */}
                <div className="space-y-6">

                  {/* Profile Form */}
                  <form
                    onSubmit={handleProfileSubmit}
                    className="rounded-[2rem] border border-[#2C2A28]/10 bg-white p-6 shadow-sm sm:p-8"
                  >
                    <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#2C2A28]/8 pb-5 sm:flex-row sm:items-center">
                      <div>
                        <h2 className="text-2xl font-serif text-[#2C2A28]">Profile Details</h2>
                        <p className="mt-1 text-sm font-light text-[#2C2A28]/50">
                          Keep your checkout and delivery details updated.
                        </p>
                      </div>
                      <button
                        type="submit"
                        disabled={profileForm.processing}
                        className="inline-flex items-center justify-center gap-2 self-start rounded-full !bg-[#2C2A28] px-6 py-2.5 text-sm font-light text-white transition-colors hover:!bg-[#9A7E64] disabled:opacity-60"
                      >
                        <Save className="h-4 w-4" />
                        {profileForm.processing ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>

                    <div className="space-y-8">
                      {/* Personal */}
                      <div>
                        <h3 className="mb-5 text-sm font-medium text-[#2C2A28]/50">Personal Information</h3>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          {[
                            { label: 'First Name', key: 'first_name', type: 'text', display: user.first_name, Icon: User },
                            { label: 'Last Name', key: 'last_name', type: 'text', display: user.last_name, Icon: User },
                          ].map(({ label, key, type, display, Icon }) => (
                            <div key={key}>
                              <label className="mb-2 block text-xs font-medium text-[#2C2A28]/60">{label}</label>
                              <div className="relative">
                                <input
                                  type={type}
                                  value={profileForm.data[key as keyof typeof profileForm.data] as string}
                                  onChange={(e) => profileForm.setData(key as any, e.target.value)}
                                  className="w-full rounded-full border border-[#2C2A28]/20 bg-white py-3.5 pr-10 pl-4 text-sm text-[#2C2A28] outline-none transition-colors placeholder:text-[#2C2A28]/30 focus:border-[#2C2A28]"
                                />
                                <Icon className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[#2C2A28]/30" />
                              </div>
                              {profileForm.errors[key as keyof typeof profileForm.errors] && (
                                <p className="mt-1.5 text-xs text-red-500">{profileForm.errors[key as keyof typeof profileForm.errors]}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Contact */}
                      <div>
                        <h3 className="mb-5 text-sm font-medium text-[#2C2A28]/50">Contact Information</h3>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#2C2A28]/60">Email Address</label>
                            <div className="relative">
                              <input
                                type="email"
                                value={profileForm.data.email}
                                onChange={(e) => profileForm.setData('email', e.target.value)}
                                className="w-full rounded-full border border-[#2C2A28]/20 bg-white py-3.5 pr-10 pl-4 text-sm text-[#2C2A28] outline-none transition-colors focus:border-[#2C2A28]"
                              />
                              <Mail className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[#2C2A28]/30" />
                            </div>
                          </div>
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#2C2A28]/60">Phone Number</label>
                            <div className="relative">
                              <input
                                type="tel"
                                value={profileForm.data.phone}
                                onChange={(e) => profileForm.setData('phone', e.target.value)}
                                placeholder="Enter phone number"
                                className="w-full rounded-full border border-[#2C2A28]/20 bg-white py-3.5 pr-10 pl-4 text-sm text-[#2C2A28] outline-none transition-colors placeholder:text-[#2C2A28]/30 focus:border-[#2C2A28]"
                              />
                              <Phone className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[#2C2A28]/30" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Address */}
                      <div>
                        <h3 className="mb-5 text-sm font-medium text-[#2C2A28]/50">Delivery Address</h3>
                        <div className="space-y-4">
                          <div>
                            <label className="mb-2 block text-xs font-medium text-[#2C2A28]/60">Street Address</label>
                            <div className="relative">
                              <input
                                type="text"
                                value={profileForm.data.address}
                                onChange={(e) => profileForm.setData('address', e.target.value)}
                                placeholder="Enter your street address"
                                className="w-full rounded-full border border-[#2C2A28]/20 bg-white py-3.5 pr-10 pl-4 text-sm text-[#2C2A28] outline-none transition-colors placeholder:text-[#2C2A28]/30 focus:border-[#2C2A28]"
                              />
                              <MapPin className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[#2C2A28]/30" />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                              <label className="mb-2 block text-xs font-medium text-[#2C2A28]/60">Country</label>
                              <Select value={profileForm.data.country} onValueChange={handleCountryChange}>
                                <SelectTrigger className="h-auto rounded-full border-[#2C2A28]/20 bg-white px-4 py-3.5 text-sm font-light text-[#2C2A28] focus:border-[#2C2A28] focus:ring-0">
                                  <SelectValue placeholder="Select Country" />
                                </SelectTrigger>
                                <SelectContent className="rounded-[1rem] border-[#2C2A28]/10 bg-white shadow-xl">
                                  {countries?.map((country: any) => (
                                    <SelectItem key={country.id} value={country.id.toString()}>
                                      {country.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div>
                              <label className="mb-2 block text-xs font-medium text-[#2C2A28]/60">State</label>
                              <Select value={profileForm.data.state} onValueChange={handleStateChange} disabled={!profileForm.data.country || loadingStates}>
                                <SelectTrigger className="h-auto rounded-full border-[#2C2A28]/20 bg-white px-4 py-3.5 text-sm font-light text-[#2C2A28] focus:border-[#2C2A28] focus:ring-0 disabled:opacity-60">
                                  <SelectValue placeholder={loadingStates ? 'Loading...' : 'Select State'} />
                                </SelectTrigger>
                                <SelectContent className="rounded-[1rem] border-[#2C2A28]/10 bg-white shadow-xl">
                                  {states.map((state: any) => (
                                    <SelectItem key={state.id} value={state.id.toString()}>
                                      {state.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div>
                              <label className="mb-2 block text-xs font-medium text-[#2C2A28]/60">City</label>
                              <Select value={profileForm.data.city} onValueChange={(val) => profileForm.setData('city', val)} disabled={!profileForm.data.state || loadingCities}>
                                <SelectTrigger className="h-auto rounded-full border-[#2C2A28]/20 bg-white px-4 py-3.5 text-sm font-light text-[#2C2A28] focus:border-[#2C2A28] focus:ring-0 disabled:opacity-60">
                                  <SelectValue placeholder={loadingCities ? 'Loading...' : 'Select City'} />
                                </SelectTrigger>
                                <SelectContent className="rounded-[1rem] border-[#2C2A28]/10 bg-white shadow-xl">
                                  {cities.map((city: any) => (
                                    <SelectItem key={city.id} value={city.id.toString()}>
                                      {city.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            <div>
                              <label className="mb-2 block text-xs font-medium text-[#2C2A28]/60">Postal Code</label>
                              <input
                                type="text"
                                value={profileForm.data.postal_code}
                                onChange={(e) => profileForm.setData('postal_code', e.target.value)}
                                placeholder="ZIP / Postal Code"
                                className="w-full rounded-full border border-[#2C2A28]/20 bg-white py-3.5 pl-4 pr-4 text-sm text-[#2C2A28] outline-none transition-colors placeholder:text-[#2C2A28]/30 focus:border-[#2C2A28]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Form Actions */}
                    <div className="mt-8 flex flex-col gap-3 border-t border-[#2C2A28]/8 pt-6 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => setShowPasswordForm((v) => !v)}
                        className="rounded-full border border-[#2C2A28]/15 bg-white px-8 py-3 text-sm font-light text-[#2C2A28] transition-colors hover:border-[#9A7E64] hover:text-[#9A7E64]"
                      >
                        {showPasswordForm ? 'Hide Password Form' : 'Change Password'}
                      </button>
                    </div>
                  </form>

                  {/* Password Form */}
                  {showPasswordForm && (
                    <div className="rounded-[2rem] border border-[#2C2A28]/10 bg-white p-6 shadow-sm sm:p-8">
                      <div className="mb-6 border-b border-[#2C2A28]/8 pb-5">
                        <h2 className="text-2xl font-serif text-[#2C2A28]">Change Password</h2>
                        <p className="mt-1 text-sm font-light text-[#2C2A28]/50">
                          Update your password to keep your account secure.
                        </p>
                      </div>

                      <form onSubmit={handlePasswordSubmit} className="space-y-5">
                        {[
                          { key: 'current_password', label: 'Current Password' },
                          { key: 'password', label: 'New Password' },
                          { key: 'password_confirmation', label: 'Confirm New Password' },
                        ].map((field) => (
                          <div key={field.key}>
                            <label className="mb-2 block text-xs font-medium text-[#2C2A28]/60">{field.label}</label>
                            <div className="relative">
                              <input
                                type="password"
                                value={passwordForm.data[field.key as keyof typeof passwordForm.data]}
                                onChange={(e) => passwordForm.setData(field.key as any, e.target.value)}
                                className="w-full rounded-full border border-[#2C2A28]/20 bg-white py-3.5 pl-4 pr-10 text-sm text-[#2C2A28] outline-none transition-colors focus:border-[#2C2A28] placeholder:text-[#2C2A28]/30"
                                required
                              />
                              <Lock className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-[#2C2A28]/30" />
                            </div>
                            {passwordForm.errors[field.key as keyof typeof passwordForm.errors] && (
                              <p className="mt-1.5 text-xs text-red-500">{passwordForm.errors[field.key as keyof typeof passwordForm.errors]}</p>
                            )}
                          </div>
                        ))}

                        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                          <button
                            type="submit"
                            disabled={passwordForm.processing}
                            className="rounded-full !bg-[#2C2A28] px-8 py-3 text-sm font-light text-white transition-colors hover:!bg-[#9A7E64] disabled:opacity-60"
                          >
                            {passwordForm.processing ? 'Updating...' : 'Update Password'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowPasswordForm(false)}
                            className="rounded-full border border-[#2C2A28]/15 bg-white px-8 py-3 text-sm font-light text-[#2C2A28] transition-colors hover:border-[#9A7E64] hover:text-[#9A7E64]"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                </div>
              </div>
            </div>
          </section>

        </main>
      </StoreLayout>
    </>
  );
}
