import React, { useEffect, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Eye, EyeOff, Lock, Mail, MapPin, Phone, Save, User } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: string;
  address: {
    address: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
}

interface JewelryProfileProps {
  user: User;
  store: any;
  storeContent?: any;
  theme?: string;
  cartCount?: number;
  wishlistCount?: number;
  isLoggedIn?: boolean;
  customer?: any;
  customPages?: Array<{
    id: number;
    name: string;
    href: string;
  }>;
  countries?: any[];
}

export default function JewelryProfile({
  user,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = true,
  customPages = [],
  countries = [],
}: JewelryProfileProps) {
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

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

  const fieldClass = 'w-full border border-[#0D3830]/15 bg-white px-4 py-3 text-sm font-medium text-[#0D3830] outline-none transition-colors placeholder:text-[#0D3830]/35 focus:border-[#0D3830]';
  const labelClass = 'mb-2 block text-sm font-semibold text-[#0D3830]/60';
  const iconClass = 'absolute right-3 top-3.5 h-4 w-4 text-[#0D3830]/35';

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    profileForm.post(generateStoreUrl('store.profile.update', store));
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    passwordForm.post(generateStoreUrl('store.profile.password', store), {
      onSuccess: () => passwordForm.reset(),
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
        const response = await fetch((window as any).route('api.locations.states', countryId));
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
        const response = await fetch((window as any).route('api.locations.cities', stateId));
        const data = await response.json();
        setCities(data.cities || []);
      } catch (error) {
        console.error('Failed to load cities:', error);
      } finally {
        setLoadingCities(false);
      }
    }
  };

  useEffect(() => {
    const initializeLocations = async () => {
      if (!user?.address?.country) return;

      const country = countries.find((countryItem) => countryItem.id.toString() === user.address?.country || countryItem.name === user.address?.country);
      if (!country) return;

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
          const state = loadedStates.find((stateItem: any) => stateItem.id.toString() === user.address?.state || stateItem.name === user.address?.state);
          if (state) {
            const stateId = state.id.toString();
            if (profileForm.data.state !== stateId) {
              profileForm.setData('state', stateId);
            }

            setLoadingCities(true);
            const cityRes = await fetch((window as any).route('api.locations.cities', stateId));
            const cityData = await cityRes.json();
            const loadedCities = cityData.cities || [];
            setCities(loadedCities);

            if (user.address?.city) {
              const city = loadedCities.find((cityItem: any) => cityItem.id.toString() === user.address?.city || cityItem.name === user.address?.city);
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
    };

    initializeLocations();
  }, [user.address]);

  return (
    <>
      <Head title={`My Profile - ${store.name}`} />

      <StoreLayout
        storeName={store.name}
        logo={store.logo}
        storeId={store.id}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        customPages={customPages}
        storeContent={storeContent}
        theme={store.theme}
      >
        <div className="bg-white">
          <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
                <span className="font-semibold">Home</span>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                <span className="font-semibold text-[#0D3830]">My Profile</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="mx-auto max-w-4xl text-center">
                <h1 className="font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">My Profile</h1>
              </div>
            </div>
          </section>

          <main className="py-14 lg:py-20">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[300px_1fr]">
                <aside className="self-start border border-[#0D3830]/15 bg-[#F8F5EF] p-6">
                  <div className="flex items-center gap-4 border-b border-[#0D3830]/12 pb-6">
                    <div className="flex h-14 w-14 items-center justify-center bg-[#0D3830] text-xl font-semibold text-[#EAE0CB]">
                      {(user.first_name?.[0] || user.email?.[0] || 'U').toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate font-serif text-2xl text-[#0D3830]">{user.first_name} {user.last_name}</h2>
                      <p className="truncate text-sm text-[#0D3830]/60">{user.email}</p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className={`flex w-full items-center gap-3 border px-4 py-3 text-left text-sm font-semibold transition-colors ${activeTab === 'profile'
                        ? 'border-[#0D3830] bg-[#0D3830] text-[#EAE0CB]'
                        : 'border-[#0D3830]/15 bg-white text-[#0D3830] hover:bg-[#EAE0CB]/45'
                        }`}
                    >
                      <User className="h-4 w-4" />
                      Profile Details
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('password')}
                      className={`flex w-full items-center gap-3 border px-4 py-3 text-left text-sm font-semibold transition-colors ${activeTab === 'password'
                        ? 'border-[#0D3830] bg-[#0D3830] text-[#EAE0CB]'
                        : 'border-[#0D3830]/15 bg-white text-[#0D3830] hover:bg-[#EAE0CB]/45'
                        }`}
                    >
                      <Lock className="h-4 w-4" />
                      Password
                    </button>
                  </div>
                </aside>

                <section className="border border-[#0D3830]/15 bg-white">
                  {activeTab === 'profile' && (
                    <form onSubmit={handleProfileSubmit}>
                      <div className="border-b border-[#0D3830]/10 p-6 lg:p-8">
                        <h2 className="font-serif text-3xl text-[#0D3830]">Customer Information</h2>
                        <p className="mt-2 text-sm leading-6 text-[#0D3830]/60">Update your profile and default shipping address.</p>
                      </div>

                      <div className="space-y-8 p-6 lg:p-8">
                        <div>
                          <h3 className="mb-5 font-serif text-2xl text-[#0D3830]">Personal Details</h3>
                          <div className="grid gap-5 md:grid-cols-2">
                            <div>
                              <label className={labelClass}>First Name</label>
                              <div className="relative">
                                <input type="text" value={profileForm.data.first_name} onChange={(e) => profileForm.setData('first_name', e.target.value)} className={fieldClass} required />
                                <User className={iconClass} />
                              </div>
                              {profileForm.errors.first_name && <p className="mt-1 text-sm text-red-600">{profileForm.errors.first_name}</p>}
                            </div>
                            <div>
                              <label className={labelClass}>Last Name</label>
                              <div className="relative">
                                <input type="text" value={profileForm.data.last_name} onChange={(e) => profileForm.setData('last_name', e.target.value)} className={fieldClass} required />
                                <User className={iconClass} />
                              </div>
                              {profileForm.errors.last_name && <p className="mt-1 text-sm text-red-600">{profileForm.errors.last_name}</p>}
                            </div>
                            <div>
                              <label className={labelClass}>Date of Birth</label>
                              <input
                                type="date"
                                value={profileForm.data.date_of_birth}
                                onClick={(e) => (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.()}
                                onChange={(e) => profileForm.setData('date_of_birth', e.target.value)}
                                className={`${fieldClass} cursor-pointer`}
                              />
                            </div>
                            <div>
                              <label className={labelClass}>Gender</label>
                              <Select value={profileForm.data.gender} onValueChange={(val) => profileForm.setData('gender', val)}>
                                <SelectTrigger className={`${fieldClass} h-auto justify-between`}>
                                  <SelectValue placeholder="Select Gender" />
                                </SelectTrigger>
                                <SelectContent className="border-[#0D3830]/15 bg-white text-[#0D3830]">
                                  <SelectItem value="male">Male</SelectItem>
                                  <SelectItem value="female">Female</SelectItem>
                                  <SelectItem value="other">Other</SelectItem>
                                  <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-[#0D3830]/10 pt-8">
                          <h3 className="mb-5 font-serif text-2xl text-[#0D3830]">Contact Details</h3>
                          <div className="grid gap-5 md:grid-cols-2">
                            <div>
                              <label className={labelClass}>Email Address</label>
                              <div className="relative">
                                <input type="email" value={profileForm.data.email} onChange={(e) => profileForm.setData('email', e.target.value)} className={fieldClass} required />
                                <Mail className={iconClass} />
                              </div>
                              {profileForm.errors.email && <p className="mt-1 text-sm text-red-600">{profileForm.errors.email}</p>}
                            </div>
                            <div>
                              <label className={labelClass}>Phone Number</label>
                              <div className="relative">
                                <input type="tel" value={profileForm.data.phone} onChange={(e) => profileForm.setData('phone', e.target.value)} className={fieldClass} />
                                <Phone className={iconClass} />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-[#0D3830]/10 pt-8">
                          <h3 className="mb-5 font-serif text-2xl text-[#0D3830]">Shipping Address</h3>
                          <div className="grid gap-5 md:grid-cols-2">
                            <div className="md:col-span-2">
                              <label className={labelClass}>Street Address</label>
                              <div className="relative">
                                <input type="text" value={profileForm.data.address} onChange={(e) => profileForm.setData('address', e.target.value)} className={fieldClass} />
                                <MapPin className={iconClass} />
                              </div>
                            </div>
                            <div>
                              <label className={labelClass}>Country</label>
                              <Select value={profileForm.data.country} onValueChange={handleCountryChange}>
                                <SelectTrigger className={`${fieldClass} h-auto justify-between`}>
                                  <SelectValue placeholder="Select Country" />
                                </SelectTrigger>
                                <SelectContent className="border-[#0D3830]/15 bg-white text-[#0D3830]">
                                  {countries.map((country: any) => (
                                    <SelectItem key={country.id} value={country.id.toString()}>{country.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className={labelClass}>State</label>
                              <Select value={profileForm.data.state} onValueChange={handleStateChange} disabled={!profileForm.data.country || loadingStates}>
                                <SelectTrigger className={`${fieldClass} h-auto justify-between disabled:opacity-50`}>
                                  <SelectValue placeholder={loadingStates ? 'Loading...' : 'Select State'} />
                                </SelectTrigger>
                                <SelectContent className="border-[#0D3830]/15 bg-white text-[#0D3830]">
                                  {states.map((state: any) => (
                                    <SelectItem key={state.id} value={state.id.toString()}>{state.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className={labelClass}>City</label>
                              <Select value={profileForm.data.city} onValueChange={(val) => profileForm.setData('city', val)} disabled={!profileForm.data.state || loadingCities}>
                                <SelectTrigger className={`${fieldClass} h-auto justify-between disabled:opacity-50`}>
                                  <SelectValue placeholder={loadingCities ? 'Loading...' : 'Select City'} />
                                </SelectTrigger>
                                <SelectContent className="border-[#0D3830]/15 bg-white text-[#0D3830]">
                                  {cities.map((city: any) => (
                                    <SelectItem key={city.id} value={city.id.toString()}>{city.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label className={labelClass}>Postal Code</label>
                              <input type="text" value={profileForm.data.postal_code} onChange={(e) => profileForm.setData('postal_code', e.target.value)} className={fieldClass} placeholder="12345" />
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end border-t border-[#0D3830]/10 pt-6">
                          <button
                            type="submit"
                            disabled={profileForm.processing}
                            className="flex min-w-[180px] items-center justify-center border border-[#0D3830] !bg-[#0D3830] !text-[#EAE0CB] px-8 py-3.5 text-sm font-semibold transition-colors hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <Save className="mr-2 h-4 w-4" />
                            {profileForm.processing ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  {activeTab === 'password' && (
                    <form onSubmit={handlePasswordSubmit}>
                      <div className="border-b border-[#0D3830]/10 p-6 lg:p-8">
                        <h2 className="font-serif text-3xl text-[#0D3830]">Password Security</h2>
                        <p className="mt-2 text-sm leading-6 text-[#0D3830]/60">Update your password to keep your account protected.</p>
                      </div>

                      <div className="space-y-5 p-6 lg:p-8">
                        {[
                          {
                            label: 'Current Password',
                            value: passwordForm.data.current_password,
                            setValue: (value: string) => passwordForm.setData('current_password', value),
                            visible: showCurrentPassword,
                            setVisible: setShowCurrentPassword,
                            error: passwordForm.errors.current_password,
                          },
                          {
                            label: 'New Password',
                            value: passwordForm.data.password,
                            setValue: (value: string) => passwordForm.setData('password', value),
                            visible: showNewPassword,
                            setVisible: setShowNewPassword,
                            error: passwordForm.errors.password,
                          },
                          {
                            label: 'Confirm New Password',
                            value: passwordForm.data.password_confirmation,
                            setValue: (value: string) => passwordForm.setData('password_confirmation', value),
                            visible: showConfirmPassword,
                            setVisible: setShowConfirmPassword,
                            error: undefined,
                          },
                        ].map((field) => (
                          <div key={field.label}>
                            <label className={labelClass}>{field.label}</label>
                            <div className="relative">
                              <input
                                type={field.visible ? 'text' : 'password'}
                                value={field.value}
                                onChange={(e) => field.setValue(e.target.value)}
                                className={`${fieldClass} pr-11`}
                                required
                              />
                              <button type="button" onClick={() => field.setVisible(!field.visible)} className="absolute right-3 top-3.5 text-[#0D3830]/45 transition-colors hover:text-[#0D3830]">
                                {field.visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                            {field.error && <p className="mt-1 text-sm text-red-600">{field.error}</p>}
                          </div>
                        ))}

                        <div className="flex justify-end border-t border-[#0D3830]/10 pt-6">
                          <button
                            type="submit"
                            disabled={passwordForm.processing}
                            className="flex min-w-[180px] items-center justify-center border border-[#0D3830] !bg-[#0D3830] text-[#EAE0CB] px-8 py-3.5 text-sm font-semibold transition-colors hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <Lock className="mr-2 h-4 w-4" />
                            {passwordForm.processing ? 'Updating...' : 'Update Password'}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </section>
              </div>
            </div>
          </main>
        </div>
      </StoreLayout>
    </>
  );
}
