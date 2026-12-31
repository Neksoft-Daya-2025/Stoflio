import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, useForm } from '@inertiajs/react';
import { Calendar, ChevronRight, Eye, EyeOff, Lock, Mail, MapPin, Phone, User } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

interface StoreData {
    id?: number;
    name?: string;
    logo?: string | null;
    slug?: string;
    theme?: string;
    [key: string]: unknown;
}

interface AddressData {
    address?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
}

interface UserData {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
    date_of_birth?: string;
    gender?: string;
    address?: AddressData;
}

interface LocationOption {
    id: number | string;
    name: string;
}

interface FashionProfileProps {
    user: UserData;
    store: StoreData;
    storeContent?: Record<string, unknown>;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
    countries?: LocationOption[];
}

interface LocationResponse {
    states?: LocationOption[];
    cities?: LocationOption[];
}

const getRoute = (name: string, parameter: string) => {
    const routeFunction = (window as Window & { route?: (routeName: string, routeParameter: string) => string }).route;
    return routeFunction ? routeFunction(name, parameter) : '';
};

export default function FashionProfile({
    user,
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    customPages = [],
    countries = [],
}: FashionProfileProps) {
    const [isEditing, setIsEditing] = useState(true);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [visiblePasswordFields, setVisiblePasswordFields] = useState<Record<string, boolean>>({});
    const [states, setStates] = useState<LocationOption[]>([]);
    const [cities, setCities] = useState<LocationOption[]>([]);
    const [loadingStates, setLoadingStates] = useState(false);
    const [loadingCities, setLoadingCities] = useState(false);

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

    const getCountryName = () => {
        if (!user.address?.country) return 'Not provided';
        const country = countries.find((item) => item.id.toString() === user.address?.country?.toString() || item.name === user.address?.country);
        return country?.name || user.address.country;
    };

    const getStateName = () => {
        if (!user.address?.state) return 'Not provided';
        const state = states.find((item) => item.id.toString() === user.address?.state?.toString() || item.name === user.address?.state);
        if (state) return state.name;
        const isId = /^\d+$/.test(user.address.state.toString());
        if (isId && (loadingStates || states.length === 0)) return 'Loading...';
        return user.address.state;
    };

    const getCityName = () => {
        if (!user.address?.city) return 'Not provided';
        const city = cities.find((item) => item.id.toString() === user.address?.city?.toString() || item.name === user.address?.city);
        if (city) return city.name;
        const isId = /^\d+$/.test(user.address.city.toString());
        if (isId && (loadingCities || cities.length === 0)) return 'Loading...';
        return user.address.city;
    };

    const fetchStates = async (countryId: string) => {
        const response = await fetch(getRoute('api.locations.states', countryId));
        const data = (await response.json()) as LocationResponse;
        return data.states || [];
    };

    const fetchCities = async (stateId: string) => {
        const response = await fetch(getRoute('api.locations.cities', stateId));
        const data = (await response.json()) as LocationResponse;
        return data.cities || [];
    };

    const handleCountryChange = async (countryId: string) => {
        profileForm.setData('country', countryId);
        profileForm.setData('state', '');
        profileForm.setData('city', '');
        setStates([]);
        setCities([]);

        if (!countryId) return;

        setLoadingStates(true);
        try {
            setStates(await fetchStates(countryId));
        } catch (error) {
            console.error('Failed to load states:', error);
        } finally {
            setLoadingStates(false);
        }
    };

    const handleStateChange = async (stateId: string) => {
        profileForm.setData('state', stateId);
        profileForm.setData('city', '');
        setCities([]);

        if (!stateId) return;

        setLoadingCities(true);
        try {
            setCities(await fetchCities(stateId));
        } catch (error) {
            console.error('Failed to load cities:', error);
        } finally {
            setLoadingCities(false);
        }
    };

    useEffect(() => {
        const initializeLocations = async () => {
            if (!user.address?.country) return;

            const country = countries.find((item) => item.id.toString() === user.address?.country || item.name === user.address?.country);
            if (!country) return;

            const countryId = country.id.toString();
            if (profileForm.data.country !== countryId) {
                profileForm.setData('country', countryId);
            }

            setLoadingStates(true);
            try {
                const loadedStates = await fetchStates(countryId);
                setStates(loadedStates);

                if (!user.address.state) return;

                const state = loadedStates.find((item) => item.id.toString() === user.address?.state || item.name === user.address?.state);
                if (!state) return;

                const stateId = state.id.toString();
                if (profileForm.data.state !== stateId) {
                    profileForm.setData('state', stateId);
                }

                setLoadingCities(true);
                const loadedCities = await fetchCities(stateId);
                setCities(loadedCities);

                if (!user.address.city) return;

                const city = loadedCities.find((item) => item.id.toString() === user.address?.city || item.name === user.address?.city);
                if (city && profileForm.data.city !== city.id.toString()) {
                    profileForm.setData('city', city.id.toString());
                }
            } catch (error) {
                console.error('Failed to initialize locations:', error);
            } finally {
                setLoadingStates(false);
                setLoadingCities(false);
            }
        };

        initializeLocations();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user.address]);

    const handleProfileSubmit = (event: FormEvent) => {
        event.preventDefault();
        profileForm.post(generateStoreUrl('store.profile.update', store), {
            onSuccess: () => setIsEditing(false),
        });
    };

    const handlePasswordSubmit = (event: FormEvent) => {
        event.preventDefault();
        passwordForm.post(generateStoreUrl('store.profile.password', store), {
            onSuccess: () => {
                setShowPasswordForm(false);
                passwordForm.reset();
            },
        });
    };

    const inputClass = (editable = isEditing) =>
        `w-full rounded-full border bg-white py-3.5 pr-12 pl-4 text-sm text-[#4A2A33] transition-colors outline-none placeholder:text-gray-400 ${
            editable ? 'border-[#E8DDE1] focus:border-[#9A3B52]' : 'cursor-default border-[#F1E8EB] bg-[#FCFAF8]'
        }`;

    const passwordInputClass =
        'w-full rounded-full border border-[#E8DDE1] bg-white py-3.5 pr-12 pl-12 text-sm text-[#4A2A33] transition-colors outline-none placeholder:text-gray-400 focus:border-[#9A3B52]';

    const iconClass = 'pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-gray-400';

    const togglePasswordVisibility = (field: string) => {
        setVisiblePasswordFields((current) => ({
            ...current,
            [field]: !current[field],
        }));
    };

    const profileStats = [
        { label: 'Email', value: user.email || 'Not provided' },
        { label: 'Phone', value: user.phone || 'Not provided' },
        {
            label: 'Location',
            value: [getCityName(), getCountryName()].filter((value) => value && value !== 'Not provided').join(', ') || 'Not provided',
        },
    ];

    return (
        <>
            <Head title={`My Profile - ${store.name || 'Store'}`} />

            <StoreLayout
                storeName={store.name}
                logo={store.logo}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                customPages={customPages.length > 0 ? customPages : undefined}
                storeContent={storeContent}
                storeId={store.id}
                store={store}
                theme={store.theme || 'fashion'}
            >
                <main className="min-h-screen bg-[#FCFAF8]">
                    <section className="border-b border-[#F1E8EB] bg-[#FCFAF8] py-4">
                        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                            <nav className="flex items-center text-sm font-light">
                                <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 transition-colors hover:text-[#9A3B52]">
                                    Home
                                </Link>
                                <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                                <span className="text-[#4A2A33]">My Profile</span>
                            </nav>
                        </div>
                    </section>

                    <section className="py-12 lg:py-20">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="mb-8 flex flex-col justify-between gap-3 border-b border-[#F1E8EB] pb-5 sm:flex-row sm:items-end">
                                <div>
                                    <p className="mb-2 text-xs font-medium text-[#9A3B52]">Account</p>
                                    <h1 className="text-3xl font-light tracking-tight text-[#4A2A33]">My Profile</h1>
                                </div>
                                <p className="text-sm font-light text-gray-500">Manage your personal details and account security</p>
                            </div>

                            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[320px_minmax(0,1fr)]">
                                <aside className="lg:sticky lg:top-28 lg:self-start">
                                    <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-xl shadow-rose-900/5">
                                        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#FCFAF8] text-[#9A3B52]">
                                            <User className="h-7 w-7" />
                                        </div>
                                        <h2 className="text-2xl font-light tracking-tight text-[#4A2A33]">
                                            {[user.first_name, user.last_name].filter(Boolean).join(' ') || 'Customer'}
                                        </h2>
                                        <p className="mt-2 text-sm font-light text-gray-500">{user.email || 'No email provided'}</p>

                                        <div className="mt-6 border-t border-[#F1E8EB] pt-5">
                                            <h3 className="mb-4 text-sm font-medium text-[#9A3B52]">Profile Snapshot</h3>
                                            <div className="space-y-4">
                                                {profileStats.map((stat) => (
                                                    <div key={stat.label} className="border-b border-[#F1E8EB] pb-4 last:border-0 last:pb-0">
                                                        <p className="text-xs font-medium text-gray-400">{stat.label}</p>
                                                        <p className="mt-1 text-sm font-light break-words text-[#4A2A33]">{stat.value}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </aside>

                                <div className="space-y-6">
                                    <form
                                        onSubmit={handleProfileSubmit}
                                        className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm sm:p-8"
                                    >
                                        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#F1E8EB] pb-5 sm:flex-row sm:items-center">
                                            <div>
                                                <h2 className="text-2xl font-light tracking-tight text-[#4A2A33]">Profile Details</h2>
                                                <p className="mt-1 text-sm font-light text-gray-500">
                                                    Keep your checkout and delivery details updated.
                                                </p>
                                            </div>

                                        </div>

                                        <div className="space-y-8">
                                            <section>
                                                <h3 className="mb-5 text-sm font-medium text-[#9A3B52]">Personal Information</h3>
                                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                                    <div>
                                                        <label className="mb-2 block text-xs font-medium text-[#4A2A33]">First Name</label>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={isEditing ? profileForm.data.first_name : user.first_name || ''}
                                                                onChange={(event) => profileForm.setData('first_name', event.target.value)}
                                                                className={inputClass()}
                                                                readOnly={!isEditing}
                                                                required
                                                            />
                                                            <User className={iconClass} />
                                                        </div>
                                                        {profileForm.errors.first_name && (
                                                            <p className="mt-2 text-sm text-red-600">{profileForm.errors.first_name}</p>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <label className="mb-2 block text-xs font-medium text-[#4A2A33]">Last Name</label>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={isEditing ? profileForm.data.last_name : user.last_name || ''}
                                                                onChange={(event) => profileForm.setData('last_name', event.target.value)}
                                                                className={inputClass()}
                                                                readOnly={!isEditing}
                                                                required
                                                            />
                                                            <User className={iconClass} />
                                                        </div>
                                                        {profileForm.errors.last_name && (
                                                            <p className="mt-2 text-sm text-red-600">{profileForm.errors.last_name}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </section>

                                            <section>
                                                <h3 className="mb-5 text-sm font-medium text-[#9A3B52]">Contact Information</h3>
                                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                                    <div>
                                                        <label className="mb-2 block text-xs font-medium text-[#4A2A33]">Email Address</label>
                                                        <div className="relative">
                                                            <input
                                                                type="email"
                                                                value={isEditing ? profileForm.data.email : user.email || ''}
                                                                onChange={(event) => profileForm.setData('email', event.target.value)}
                                                                className={inputClass()}
                                                                readOnly={!isEditing}
                                                                required
                                                            />
                                                            <Mail className={iconClass} />
                                                        </div>
                                                        {profileForm.errors.email && (
                                                            <p className="mt-2 text-sm text-red-600">{profileForm.errors.email}</p>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <label className="mb-2 block text-xs font-medium text-[#4A2A33]">Phone Number</label>
                                                        <div className="relative">
                                                            <input
                                                                type="tel"
                                                                value={isEditing ? profileForm.data.phone : user.phone || 'Not provided'}
                                                                onChange={(event) => profileForm.setData('phone', event.target.value)}
                                                                className={inputClass()}
                                                                readOnly={!isEditing}
                                                            />
                                                            <Phone className={iconClass} />
                                                        </div>
                                                        {profileForm.errors.phone && (
                                                            <p className="mt-2 text-sm text-red-600">{profileForm.errors.phone}</p>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <label className="mb-2 block text-xs font-medium text-[#4A2A33]">Date of Birth</label>
                                                        <div className="relative">
                                                            <input
                                                                type={isEditing ? 'date' : 'text'}
                                                                value={
                                                                    isEditing
                                                                        ? profileForm.data.date_of_birth
                                                                        : user.date_of_birth || 'Not provided'
                                                                }
                                                                onChange={(event) => profileForm.setData('date_of_birth', event.target.value)}
                                                                className={inputClass()}
                                                                readOnly={!isEditing}
                                                            />
                                                            <Calendar className={iconClass} />
                                                        </div>
                                                        {profileForm.errors.date_of_birth && (
                                                            <p className="mt-2 text-sm text-red-600">{profileForm.errors.date_of_birth}</p>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <label className="mb-2 block text-xs font-medium text-[#4A2A33]">Gender</label>
                                                        {isEditing ? (
                                                            <select
                                                                value={profileForm.data.gender}
                                                                onChange={(event) => profileForm.setData('gender', event.target.value)}
                                                                className="w-full rounded-full border border-[#E8DDE1] bg-white px-4 py-3.5 text-sm text-[#4A2A33] transition-colors outline-none focus:border-[#9A3B52]"
                                                            >
                                                                <option value="">Select Gender</option>
                                                                <option value="male">Male</option>
                                                                <option value="female">Female</option>
                                                                <option value="other">Other</option>
                                                                <option value="prefer_not_to_say">Prefer not to say</option>
                                                            </select>
                                                        ) : (
                                                            <input
                                                                type="text"
                                                                value={user.gender || 'Not provided'}
                                                                className={inputClass(false)}
                                                                readOnly
                                                            />
                                                        )}
                                                        {profileForm.errors.gender && (
                                                            <p className="mt-2 text-sm text-red-600">{profileForm.errors.gender}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </section>

                                            <section>
                                                <h3 className="mb-5 text-sm font-medium text-[#9A3B52]">Address Information</h3>
                                                <div className="space-y-5">
                                                    <div>
                                                        <label className="mb-2 block text-xs font-medium text-[#4A2A33]">Street Address</label>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={isEditing ? profileForm.data.address : user.address?.address || 'Not provided'}
                                                                onChange={(event) => profileForm.setData('address', event.target.value)}
                                                                className={inputClass()}
                                                                readOnly={!isEditing}
                                                                placeholder="Enter your street address"
                                                            />
                                                            <MapPin className={iconClass} />
                                                        </div>
                                                        {profileForm.errors.address && (
                                                            <p className="mt-2 text-sm text-red-600">{profileForm.errors.address}</p>
                                                        )}
                                                    </div>

                                                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                                        <div>
                                                            <label className="mb-2 block text-xs font-medium text-[#4A2A33]">Country</label>
                                                            {isEditing ? (
                                                                <Select value={profileForm.data.country} onValueChange={handleCountryChange}>
                                                                    <SelectTrigger className="h-auto rounded-full border-[#E8DDE1] bg-white px-4 py-3.5 text-sm font-light text-[#4A2A33] focus:border-[#9A3B52] focus:ring-0">
                                                                        <SelectValue placeholder="Select Country" />
                                                                    </SelectTrigger>
                                                                    <SelectContent className="rounded-[1rem] border-[#F1E8EB] bg-white shadow-xl">
                                                                        {countries.map((country) => (
                                                                            <SelectItem key={country.id} value={country.id.toString()}>
                                                                                {country.name}
                                                                            </SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                            ) : (
                                                                <input type="text" value={getCountryName()} className={inputClass(false)} readOnly />
                                                            )}
                                                            {profileForm.errors.country && (
                                                                <p className="mt-2 text-sm text-red-600">{profileForm.errors.country}</p>
                                                            )}
                                                        </div>

                                                        <div>
                                                            <label className="mb-2 block text-xs font-medium text-[#4A2A33]">State</label>
                                                            {isEditing ? (
                                                                <Select
                                                                    value={profileForm.data.state}
                                                                    onValueChange={handleStateChange}
                                                                    disabled={!profileForm.data.country || loadingStates}
                                                                >
                                                                    <SelectTrigger className="h-auto rounded-full border-[#E8DDE1] bg-white px-4 py-3.5 text-sm font-light text-[#4A2A33] focus:border-[#9A3B52] focus:ring-0 disabled:opacity-60">
                                                                        <SelectValue placeholder={loadingStates ? 'Loading...' : 'Select State'} />
                                                                    </SelectTrigger>
                                                                    <SelectContent className="rounded-[1rem] border-[#F1E8EB] bg-white shadow-xl">
                                                                        {states.map((state) => (
                                                                            <SelectItem key={state.id} value={state.id.toString()}>
                                                                                {state.name}
                                                                            </SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                            ) : (
                                                                <input type="text" value={getStateName()} className={inputClass(false)} readOnly />
                                                            )}
                                                            {profileForm.errors.state && (
                                                                <p className="mt-2 text-sm text-red-600">{profileForm.errors.state}</p>
                                                            )}
                                                        </div>

                                                        <div>
                                                            <label className="mb-2 block text-xs font-medium text-[#4A2A33]">City</label>
                                                            {isEditing ? (
                                                                <Select
                                                                    value={profileForm.data.city}
                                                                    onValueChange={(value) => profileForm.setData('city', value)}
                                                                    disabled={!profileForm.data.state || loadingCities}
                                                                >
                                                                    <SelectTrigger className="h-auto rounded-full border-[#E8DDE1] bg-white px-4 py-3.5 text-sm font-light text-[#4A2A33] focus:border-[#9A3B52] focus:ring-0 disabled:opacity-60">
                                                                        <SelectValue placeholder={loadingCities ? 'Loading...' : 'Select City'} />
                                                                    </SelectTrigger>
                                                                    <SelectContent className="rounded-[1rem] border-[#F1E8EB] bg-white shadow-xl">
                                                                        {cities.map((city) => (
                                                                            <SelectItem key={city.id} value={city.id.toString()}>
                                                                                {city.name}
                                                                            </SelectItem>
                                                                        ))}
                                                                    </SelectContent>
                                                                </Select>
                                                            ) : (
                                                                <input type="text" value={getCityName()} className={inputClass(false)} readOnly />
                                                            )}
                                                            {profileForm.errors.city && (
                                                                <p className="mt-2 text-sm text-red-600">{profileForm.errors.city}</p>
                                                            )}
                                                        </div>

                                                        <div>
                                                            <label className="mb-2 block text-xs font-medium text-[#4A2A33]">Postal Code</label>
                                                            <input
                                                                type="text"
                                                                value={
                                                                    isEditing
                                                                        ? profileForm.data.postal_code
                                                                        : user.address?.postal_code || 'Not provided'
                                                                }
                                                                onChange={(event) => profileForm.setData('postal_code', event.target.value)}
                                                                className={inputClass()}
                                                                readOnly={!isEditing}
                                                                placeholder="ZIP/Postal Code"
                                                            />
                                                            {profileForm.errors.postal_code && (
                                                                <p className="mt-2 text-sm text-red-600">{profileForm.errors.postal_code}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </section>
                                        </div>

                                        <div className="mt-8 flex flex-col gap-3 border-t border-[#F1E8EB] pt-6 sm:flex-row">
                                            <button
                                                type="submit"
                                                disabled={profileForm.processing}
                                                className="rounded-full !bg-[#9A3B52] px-7 py-3 text-sm font-medium text-white transition-colors hover:!bg-[#7D2E41] disabled:opacity-60"
                                            >
                                                {profileForm.processing ? 'Saving...' : 'Save Changes'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowPasswordForm((value) => !value)}
                                                className="rounded-full border border-[#E8DDE1] bg-white px-7 py-3 text-sm font-medium text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52]"
                                            >
                                                {showPasswordForm ? 'Hide Password Form' : 'Change Password'}
                                            </button>
                                        </div>
                                    </form>

                                    {showPasswordForm && (
                                        <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm sm:p-8">
                                            <div className="mb-6 border-b border-[#F1E8EB] pb-5">
                                                <h2 className="text-2xl font-light tracking-tight text-[#4A2A33]">Change Password</h2>
                                                <p className="mt-1 text-sm font-light text-gray-500">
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
                                                        <label className="mb-2 block text-xs font-medium text-[#4A2A33]">{field.label}</label>
                                                        <div className="relative">
                                                            <input
                                                                type={visiblePasswordFields[field.key] ? 'text' : 'password'}
                                                                value={passwordForm.data[field.key as keyof typeof passwordForm.data]}
                                                                onChange={(event) =>
                                                                    passwordForm.setData(
                                                                        field.key as keyof typeof passwordForm.data,
                                                                        event.target.value,
                                                                    )
                                                                }
                                                                className={passwordInputClass}
                                                                required
                                                            />
                                                            <Lock className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                                            <button
                                                                type="button"
                                                                onClick={() => togglePasswordVisibility(field.key)}
                                                                className="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#9A3B52]"
                                                                aria-label={
                                                                    visiblePasswordFields[field.key] ? `Hide ${field.label}` : `Show ${field.label}`
                                                                }
                                                            >
                                                                {visiblePasswordFields[field.key] ? (
                                                                    <EyeOff className="h-5 w-5" />
                                                                ) : (
                                                                    <Eye className="h-5 w-5" />
                                                                )}
                                                            </button>
                                                        </div>
                                                        {passwordForm.errors[field.key as keyof typeof passwordForm.errors] && (
                                                            <p className="mt-2 text-sm text-red-600">
                                                                {passwordForm.errors[field.key as keyof typeof passwordForm.errors]}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}

                                                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                                                    <button
                                                        type="submit"
                                                        disabled={passwordForm.processing}
                                                        className="rounded-full !bg-[#9A3B52] px-7 py-3 text-sm font-medium text-white transition-colors hover:!bg-[#7D2E41] disabled:opacity-60"
                                                    >
                                                        {passwordForm.processing ? 'Updating...' : 'Update Password'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPasswordForm(false)}
                                                        className="rounded-full border border-[#E8DDE1] bg-white px-7 py-3 text-sm font-medium text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52]"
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
