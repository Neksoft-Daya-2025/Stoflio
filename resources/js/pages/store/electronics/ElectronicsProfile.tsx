import React, { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { CalendarDays, Eye, EyeOff, Heart, Lock, Mail, MapPin, Package, Phone, ShieldCheck, User } from 'lucide-react';

interface ElectronicsProfileProps {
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

export default function ElectronicsProfile({
  user,
  store = {},
  storeContent,
  cartCount = 0,
  wishlistCount = 0,
  isLoggedIn = false,
  customPages = [],
  countries = [],
}: ElectronicsProfileProps) {
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [isEditing, setIsEditing] = useState(true);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    password: false,
    confirmation: false,
  });

  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const primaryColor = (storeContent?.theme_colors as any)?.primary || '#3A86FF';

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

  const handlePasswordSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    passwordForm.post(generateStoreUrl('store.profile.password', store), {
      onSuccess: () => {
        setShowPasswordForm(false);
        passwordForm.reset();
      },
    });
  };

  const handleProfileSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    profileForm.post(generateStoreUrl('store.profile.update', store), {
      onSuccess: () => {
        setIsEditing(false);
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
      if (user?.address?.country) {
        const country = countries.find((countryItem) => countryItem.id.toString() === user.address?.country || countryItem.name === user.address?.country);
        if (country) {
          const countryId = country.id.toString();
          if (profileForm.data.country !== countryId) {
            profileForm.setData('country', countryId);
          }

          setLoadingStates(true);
          try {
            const stateResponse = await fetch((window as any).route('api.locations.states', countryId));
            const stateData = await stateResponse.json();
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
                const cityResponse = await fetch((window as any).route('api.locations.cities', stateId));
                const cityData = await cityResponse.json();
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
        }
      }
    };

    initializeLocations();
  }, [user.address]);

  const getCountryName = () => {
    if (!user.address?.country) return 'Not provided';
    const country = countries.find((countryItem) => countryItem.id.toString() === user.address?.country || countryItem.name === user.address?.country);
    return country ? country.name : user.address?.country;
  };

  const getStateName = () => {
    if (!user.address?.state) return 'Not provided';
    const state = states.find((stateItem) => stateItem.id.toString() === user.address?.state || stateItem.name === user.address?.state);
    return state ? state.name : user.address?.state;
  };

  const getCityName = () => {
    if (!user.address?.city) return 'Not provided';
    const city = cities.find((cityItem) => cityItem.id.toString() === user.address?.city || cityItem.name === user.address?.city);
    return city ? city.name : user.address?.city;
  };

  const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Customer';
  const locationLabel = [getCityName(), getCountryName()].filter((value) => value && value !== 'Not provided').join(', ') || 'Not provided';
  const inputClass = 'w-full rounded border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-light)]';
  const displayClass = 'w-full rounded border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 outline-none';
  const labelClass = 'mb-2 block text-xs font-semibold text-slate-500';
  const primaryButtonClass = '!rounded bg-[var(--primary)] px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60';
  const secondaryButtonClass = 'rounded border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]';

  return (
    <div style={{ 
        '--primary': primaryColor,
        '--primary-light': `${primaryColor}1a`
    } as React.CSSProperties}>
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
        <main className="min-h-screen bg-white">
          <div className="border-b border-slate-200 bg-slate-50 py-4">
            <div className="container mx-auto px-4">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Link
                  href={generateStoreUrl('store.home', store)}
                  className="font-medium text-slate-500 transition-colors hover:text-[var(--primary)]"
                >
                  Home
                </Link>
                <span className="text-slate-300">/</span>
                <span className="font-semibold text-slate-900">My Profile</span>
              </div>
            </div>
          </div>

          <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
            <div className="container mx-auto px-4">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">My Profile</h1>
                  <p className="mt-3 text-sm leading-6 text-slate-500 md:text-base">
                    Keep your customer details, delivery address, and account security ready for faster electronics checkout.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="py-10 md:py-14">
            <div className="container mx-auto px-4">
              <div className="mb-8 group rounded-lg border border-slate-200 bg-white p-5 transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70 md:p-6">
                <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded border border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]">
                      <User className="h-7 w-7" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--primary)]">Customer Profile</p>
                      <h2 className="mt-1 text-2xl font-bold text-slate-950">{fullName}</h2>
                      <p className="mt-1 text-sm text-slate-500">{user.email}</p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded border border-slate-200 bg-slate-50 p-4 transition-colors group-hover:border-[var(--primary)] group-hover:bg-[var(--primary-light)]">
                      <Package className="mb-3 h-5 w-5 text-[var(--primary)]" />
                      <p className="text-xs font-semibold text-slate-500">Cart Items</p>
                      <p className="mt-1 text-xl font-bold text-slate-950">{cartCount}</p>
                    </div>
                    <div className="rounded border border-slate-200 bg-slate-50 p-4 transition-colors group-hover:border-[var(--primary)] group-hover:bg-[var(--primary-light)]">
                      <Heart className="mb-3 h-5 w-5 text-[var(--primary)]" />
                      <p className="text-xs font-semibold text-slate-500">Wishlist</p>
                      <p className="mt-1 text-xl font-bold text-slate-950">{wishlistCount}</p>
                    </div>
                    <div className="rounded border border-slate-200 bg-slate-50 p-4 transition-colors group-hover:border-[var(--primary)] group-hover:bg-[var(--primary-light)]">
                      <MapPin className="mb-3 h-5 w-5 text-[var(--primary)]" />
                      <p className="text-xs font-semibold text-slate-500">Location</p>
                      <p className="mt-1 truncate text-sm font-bold text-slate-950">{locationLabel}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-8 lg:grid-cols-[0.38fr_0.62fr]">
                <aside className="space-y-5">
                  <div className="rounded-lg border border-slate-200 bg-white p-5 transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-[var(--primary)]">Account Status</p>
                        <h3 className="mt-1 text-xl font-bold text-slate-950">Verified Customer</h3>
                      </div>
                      <ShieldCheck className="h-8 w-8 text-[var(--primary)]" />
                    </div>
                    <div className="mt-5 space-y-3 border-t border-slate-200 pt-5">
                      <div className="flex items-start gap-3">
                        <Mail className="mt-1 h-4 w-4 text-[var(--primary)]" />
                        <div>
                          <p className="text-xs font-semibold text-slate-500">Email</p>
                          <p className="text-sm font-semibold text-slate-900">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone className="mt-1 h-4 w-4 text-[var(--primary)]" />
                        <div>
                          <p className="text-xs font-semibold text-slate-500">Phone</p>
                          <p className="text-sm font-semibold text-slate-900">{user.phone || 'Not provided'}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CalendarDays className="mt-1 h-4 w-4 text-[var(--primary)]" />
                        <div>
                          <p className="text-xs font-semibold text-slate-500">Date of Birth</p>
                          <p className="text-sm font-semibold text-slate-900">{user.date_of_birth || 'Not provided'}</p>
                        </div>
                      </div>
                    </div>
                  </div>


                </aside>

                <div className="space-y-6">
                  <form onSubmit={handleProfileSubmit} className="rounded-lg border border-slate-200 bg-white transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70">
                    <div className="border-b border-slate-200 p-5 md:p-6">
                      <p className="text-sm font-semibold text-[var(--primary)]">Profile Details</p>
                      <h3 className="mt-1 text-2xl font-bold text-slate-950">Personal & Contact Information</h3>
                    </div>

                    <div className="space-y-8 p-5 md:p-6">
                      <div className="grid gap-5 md:grid-cols-2">
                        <div>
                          <label className={labelClass}>First Name</label>
                          <input
                            type="text"
                            value={isEditing ? profileForm.data.first_name : user.first_name}
                            onChange={(event) => profileForm.setData('first_name', event.target.value)}
                            className={isEditing ? inputClass : displayClass}
                            readOnly={!isEditing}
                            required
                          />
                          {profileForm.errors.first_name && <p className="mt-2 text-sm text-red-600">{profileForm.errors.first_name}</p>}
                        </div>

                        <div>
                          <label className={labelClass}>Last Name</label>
                          <input
                            type="text"
                            value={isEditing ? profileForm.data.last_name : user.last_name}
                            onChange={(event) => profileForm.setData('last_name', event.target.value)}
                            className={isEditing ? inputClass : displayClass}
                            readOnly={!isEditing}
                            required
                          />
                          {profileForm.errors.last_name && <p className="mt-2 text-sm text-red-600">{profileForm.errors.last_name}</p>}
                        </div>

                        <div>
                          <label className={labelClass}>Email Address</label>
                          <div className="relative">
                            <input
                              type="email"
                              value={isEditing ? profileForm.data.email : user.email}
                              onChange={(event) => profileForm.setData('email', event.target.value)}
                              className={`${isEditing ? inputClass : displayClass} pr-11`}
                              readOnly={!isEditing}
                              required
                            />
                            <Mail className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          </div>
                          {profileForm.errors.email && <p className="mt-2 text-sm text-red-600">{profileForm.errors.email}</p>}
                        </div>

                        <div>
                          <label className={labelClass}>Phone Number</label>
                          <div className="relative">
                            <input
                              type="tel"
                              value={isEditing ? profileForm.data.phone : user.phone || 'Not provided'}
                              onChange={(event) => profileForm.setData('phone', event.target.value)}
                              className={`${isEditing ? inputClass : displayClass} pr-11`}
                              readOnly={!isEditing}
                              placeholder="Enter phone number"
                            />
                            <Phone className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>Date of Birth</label>
                          <input
                            type={isEditing ? 'date' : 'text'}
                            value={isEditing ? profileForm.data.date_of_birth : user.date_of_birth || 'Not provided'}
                            onChange={(event) => profileForm.setData('date_of_birth', event.target.value)}
                            className={isEditing ? inputClass : displayClass}
                            readOnly={!isEditing}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>Gender</label>
                          {isEditing ? (
                            <select
                              value={profileForm.data.gender}
                              onChange={(event) => profileForm.setData('gender', event.target.value)}
                              className={inputClass}
                            >
                              <option value="">Select gender</option>
                              <option value="male">Male</option>
                              <option value="female">Female</option>
                              <option value="other">Other</option>
                            </select>
                          ) : (
                            <input type="text" value={user.gender || 'Not provided'} className={displayClass} readOnly />
                          )}
                        </div>
                      </div>

                      <div className="border-t border-slate-200 pt-8">
                        <div className="mb-5 flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded border border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]">
                            <MapPin className="h-5 w-5" />
                          </span>
                          <div>
                            <p className="text-sm font-semibold text-[var(--primary)]">Delivery Address</p>
                            <h4 className="text-lg font-bold text-slate-950">Saved shipping details</h4>
                          </div>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                          <div className="md:col-span-2">
                            <label className={labelClass}>Street Address</label>
                            <input
                              type="text"
                              value={isEditing ? profileForm.data.address : user.address?.address || 'Not provided'}
                              onChange={(event) => profileForm.setData('address', event.target.value)}
                              className={isEditing ? inputClass : displayClass}
                              readOnly={!isEditing}
                              placeholder="123 Main Street"
                            />
                            {profileForm.errors.address && <p className="mt-2 text-sm text-red-600">{profileForm.errors.address}</p>}
                          </div>

                          <div>
                            <label className={labelClass}>Country</label>
                            {isEditing ? (
                              <select value={profileForm.data.country} onChange={(event) => handleCountryChange(event.target.value)} className={inputClass}>
                                <option value="">Select country</option>
                                {countries.map((country: any) => (
                                  <option key={country.id} value={country.id.toString()}>
                                    {country.name}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input type="text" value={getCountryName()} className={displayClass} readOnly />
                            )}
                            {profileForm.errors.country && <p className="mt-2 text-sm text-red-600">{profileForm.errors.country}</p>}
                          </div>

                          <div>
                            <label className={labelClass}>State</label>
                            {isEditing ? (
                              <select
                                value={profileForm.data.state}
                                onChange={(event) => handleStateChange(event.target.value)}
                                className={inputClass}
                                disabled={!profileForm.data.country || loadingStates}
                              >
                                <option value="">{loadingStates ? 'Loading states...' : 'Select state'}</option>
                                {states.map((state: any) => (
                                  <option key={state.id} value={state.id.toString()}>
                                    {state.name}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input type="text" value={getStateName()} className={displayClass} readOnly />
                            )}
                            {profileForm.errors.state && <p className="mt-2 text-sm text-red-600">{profileForm.errors.state}</p>}
                          </div>

                          <div>
                            <label className={labelClass}>City</label>
                            {isEditing ? (
                              <select
                                value={profileForm.data.city}
                                onChange={(event) => profileForm.setData('city', event.target.value)}
                                className={inputClass}
                                disabled={!profileForm.data.state || loadingCities}
                              >
                                <option value="">{loadingCities ? 'Loading cities...' : 'Select city'}</option>
                                {cities.map((city: any) => (
                                  <option key={city.id} value={city.id.toString()}>
                                    {city.name}
                                  </option>
                                ))}
                              </select>
                            ) : (
                              <input type="text" value={getCityName()} className={displayClass} readOnly />
                            )}
                            {profileForm.errors.city && <p className="mt-2 text-sm text-red-600">{profileForm.errors.city}</p>}
                          </div>

                          <div>
                            <label className={labelClass}>Postal Code</label>
                            <input
                              type="text"
                              value={isEditing ? profileForm.data.postal_code : user.address?.postal_code || 'Not provided'}
                              onChange={(event) => profileForm.setData('postal_code', event.target.value)}
                              className={isEditing ? inputClass : displayClass}
                              readOnly={!isEditing}
                              placeholder="12345"
                            />
                          </div>
                        </div>
                      </div>

                      {(
                        <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row">
                          <button type="submit" disabled={profileForm.processing} className={primaryButtonClass}>
                            {profileForm.processing ? 'Saving...' : 'Save Changes'}
                          </button>
                        </div>
                      )}
                    </div>
                  </form>

                  <div className="rounded-lg border border-slate-200 bg-white transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70">
                    <div className="flex flex-col gap-4 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between md:p-6">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded border border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]">
                          <Lock className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-[var(--primary)]">Security</p>
                          <h3 className="text-xl font-bold text-slate-950">Change Password</h3>
                        </div>
                      </div>

                      {!showPasswordForm && (
                        <button type="button" onClick={() => setShowPasswordForm(true)} className={primaryButtonClass}>
                          Update Password
                        </button>
                      )}
                    </div>

                    {showPasswordForm ? (
                      <form onSubmit={handlePasswordSubmit} className="space-y-5 p-5 md:p-6">
                        <div>
                          <label className={labelClass}>Current Password</label>
                          <div className="relative">
                            <input
                              type={showPasswords.current ? 'text' : 'password'}
                              value={passwordForm.data.current_password}
                              onChange={(event) => passwordForm.setData('current_password', event.target.value)}
                              className={`${inputClass} pr-12`}
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowPasswords((current) => ({ ...current, current: !current.current }))}
                              className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-[var(--primary)]"
                              aria-label={showPasswords.current ? 'Hide current password' : 'Show current password'}
                            >
                              {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                          <div>
                            <label className={labelClass}>New Password</label>
                            <div className="relative">
                              <input
                                type={showPasswords.password ? 'text' : 'password'}
                                value={passwordForm.data.password}
                                onChange={(event) => passwordForm.setData('password', event.target.value)}
                                className={`${inputClass} pr-12`}
                                required
                              />
                              <button
                                type="button"
                                onClick={() => setShowPasswords((current) => ({ ...current, password: !current.password }))}
                                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-[var(--primary)]"
                                aria-label={showPasswords.password ? 'Hide new password' : 'Show new password'}
                              >
                                {showPasswords.password ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className={labelClass}>Confirm New Password</label>
                            <div className="relative">
                              <input
                                type={showPasswords.confirmation ? 'text' : 'password'}
                                value={passwordForm.data.password_confirmation}
                                onChange={(event) => passwordForm.setData('password_confirmation', event.target.value)}
                                className={`${inputClass} pr-12`}
                                required
                              />
                              <button
                                type="button"
                                onClick={() => setShowPasswords((current) => ({ ...current, confirmation: !current.confirmation }))}
                                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-[var(--primary)]"
                                aria-label={showPasswords.confirmation ? 'Hide confirmation password' : 'Show confirmation password'}
                              >
                                {showPasswords.confirmation ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row">
                          <button type="submit" disabled={passwordForm.processing} className={primaryButtonClass}>
                            {passwordForm.processing ? 'Updating...' : 'Update Password'}
                          </button>
                          <button type="button" onClick={() => setShowPasswordForm(false)} className={secondaryButtonClass}>
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="p-5 md:p-6">
                        <p className="text-sm leading-6 text-slate-600">
                          Use a strong password to protect saved addresses, orders, and wishlist products.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </StoreLayout>
    </div>
  );
}
