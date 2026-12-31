import React, { useEffect, useState } from 'react';
import { Head, usePage, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { BeautyFooter } from '@/components/store/beauty-cosmetics';
import { Calendar, Eye, EyeOff, Lock, Mail, MapPin, Phone, User } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface BeautyProfileProps {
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

const fieldClass =
  'w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]';

const labelClass = 'mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400';

export default function BeautyProfile({
  user,
  store = {},
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
  countries = [],
}: BeautyProfileProps) {
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const profileForm = useForm({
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

      const country = countries.find((item) => item.id.toString() === user.address?.country || item.name === user.address?.country);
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

        if (!user.address?.state) return;

        const state = loadedStates.find((item: any) => item.id.toString() === user.address?.state || item.name === user.address?.state);
        if (!state) return;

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
          const city = loadedCities.find((item: any) => item.id.toString() === user.address?.city || item.name === user.address?.city);
          if (city && profileForm.data.city !== city.id.toString()) {
            profileForm.setData('city', city.id.toString());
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

  const getCountryName = () => {
    if (!user.address?.country) return 'Not provided';
    const country = countries.find((item) => item.id.toString() === user.address?.country || item.name === user.address?.country);
    return country ? country.name : user.address?.country;
  };

  const getStateName = () => {
    if (!user.address?.state) return 'Not provided';
    const state = states.find((item) => item.id.toString() === user.address?.state || item.name === user.address?.state);
    return state ? state.name : user.address?.state;
  };

  const getCityName = () => {
    if (!user.address?.city) return 'Not provided';
    const city = cities.find((item) => item.id.toString() === user.address?.city || item.name === user.address?.city);
    return city ? city.name : user.address?.city;
  };

  const readOnlyValue = (value?: string) => value || 'Not provided';

  const renderPasswordInput = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    showPassword: boolean,
    setShowPassword: (show: boolean) => void,
  ) => (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${fieldClass} pl-11 pr-11`}
          required
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[var(--primary)]"
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );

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
        storeId={store.id}
        customFooter={<BeautyFooter storeName={store.name} logo={store.logo} />}
        theme="beauty-cosmetics"
      >
        <main className="bg-white" style={{ '--primary': (usePage().props as any).storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${(usePage().props as any).storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Link href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">
                  Home
                </Link>
                <span className="text-[var(--primary-light)]">/</span>
                <span className="font-semibold text-gray-900">My Profile</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
            <div className="container mx-auto px-4 lg:px-8">
              <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">My Profile</h1>
            </div>
          </section>

          <section className="py-14 lg:py-16">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
                <form onSubmit={handleProfileSubmit}>
                  <div className="rounded-2xl border border-[var(--primary-light)] bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-7 flex flex-col gap-5 border-b border-[var(--primary-light)] pb-6 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] text-[var(--primary)]">
                          <User className="h-6 w-6" />
                        </div>
                        <div>
                          <h2 className="font-serif text-3xl font-medium text-gray-900">
                            {user.first_name} {user.last_name}
                          </h2>
                          <p className="mt-1 text-sm text-gray-500">{user.email}</p>
                        </div>
                          </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <div>
                        <label className={labelClass}>First Name</label>
                        <input
                          type="text"
                          value={profileForm.data.first_name}
                          onChange={(event) => profileForm.setData('first_name', event.target.value)}
                          className={fieldClass}
                          required
                        />
                        {profileForm.errors.first_name && <p className="mt-1 text-sm text-red-600">{profileForm.errors.first_name}</p>}
                      </div>

                      <div>
                        <label className={labelClass}>Last Name</label>
                        <input
                          type="text"
                          value={profileForm.data.last_name}
                          onChange={(event) => profileForm.setData('last_name', event.target.value)}
                          className={fieldClass}
                          required
                        />
                        {profileForm.errors.last_name && <p className="mt-1 text-sm text-red-600">{profileForm.errors.last_name}</p>}
                      </div>

                      <div>
                        <label className={labelClass}>Email Address</label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                          <input
                            type="email"
                            value={profileForm.data.email}
                            onChange={(event) => profileForm.setData('email', event.target.value)}
                            className={`${fieldClass} pr-11`}
                            required
                          />
                        </div>
                        {profileForm.errors.email && <p className="mt-1 text-sm text-red-600">{profileForm.errors.email}</p>}
                      </div>

                      <div>
                        <label className={labelClass}>Phone Number</label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                          <input
                            type="tel"
                            value={profileForm.data.phone}
                            onChange={(event) => profileForm.setData('phone', event.target.value)}
                            className={`${fieldClass} pr-11`}
                            placeholder="Enter phone number"
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Date of Birth</label>
                        <div className="relative">
                          <Calendar className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                          <input
                            type="date"
                            value={profileForm.data.date_of_birth}
                            onChange={(event) => profileForm.setData('date_of_birth', event.target.value)}
                            className={`${fieldClass} pr-11`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Gender</label>
                        <Select value={profileForm.data.gender} onValueChange={(value) => profileForm.setData('gender', value)}>
                          <SelectTrigger className="h-auto rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent className="rounded-lg border-[var(--primary-light)] bg-white">
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="md:col-span-2">
                        <label className={labelClass}>Street Address</label>
                        <input
                          type="text"
                          value={profileForm.data.address}
                          onChange={(event) => profileForm.setData('address', event.target.value)}
                          className={fieldClass}
                          placeholder="Street address"
                        />
                        {profileForm.errors.address && <p className="mt-1 text-sm text-red-600">{profileForm.errors.address}</p>}
                      </div>

                      <div>
                        <label className={labelClass}>Country</label>
                        <Select value={profileForm.data.country} onValueChange={handleCountryChange}>
                          <SelectTrigger className="h-auto rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]">
                            <SelectValue placeholder="Select country" />
                          </SelectTrigger>
                          <SelectContent className="rounded-lg border-[var(--primary-light)] bg-white">
                            {countries.map((country: any) => (
                              <SelectItem key={country.id} value={country.id.toString()}>
                                {country.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {profileForm.errors.country && <p className="mt-1 text-sm text-red-600">{profileForm.errors.country}</p>}
                      </div>

                      <div>
                        <label className={labelClass}>State</label>
                        <Select value={profileForm.data.state} onValueChange={handleStateChange} disabled={!profileForm.data.country || loadingStates}>
                          <SelectTrigger className="h-auto rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)] disabled:opacity-50">
                            <SelectValue placeholder={loadingStates ? 'Loading...' : 'Select state'} />
                          </SelectTrigger>
                          <SelectContent className="rounded-lg border-[var(--primary-light)] bg-white">
                            {states.map((state: any) => (
                              <SelectItem key={state.id} value={state.id.toString()}>
                                {state.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {profileForm.errors.state && <p className="mt-1 text-sm text-red-600">{profileForm.errors.state}</p>}
                      </div>

                      <div>
                        <label className={labelClass}>City</label>
                        <Select value={profileForm.data.city} onValueChange={(value) => profileForm.setData('city', value)} disabled={!profileForm.data.state || loadingCities}>
                          <SelectTrigger className="h-auto rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)] disabled:opacity-50">
                            <SelectValue placeholder={loadingCities ? 'Loading...' : 'Select city'} />
                          </SelectTrigger>
                          <SelectContent className="rounded-lg border-[var(--primary-light)] bg-white">
                            {cities.map((city: any) => (
                              <SelectItem key={city.id} value={city.id.toString()}>
                                {city.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {profileForm.errors.city && <p className="mt-1 text-sm text-red-600">{profileForm.errors.city}</p>}
                      </div>

                      <div>
                        <label className={labelClass}>Postal Code</label>
                        <input
                          type="text"
                          value={profileForm.data.postal_code}
                          onChange={(event) => profileForm.setData('postal_code', event.target.value)}
                          className={fieldClass}
                          placeholder="Postal code"
                        />
                      </div>
                    </div>

                    <div className="mt-7 flex justify-end border-t border-[var(--primary-light)] pt-6">
                      <button
                        type="submit"
                        disabled={profileForm.processing}
                        className="rounded-lg !bg-[var(--primary)] px-6 py-3 text-sm font-bold text-white transition-colors hover:!bg-[var(--primary)] disabled:opacity-50"
                      >
                        {profileForm.processing ? 'Saving...' : 'Update Profile'}
                      </button>
                    </div>
                  </div>
                </form>

                <aside className="space-y-6">
                  <div className="rounded-2xl border border-[var(--primary-light)] bg-[#FFFAFA] p-5 shadow-sm sm:p-6">
                    <h2 className="font-serif text-3xl font-medium text-gray-900">Profile Overview</h2>
                    <div className="mt-6 space-y-4 text-sm">
                      <div className="flex items-start gap-3">
                        <Mail className="mt-1 h-4 w-4 text-[var(--primary)]" />
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Email</span>
                          <span className="mt-1 block break-all font-semibold text-gray-900">{user.email}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone className="mt-1 h-4 w-4 text-[var(--primary)]" />
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Phone</span>
                          <span className="mt-1 block font-semibold text-gray-900">{readOnlyValue(user.phone)}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-1 h-4 w-4 text-[var(--primary)]" />
                        <div>
                          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">Location</span>
                          <span className="mt-1 block font-semibold text-gray-900">{getCityName()}, {getCountryName()}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowPasswordForm(!showPasswordForm)}
                      className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--primary-light)] bg-white px-5 py-3 text-sm font-bold text-[var(--primary)] transition-colors hover:bg-[var(--primary-light)]"
                    >
                      <Lock className="h-4 w-4" />
                      {showPasswordForm ? 'Close Password Form' : 'Change Password'}
                    </button>
                  </div>

                  {showPasswordForm && (
                    <div className="rounded-2xl border border-[var(--primary-light)] bg-white p-5 shadow-sm sm:p-6">
                      <h2 className="font-serif text-3xl font-medium text-gray-900">Change Password</h2>
                      <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-5">
                        {renderPasswordInput(
                          'Current Password',
                          passwordForm.data.current_password,
                          (value) => passwordForm.setData('current_password', value),
                          showCurrentPassword,
                          setShowCurrentPassword,
                        )}
                        {renderPasswordInput(
                          'New Password',
                          passwordForm.data.password,
                          (value) => passwordForm.setData('password', value),
                          showNewPassword,
                          setShowNewPassword,
                        )}
                        {renderPasswordInput(
                          'Confirm Password',
                          passwordForm.data.password_confirmation,
                          (value) => passwordForm.setData('password_confirmation', value),
                          showConfirmPassword,
                          setShowConfirmPassword,
                        )}

                        <div className="flex flex-wrap gap-3 pt-2">
                          <button
                            type="submit"
                            disabled={passwordForm.processing}
                            className="rounded-lg !bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white transition-colors hover:!bg-[var(--primary)] disabled:opacity-50"
                          >
                            {passwordForm.processing ? 'Updating...' : 'Update Password'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowPasswordForm(false)}
                            className="rounded-lg border border-[var(--primary-light)] px-5 py-3 text-sm font-bold text-[var(--primary)] transition-colors hover:bg-[var(--primary-light)]"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </aside>
              </div>
            </div>
          </section>
        </main>
      </StoreLayout>
    </>
  );
}
