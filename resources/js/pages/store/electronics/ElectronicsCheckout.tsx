import { CartProvider } from '@/contexts/CartContext';
import StoreLayout from '@/layouts/StoreLayout';
import { formatCurrency } from '@/utils/currency-formatter';
import { handleOrderPlacement as handleCashfreeOrderPlacement } from '@/utils/cashfree-payment';
import { handleOrderPlacement as handleFlutterwaveOrderPlacement } from '@/utils/flutterwave-payment';
import { getImageUrl } from '@/utils/image-helper';
import { handleOrderPlacement as handleRazorpayOrderPlacement } from '@/utils/razorpay-payment';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { Check, CreditCard, FileText, Lock, MapPin, PackageCheck, Shield, Truck } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

interface ElectronicsCheckoutProps {
    cartItems: any[];
    cartSummary: any;
    shippingMethods: any[];
    enabledPaymentMethods?: any;
    user?: any;
    store: any;
    storeContent?: any;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    countries?: any[];
    customPages?: any[];
}

const methodNames: Record<string, string> = {
    stripe: 'Credit Card (Stripe)',
    paypal: 'PayPal',
    razorpay: 'Razorpay',
    paystack: 'Paystack',
    flutterwave: 'Flutterwave',
    bank: 'Bank Transfer',
    mercadopago: 'MercadoPago',
    paytabs: 'PayTabs',
    skrill: 'Skrill',
    midtrans: 'Midtrans',
    coingate: 'CoinGate',
    payfast: 'PayFast',
    tap: 'Tap',
    xendit: 'Xendit',
    paytr: 'PayTR',
    mollie: 'Mollie',
    toyyibpay: 'toyyibPay',
    cashfree: 'Cashfree',
    iyzipay: 'Iyzipay',
    benefit: 'Benefit',
    yookassa: 'YooKassa',
    ozow: 'Ozow',
    easebuzz: 'Easebuzz',
    khalti: 'Khalti',
    authorizenet: 'Authorize.Net',
    fedapay: 'FedaPay',
    payhere: 'PayHere',
    cinetpay: 'CinetPay',
};

const steps = [
    { id: 'shipping', name: 'Shipping', icon: Truck },
    { id: 'payment', name: 'Payment', icon: CreditCard },
    { id: 'review', name: 'Review', icon: Check },
];

function parseVariants(item: any) {
    const variants = item.selected_variants || item.variants;
    if (!variants) return {};
    if (typeof variants === 'string') {
        try {
            const parsed = JSON.parse(variants);
            return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
        } catch {
            return {};
        }
    }
    return typeof variants === 'object' && !Array.isArray(variants) ? variants : {};
}

function ElectronicsCheckoutContent({
    cartItems = [],
    cartSummary = {},
    shippingMethods = [],
    enabledPaymentMethods = {},
    user,
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = false,
    countries = [],
    customPages = [],
}: ElectronicsCheckoutProps) {
    const { props } = usePage();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];
    const initialPaymentMethod = enabledPaymentMethods.cod
        ? 'cod'
        : Object.keys(enabledPaymentMethods).find((method) => enabledPaymentMethods[method]) || 'cod';

    const [currentStep, setCurrentStep] = useState('shipping');
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';
    const [shippingData, setShippingData] = useState({
        firstName: user?.first_name || '',
        lastName: user?.last_name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        street: user?.address?.address || '',
        city: user?.address?.city || '',
        state: user?.address?.state || '',
        zip: user?.address?.postal_code || '',
        country: user?.address?.country || '',
    });
    const [states, setStates] = useState<any[]>([]);
    const [cities, setCities] = useState<any[]>([]);
    const [loadingStates, setLoadingStates] = useState(false);
    const [loadingCities, setLoadingCities] = useState(false);
    const [selectedCountryName, setSelectedCountryName] = useState('');
    const [selectedStateName, setSelectedStateName] = useState('');
    const [selectedCityName, setSelectedCityName] = useState('');
    const [selectedShippingId, setSelectedShippingId] = useState<number | null>(null);
    const [sameAsShipping, setSameAsShipping] = useState(true);
    const [billingFirstName, setBillingFirstName] = useState(user?.first_name || '');
    const [billingLastName, setBillingLastName] = useState(user?.last_name || '');
    const [billingEmail, setBillingEmail] = useState(user?.email || '');
    const [billingPhone, setBillingPhone] = useState(user?.phone || '');
    const [billingStreet, setBillingStreet] = useState(user?.address?.address || '');
    const [billingCity, setBillingCity] = useState(user?.address?.city || '');
    const [billingState, setBillingState] = useState(user?.address?.state || '');
    const [billingZip, setBillingZip] = useState(user?.address?.postal_code || '');
    const [billingCountry, setBillingCountry] = useState(user?.address?.country || '');
    const [billingStates, setBillingStates] = useState<any[]>([]);
    const [billingCities, setBillingCities] = useState<any[]>([]);
    const [loadingBillingStates, setLoadingBillingStates] = useState(false);
    const [loadingBillingCities, setLoadingBillingCities] = useState(false);
    const [selectedBillingCountryName, setSelectedBillingCountryName] = useState('');
    const [selectedBillingStateName, setSelectedBillingStateName] = useState('');
    const [selectedBillingCityName, setSelectedBillingCityName] = useState('');
    const [paymentMethod, setPaymentMethod] = useState(initialPaymentMethod);
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [bankTransferFile, setBankTransferFile] = useState<File | null>(null);
    const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});
    const [shippingErrors, setShippingErrors] = useState<Record<string, string>>({});
    const [orderNotes, setOrderNotes] = useState('');
    const [couponCode, setCouponCode] = useState('');
    const [couponApplied, setCouponApplied] = useState(false);
    const [couponDiscount, setCouponDiscount] = useState(0);
    const [couponMessage, setCouponMessage] = useState('');
    const [couponError, setCouponError] = useState('');
    const [couponSubmitting, setCouponSubmitting] = useState(false);

    useEffect(() => {
        if (!shippingData.country || !countries?.length) return;
        const prefilledState = user?.address?.state || '';
        const prefilledCity = user?.address?.city || '';
        const countryObj = countries.find((c: any) => c.id.toString() === shippingData.country);
        if (countryObj) setSelectedCountryName(countryObj.name);
        setLoadingStates(true);
        fetch(route('api.locations.states', shippingData.country))
            .then((r) => r.json())
            .then((data) => {
                const stateList = data.states || [];
                setStates(stateList);
                if (prefilledState) {
                    const stateObj = stateList.find((s: any) => s.id.toString() === prefilledState);
                    if (stateObj) {
                        setSelectedStateName(stateObj.name);
                        setLoadingCities(true);
                        fetch(route('api.locations.cities', prefilledState))
                            .then((r) => r.json())
                            .then((data2) => {
                                const cityList = data2.cities || [];
                                setCities(cityList);
                                if (prefilledCity) {
                                    const cityObj = cityList.find((c: any) => c.id.toString() === prefilledCity);
                                    if (cityObj) setSelectedCityName(cityObj.name);
                                }
                            })
                            .catch(() => {})
                            .finally(() => setLoadingCities(false));
                    }
                }
            })
            .catch(() => {})
            .finally(() => setLoadingStates(false));
    }, [countries]);

    // Auto-load billing states/cities when billing country/state pre-filled
    useEffect(() => {
        if (!billingCountry || !countries?.length) return;
        const prefilledBillingState = user?.address?.state || '';
        const prefilledBillingCity = user?.address?.city || '';
        const countryObj = countries.find((c: any) => c.id.toString() === billingCountry);
        if (countryObj) setSelectedBillingCountryName(countryObj.name);
        setLoadingBillingStates(true);
        fetch(route('api.locations.states', billingCountry))
            .then((r) => r.json())
            .then((data) => {
                const stateList = data.states || [];
                setBillingStates(stateList);
                if (prefilledBillingState) {
                    const stateObj = stateList.find((s: any) => s.id.toString() === prefilledBillingState);
                    if (stateObj) {
                        setSelectedBillingStateName(stateObj.name);
                        setLoadingBillingCities(true);
                        fetch(route('api.locations.cities', prefilledBillingState))
                            .then((r) => r.json())
                            .then((data2) => {
                                const cityList = data2.cities || [];
                                setBillingCities(cityList);
                                if (prefilledBillingCity) {
                                    const cityObj = cityList.find((c: any) => c.id.toString() === prefilledBillingCity);
                                    if (cityObj) setSelectedBillingCityName(cityObj.name);
                                }
                            })
                            .catch(() => {})
                            .finally(() => setLoadingBillingCities(false));
                    }
                }
            })
            .catch(() => {})
            .finally(() => setLoadingBillingStates(false));
    }, [countries]);

    const handleBillingCountryChange = async (countryId: string) => {
        const countryObj = countries?.find((c: any) => c.id.toString() === countryId);
        setSelectedBillingCountryName(countryObj?.name || '');
        setBillingCountry(countryId);
        setBillingState('');
        setBillingCity('');
        setSelectedBillingStateName('');
        setSelectedBillingCityName('');
        setBillingStates([]);
        setBillingCities([]);
        if (countryId) {
            setLoadingBillingStates(true);
            try {
                const response = await fetch(route('api.locations.states', countryId));
                const data = await response.json();
                setBillingStates(data.states || []);
            } catch { setBillingStates([]); }
            finally { setLoadingBillingStates(false); }
        }
    };

    const handleBillingStateChange = async (stateId: string) => {
        const stateObj = billingStates.find((s: any) => s.id.toString() === stateId);
        setSelectedBillingStateName(stateObj?.name || '');
        setBillingState(stateId);
        setBillingCity('');
        setSelectedBillingCityName('');
        setBillingCities([]);
        if (stateId) {
            setLoadingBillingCities(true);
            try {
                const response = await fetch(route('api.locations.cities', stateId));
                const data = await response.json();
                setBillingCities(data.cities || []);
            } catch { setBillingCities([]); }
            finally { setLoadingBillingCities(false); }
        }
    };

    const selectedShipping = shippingMethods.find((method) => method.id === selectedShippingId);
    const shippingCost = selectedShipping ? parseFloat(selectedShipping.cost) + parseFloat(selectedShipping.handling_fee || 0) : 0;
    const discount = couponApplied ? couponDiscount : cartSummary.discount || 0;
    const subtotal = cartSummary.subtotal || 0;
    const tax = cartSummary.tax || 0;
    const total = subtotal + shippingCost + tax - discount;

    const inputClass = (hasError?: boolean) =>
        `w-full rounded border bg-slate-50 px-4 py-3 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 ${
            hasError ? 'border-red-400' : 'border-slate-200'
        }`;

    const validateShipping = () => {
        const nextErrors: Record<string, string> = {};

        if (!shippingData.firstName) nextErrors.firstName = 'First name is required';
        if (!shippingData.lastName) nextErrors.lastName = 'Last name is required';
        if (!shippingData.email) {
            nextErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(shippingData.email)) {
            nextErrors.email = 'Email is invalid';
        }
        if (!shippingData.phone) nextErrors.phone = 'Phone number is required';
        if (!shippingData.street) nextErrors.street = 'Street address is required';
        if (!shippingData.country) nextErrors.country = 'Country is required';
        if (!shippingData.state) nextErrors.state = 'State is required';
        if (!shippingData.city) nextErrors.city = 'City is required';
        if (!shippingData.zip) nextErrors.zip = 'ZIP code is required';
        if (!selectedShippingId) nextErrors.shipping = 'Please select a shipping method';

        setShippingErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleCountryChange = async (countryId: string) => {
        const countryObj = countries?.find((c: any) => c.id.toString() === countryId);
        setSelectedCountryName(countryObj?.name || '');
        setSelectedStateName('');
        setSelectedCityName('');
        setShippingData({ ...shippingData, country: countryId, state: '', city: '' });
        setStates([]);
        setCities([]);

        if (!countryId) return;

        setLoadingStates(true);
        try {
            const response = await fetch(route('api.locations.states', countryId));
            const data = await response.json();
            setStates(data.states || []);
        } catch (error) {
            console.error('Failed to load states:', error);
            setStates([]);
        } finally {
            setLoadingStates(false);
        }
    };

    const handleStateChange = async (stateId: string) => {
        const stateObj = states.find((s: any) => s.id.toString() === stateId);
        setSelectedStateName(stateObj?.name || '');
        setSelectedCityName('');
        setShippingData({ ...shippingData, state: stateId, city: '' });
        setCities([]);

        if (!stateId) return;

        setLoadingCities(true);
        try {
            const response = await fetch(route('api.locations.cities', stateId));
            const data = await response.json();
            setCities(data.cities || []);
        } catch (error) {
            console.error('Failed to load cities:', error);
            setCities([]);
        } finally {
            setLoadingCities(false);
        }
    };

    const handleShippingSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (validateShipping()) setCurrentStep('payment');
    };

    const handleWhatsAppNumberChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setWhatsappNumber(value);

        if (paymentErrors.whatsappNumber) {
            setPaymentErrors((previous) => ({ ...previous, whatsappNumber: '' }));
        }

        if (value && paymentMethod === 'whatsapp') {
            const phoneRegex = /^[+]?[0-9]{10,15}$/;
            if (!phoneRegex.test(value.replace(/\s+/g, ''))) {
                setPaymentErrors((previous) => ({ ...previous, whatsappNumber: 'Please enter a valid WhatsApp number' }));
            }
        }
    };

    const handleCouponSubmit = async () => {
        if (couponApplied) {
            setCouponApplied(false);
            setCouponCode('');
            setCouponDiscount(0);
            setCouponMessage('');
            setCouponError('');
            return;
        }

        if (!couponCode.trim()) {
            setCouponMessage('');
            setCouponError('Please enter a coupon code.');
            return;
        }

        setCouponSubmitting(true);
        setCouponError('');
        setCouponMessage('');

        try {
            const response = await fetch(route('api.coupon.validate'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    store_id: store.id,
                    coupon_code: couponCode,
                    shipping_method_id: selectedShippingId || null,
                }),
            });
            const data = await response.json();

            if (data.valid) {
                setCouponApplied(true);
                setCouponDiscount(data.discount || 0);
                setCouponMessage(data.message || 'Coupon applied successfully.');
            } else {
                setCouponError(data.message || 'Invalid coupon code.');
            }
        } catch {
            setCouponError('Error validating coupon. Please try again.');
        } finally {
            setCouponSubmitting(false);
        }
    };

    const validatePayment = () => {
        const nextErrors: Record<string, string> = {};

        if (paymentMethod === 'whatsapp') {
            const phoneRegex = /^[+]?[0-9]{10,15}$/;
            if (!whatsappNumber) {
                nextErrors.whatsappNumber = 'WhatsApp number is required';
            } else if (!phoneRegex.test(whatsappNumber.replace(/\s+/g, ''))) {
                nextErrors.whatsappNumber = 'Please enter a valid WhatsApp number';
            }
        }

        if (paymentMethod === 'bank' && !bankTransferFile) {
            nextErrors.bankTransferFile = 'Payment receipt/proof is required for bank transfer';
        }

        setPaymentErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handlePaymentContinue = () => {
        if (validatePayment()) setCurrentStep('review');
    };

    const handlePlaceOrder = async () => {
        if (!validatePayment()) return;

        const orderData = {
            store_id: store.id,
            customer_first_name: shippingData.firstName,
            customer_last_name: shippingData.lastName,
            customer_email: shippingData.email,
            customer_phone: shippingData.phone,
            shipping_address: shippingData.street,
            shipping_city: shippingData.city,
            shipping_city_name: selectedCityName || shippingData.city,
            shipping_state: shippingData.state,
            shipping_state_name: selectedStateName || shippingData.state,
            shipping_postal_code: shippingData.zip,
            shipping_country: shippingData.country,
            shipping_country_name: selectedCountryName || shippingData.country,
            billing_address: sameAsShipping ? shippingData.street : billingStreet,
            billing_city: sameAsShipping ? shippingData.city : billingCity,
            billing_city_name: sameAsShipping ? (selectedCityName || shippingData.city) : (selectedBillingCityName || billingCity),
            billing_state: sameAsShipping ? shippingData.state : billingState,
            billing_state_name: sameAsShipping ? (selectedStateName || shippingData.state) : (selectedBillingStateName || billingState),
            billing_postal_code: sameAsShipping ? shippingData.zip : billingZip,
            billing_country: sameAsShipping ? shippingData.country : billingCountry,
            billing_country_name: sameAsShipping ? (selectedCountryName || shippingData.country) : (selectedBillingCountryName || billingCountry),
            payment_method: paymentMethod,
            shipping_method_id: selectedShippingId,
            notes: orderNotes,
            coupon_code: couponApplied ? couponCode : null,
            whatsapp_number: paymentMethod === 'whatsapp' ? whatsappNumber : undefined,
        };

        if (paymentMethod === 'cashfree') {
            await handleCashfreeOrderPlacement(orderData, store, (error: string) => setPaymentErrors({ general: error }));
            return;
        }

        if (paymentMethod === 'razorpay') {
            await handleRazorpayOrderPlacement(
                orderData,
                store,
                (orderNumber: string) => {
                    window.location.href = generateStoreUrl('store.order-confirmation', store, { orderNumber });
                },
                (error: string) => setPaymentErrors({ general: error }),
            );
            return;
        }

        if (paymentMethod === 'flutterwave') {
            await handleFlutterwaveOrderPlacement(
                orderData,
                store,
                (orderNumber: string) => {
                    window.location.href = generateStoreUrl('store.order-confirmation', store, { orderNumber });
                },
                (error: string) => setPaymentErrors({ general: error }),
            );
            return;
        }

        const form = document.createElement('form');
        form.method = 'POST';
        form.action = generateStoreUrl('store.order.place', store);

        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        if (csrfToken) {
            const csrfInput = document.createElement('input');
            csrfInput.type = 'hidden';
            csrfInput.name = '_token';
            csrfInput.value = csrfToken;
            form.appendChild(csrfInput);
        }

        Object.entries(orderData).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = key;
                input.value = value.toString();
                form.appendChild(input);
            }
        });

        if (paymentMethod === 'bank' && bankTransferFile) {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.name = 'bank_transfer_receipt';
            fileInput.style.display = 'none';

            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(bankTransferFile);
            fileInput.files = dataTransfer.files;

            form.enctype = 'multipart/form-data';
            form.appendChild(fileInput);
        }

        document.body.appendChild(form);
        form.submit();
    };

    const paymentEntries = Object.entries(enabledPaymentMethods).filter(
        ([method, config]) => Boolean(config) && !['whatsapp', 'telegram', 'cod'].includes(method),
    );

    return (
        <>
            <Head title={`Checkout - ${store.name || 'Store'}`} />

            <StoreLayout
                storeName={store.name}
                logo={store.logo}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={!!isLoggedIn}
                customPages={customPages}
                storeId={store.id}
                storeContent={storeContent}
                theme="electronics"
            >
                <main 
                    className="min-h-screen bg-white"
                    style={{ 
                        '--primary': primaryColor,
                        '--primary-light': `${primaryColor}1a`
                    } as React.CSSProperties}
                >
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
                                <span className="font-semibold text-slate-900">Checkout</span>
                            </div>
                        </div>
                    </div>

                    <section className="border-b border-slate-100 bg-slate-50 py-10 md:py-12">
                        <div className="container mx-auto px-4">
                            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                                <div className="max-w-2xl">
                                    <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Secure Checkout</h1>
                                </div>
                                <div className="border-l border-slate-200 pl-4">
                                    <span className="block text-xs font-medium text-slate-500">Order Items</span>
                                    <span className="mt-1 block text-xl font-bold text-slate-900">{cartItems.length}</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="border-b border-slate-200 bg-white py-6">
                        <div className="container mx-auto px-4">
                            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-center">
                                {steps.map((step, index) => {
                                    const stepIndex = steps.findIndex((item) => item.id === currentStep);
                                    const isActive = currentStep === step.id;
                                    const isCompleted = stepIndex > index;
                                    const Icon = step.icon;

                                    return (
                                        <div key={step.id} className="flex items-center gap-4">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (index < stepIndex) setCurrentStep(step.id);
                                                }}
                                                className={`flex items-center gap-3 rounded border px-4 py-3 text-left transition-colors md:min-w-40 ${
                                                    isActive || isCompleted
                                                        ? 'border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]'
                                                        : 'border-slate-200 bg-white text-slate-500'
                                                }`}
                                            >
                                                <span
                                                    className={`flex h-9 w-9 items-center justify-center rounded ${
                                                        isActive || isCompleted ? 'bg-[var(--primary)] text-white' : 'bg-slate-50 text-slate-400'
                                                    }`}
                                                >
                                                    <Icon className="h-4 w-4" />
                                                </span>
                                                <span>
                                                    <span className="block text-xs font-semibold">Step {index + 1}</span>
                                                    <span className="block text-sm font-bold">{step.name}</span>
                                                </span>
                                            </button>
                                            {index < steps.length - 1 && <span className="hidden h-px w-10 bg-slate-200 md:block" />}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto px-4">
                            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
                                <div>
                                    {currentStep === 'shipping' && (
                                        <form
                                            onSubmit={handleShippingSubmit}
                                            className="rounded-lg border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70 lg:p-8"
                                        >
                                            <div className="mb-8 flex items-start gap-4 border-b border-slate-100 pb-6">
                                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                                    <MapPin className="h-5 w-5" />
                                                </span>
                                                <div>
                                                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Shipping Information</h2>
                                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                                        Enter the address where your electronics order should be delivered.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">First Name *</label>
                                                    <input
                                                        type="text"
                                                        value={shippingData.firstName}
                                                        onChange={(event) => setShippingData({ ...shippingData, firstName: event.target.value })}
                                                        className={inputClass(!!shippingErrors.firstName)}
                                                    />
                                                    {shippingErrors.firstName && <p className="mt-2 text-sm text-red-600">{shippingErrors.firstName}</p>}
                                                </div>
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Last Name *</label>
                                                    <input
                                                        type="text"
                                                        value={shippingData.lastName}
                                                        onChange={(event) => setShippingData({ ...shippingData, lastName: event.target.value })}
                                                        className={inputClass(!!shippingErrors.lastName)}
                                                    />
                                                    {shippingErrors.lastName && <p className="mt-2 text-sm text-red-600">{shippingErrors.lastName}</p>}
                                                </div>
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Email *</label>
                                                    <input
                                                        type="email"
                                                        value={shippingData.email}
                                                        onChange={(event) => setShippingData({ ...shippingData, email: event.target.value })}
                                                        className={inputClass(!!shippingErrors.email)}
                                                    />
                                                    {shippingErrors.email && <p className="mt-2 text-sm text-red-600">{shippingErrors.email}</p>}
                                                </div>
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Phone *</label>
                                                    <input
                                                        type="tel"
                                                        value={shippingData.phone}
                                                        onChange={(event) => setShippingData({ ...shippingData, phone: event.target.value })}
                                                        className={inputClass(!!shippingErrors.phone)}
                                                    />
                                                    {shippingErrors.phone && <p className="mt-2 text-sm text-red-600">{shippingErrors.phone}</p>}
                                                </div>
                                                <div className="md:col-span-2">
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Street Address *</label>
                                                    <input
                                                        type="text"
                                                        value={shippingData.street}
                                                        onChange={(event) => setShippingData({ ...shippingData, street: event.target.value })}
                                                        className={inputClass(!!shippingErrors.street)}
                                                    />
                                                    {shippingErrors.street && <p className="mt-2 text-sm text-red-600">{shippingErrors.street}</p>}
                                                </div>
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">Country *</label>
                                                    <select
                                                        value={shippingData.country}
                                                        onChange={(event) => handleCountryChange(event.target.value)}
                                                        className={inputClass(!!shippingErrors.country)}
                                                    >
                                                        <option value="">Select Country</option>
                                                        {countries.map((country: any) => (
                                                            <option key={country.id} value={country.id.toString()}>
                                                                {country.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    {shippingErrors.country && <p className="mt-2 text-sm text-red-600">{shippingErrors.country}</p>}
                                                </div>
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">State *</label>
                                                    <select
                                                        value={shippingData.state}
                                                        onChange={(event) => handleStateChange(event.target.value)}
                                                        disabled={!shippingData.country || loadingStates}
                                                        className={inputClass(!!shippingErrors.state)}
                                                    >
                                                        <option value="">{loadingStates ? 'Loading...' : 'Select State'}</option>
                                                        {states.map((state: any) => (
                                                            <option key={state.id} value={state.id.toString()}>
                                                                {state.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    {shippingErrors.state && <p className="mt-2 text-sm text-red-600">{shippingErrors.state}</p>}
                                                </div>
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">City *</label>
                                                    <select
                                                        value={shippingData.city}
                                                        onChange={(event) => {
                                                            const cityObj = cities.find((c: any) => c.id.toString() === event.target.value);
                                                            setSelectedCityName(cityObj?.name || '');
                                                            setShippingData({ ...shippingData, city: event.target.value });
                                                        }}
                                                        disabled={!shippingData.state || loadingCities}
                                                        className={inputClass(!!shippingErrors.city)}
                                                    >
                                                        <option value="">{loadingCities ? 'Loading...' : 'Select City'}</option>
                                                        {cities.map((city: any) => (
                                                            <option key={city.id} value={city.id.toString()}>
                                                                {city.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    {shippingErrors.city && <p className="mt-2 text-sm text-red-600">{shippingErrors.city}</p>}
                                                </div>
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">ZIP / Postal Code *</label>
                                                    <input
                                                        type="text"
                                                        value={shippingData.zip}
                                                        onChange={(event) => setShippingData({ ...shippingData, zip: event.target.value })}
                                                        className={inputClass(!!shippingErrors.zip)}
                                                    />
                                                    {shippingErrors.zip && <p className="mt-2 text-sm text-red-600">{shippingErrors.zip}</p>}
                                                </div>
                                            </div>

                                            <div className="mt-8">
                                                <h3 className="mb-4 text-lg font-bold text-slate-900">Shipping Method</h3>
                                                {shippingErrors.shipping && <p className="mb-4 text-sm text-red-600">{shippingErrors.shipping}</p>}
                                                <div className="grid gap-3 md:grid-cols-2">
                                                    {shippingMethods.map((method) => {
                                                        const active = selectedShippingId === method.id;
                                                        const cost = parseFloat(method.cost) + parseFloat(method.handling_fee || 0);

                                                        return (
                                                            <label
                                                                key={method.id}
                                                                className={`cursor-pointer rounded border p-4 transition-all ${
                                                                    active
                                                                        ? 'border-[var(--primary)] bg-[var(--primary-light)] shadow-lg'
                                                                        : 'border-slate-200 bg-white hover:border-[var(--primary)] hover:bg-slate-50'
                                                                }`}
                                                            >
                                                                <input
                                                                    type="radio"
                                                                    name="shipping"
                                                                    checked={active}
                                                                    onChange={() => setSelectedShippingId(method.id)}
                                                                    className="sr-only"
                                                                />
                                                                <span className="flex items-start justify-between gap-4">
                                                                    <span>
                                                                        <span className="block text-sm font-bold text-slate-900">{method.name}</span>
                                                                        {method.description && (
                                                                            <span className="mt-1 block text-sm leading-5 text-slate-500">{method.description}</span>
                                                                        )}
                                                                    </span>
                                                                    <span className="text-sm font-extrabold text-[var(--primary)]">
                                                                        {cost === 0
                                                                            ? 'Free'
                                                                            : formatCurrency(cost, storeSettings as any, currencies as any)}
                                                                    </span>
                                                                </span>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            <div className="mt-8">
                                                <label className="mb-2 block text-sm font-semibold text-slate-700">Order Notes (Optional)</label>
                                                <textarea
                                                    value={orderNotes}
                                                    onChange={(event) => setOrderNotes(event.target.value)}
                                                    rows={3}
                                                    className={inputClass(false)}
                                                    placeholder="Special instructions for delivery"
                                                />
                                            </div>

                                            <div className="mt-8 flex justify-end">
                                                <button
                                                    type="submit"
                                                    className="rounded bg-[var(--primary)] px-8 py-4 text-base font-semibold text-white shadow-lg transition-all hover:opacity-90 hover:shadow-xl"
                                                >
                                                    Continue to Payment
                                                </button>
                                            </div>
                                        </form>
                                    )}

                                    {currentStep === 'payment' && (
                                        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70 lg:p-8">
                                            <div className="mb-8 flex items-start gap-4 border-b border-slate-100 pb-6">
                                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                                    <CreditCard className="h-5 w-5" />
                                                </span>
                                                <div>
                                                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Payment Information</h2>
                                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                                        Choose the payment option configured for this electronics store.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="grid gap-4 md:grid-cols-2">
                                                {enabledPaymentMethods.cod && (
                                                    <PaymentOption
                                                        active={paymentMethod === 'cod'}
                                                        title="Cash on Delivery"
                                                        description="Pay when your order is delivered."
                                                        onSelect={() => setPaymentMethod('cod')}
                                                    />
                                                )}
                                                {enabledPaymentMethods.whatsapp && (
                                                    <PaymentOption
                                                        active={paymentMethod === 'whatsapp'}
                                                        title="WhatsApp"
                                                        description="Confirm payment details through WhatsApp."
                                                        onSelect={() => setPaymentMethod('whatsapp')}
                                                    />
                                                )}
                                                {enabledPaymentMethods.telegram && (
                                                    <PaymentOption
                                                        active={paymentMethod === 'telegram'}
                                                        title="Telegram"
                                                        description="Complete payment communication through Telegram."
                                                        onSelect={() => setPaymentMethod('telegram')}
                                                    />
                                                )}
                                                {paymentEntries.map(([method, config]: [string, any]) => (
                                                    <div key={method} className={method === 'bank' && paymentMethod === 'bank' ? 'md:col-span-2' : ''}>
                                                        <PaymentOption
                                                            active={paymentMethod === method}
                                                            title={methodNames[method] || method.charAt(0).toUpperCase() + method.slice(1)}
                                                            description={
                                                                method === 'bank'
                                                                    ? 'Transfer payment to the store bank account.'
                                                                    : `Pay securely with ${methodNames[method] || method}.`
                                                            }
                                                            onSelect={() => setPaymentMethod(method)}
                                                        />
                                                        {method === 'bank' && paymentMethod === 'bank' && (
                                                            <div className="mt-3 rounded border border-slate-200 bg-slate-50 p-4">
                                                                <h3 className="text-sm font-bold text-slate-900">Bank Transfer Details</h3>
                                                                {config?.details && (
                                                                    <div className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                                                                        {config.details}
                                                                    </div>
                                                                )}
                                                                <div className="mt-4 border-t border-slate-200 pt-4">
                                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                                        Upload Payment Receipt/Proof *
                                                                    </label>
                                                                    <input
                                                                        type="file"
                                                                        accept="image/*,application/pdf"
                                                                        onChange={(event) => {
                                                                            const file = event.target.files?.[0];
                                                                            if (file) {
                                                                                setBankTransferFile(file);
                                                                                setPaymentErrors((previous) => ({ ...previous, bankTransferFile: '' }));
                                                                            }
                                                                        }}
                                                                        className={inputClass(!!paymentErrors.bankTransferFile)}
                                                                    />
                                                                    {paymentErrors.bankTransferFile && (
                                                                        <p className="mt-2 text-sm text-red-600">{paymentErrors.bankTransferFile}</p>
                                                                    )}
                                                                    {bankTransferFile && (
                                                                        <p className="mt-2 text-sm font-medium text-[var(--primary)]">
                                                                            Selected file: {bankTransferFile.name}
                                                                        </p>
                                                                    )}
                                                                    <p className="mt-2 text-xs leading-5 text-slate-500">
                                                                        Upload a receipt screenshot or PDF after completing your bank transfer.
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>

                                            {paymentMethod === 'whatsapp' && (
                                                <div className="mt-6 rounded border border-slate-200 bg-slate-50 p-4">
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">WhatsApp Number *</label>
                                                    <input
                                                        type="tel"
                                                        value={whatsappNumber}
                                                        onChange={handleWhatsAppNumberChange}
                                                        placeholder="+1234567890"
                                                        className={inputClass(!!paymentErrors.whatsappNumber)}
                                                    />
                                                    {paymentErrors.whatsappNumber && (
                                                        <p className="mt-2 text-sm text-red-600">{paymentErrors.whatsappNumber}</p>
                                                    )}
                                                    <p className="mt-2 text-xs leading-5 text-slate-500">
                                                        Include country code so the store can confirm your payment quickly.
                                                    </p>
                                                </div>
                                            )}

                                            {/* Billing Address */}
                                            <div className="mt-8 border-t border-slate-100 pt-6">
                                                <h3 className="mb-4 text-base font-semibold text-slate-800">Billing Address</h3>
                                                <div className="flex items-center gap-2 mb-4">
                                                    <input
                                                        id="same-as-shipping"
                                                        type="checkbox"
                                                        checked={sameAsShipping}
                                                        onChange={(e) => setSameAsShipping(e.target.checked)}
                                                        className="h-4 w-4 rounded border-slate-300 focus:outline-none"
                                                        style={{ accentColor: 'var(--primary)' } as React.CSSProperties}
                                                    />
                                                    <label htmlFor="same-as-shipping" className="text-sm text-slate-700">Same as shipping address</label>
                                                </div>
                                                {!sameAsShipping && (
                                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                        <div>
                                                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">First Name *</label>
                                                            <input type="text" value={billingFirstName} onChange={(e) => setBillingFirstName(e.target.value)} className={inputClass(false)} />
                                                        </div>
                                                        <div>
                                                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Last Name *</label>
                                                            <input type="text" value={billingLastName} onChange={(e) => setBillingLastName(e.target.value)} className={inputClass(false)} />
                                                        </div>
                                                        <div>
                                                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Email *</label>
                                                            <input type="email" value={billingEmail} onChange={(e) => setBillingEmail(e.target.value)} className={inputClass(false)} />
                                                        </div>
                                                        <div>
                                                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Phone *</label>
                                                            <input type="tel" value={billingPhone} onChange={(e) => setBillingPhone(e.target.value)} className={inputClass(false)} />
                                                        </div>
                                                        <div className="md:col-span-2">
                                                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Street Address *</label>
                                                            <input type="text" value={billingStreet} onChange={(e) => setBillingStreet(e.target.value)} className={inputClass(false)} />
                                                        </div>
                                                        <div>
                                                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Country *</label>
                                                            <select value={billingCountry} onChange={(e) => handleBillingCountryChange(e.target.value)} className={inputClass(false)}>
                                                                <option value="">Select Country</option>
                                                                {countries?.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                                            </select>
                                                        </div>
                                                        <div>
                                                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">State *</label>
                                                            <select value={billingState} onChange={(e) => handleBillingStateChange(e.target.value)} disabled={!billingCountry || loadingBillingStates} className={inputClass(false)}>
                                                                <option value="">{loadingBillingStates ? 'Loading...' : 'Select State'}</option>
                                                                {billingStates.map((s: any) => <option key={s.id} value={s.id.toString()}>{s.name}</option>)}
                                                            </select>
                                                        </div>
                                                        <div>
                                                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">City *</label>
                                                            <select value={billingCity} onChange={(e) => { const c = billingCities.find((x: any) => x.id.toString() === e.target.value); setSelectedBillingCityName(c?.name || ''); setBillingCity(e.target.value); }} disabled={!billingState || loadingBillingCities} className={inputClass(false)}>
                                                                <option value="">{loadingBillingCities ? 'Loading...' : 'Select City'}</option>
                                                                {billingCities.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                                            </select>
                                                        </div>
                                                        <div>
                                                            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">ZIP Code *</label>
                                                            <input type="text" value={billingZip} onChange={(e) => setBillingZip(e.target.value)} className={inputClass(false)} />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                                                <button
                                                    type="button"
                                                    onClick={() => setCurrentStep('shipping')}
                                                    className="rounded border border-slate-200 bg-white px-7 py-4 text-base font-semibold text-slate-700 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]"
                                                >
                                                    Back to Shipping
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handlePaymentContinue}
                                                    className="rounded bg-[var(--primary)] px-8 py-4 text-base font-semibold text-white shadow-lg transition-all hover:opacity-90 hover:shadow-xl"
                                                >
                                                    Review Order
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {currentStep === 'review' && (
                                        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70 lg:p-8">
                                            <div className="mb-8 flex items-start gap-4 border-b border-slate-100 pb-6">
                                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                                    <PackageCheck className="h-5 w-5" />
                                                </span>
                                                <div>
                                                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Review Your Order</h2>
                                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                                        Confirm product details, shipping, and payment before placing the order.
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                {cartItems.map((item) => {
                                                    const product = item.product || item;
                                                    const productId = item.product_id || product.id || item.id;
                                                    const variants = parseVariants(item);
                                                    const itemPrice = parseFloat(String(item.sale_price || product.sale_price || item.price || product.price || 0));
                                                    const originalPrice = parseFloat(String(item.price || product.price || itemPrice));

                                                    return (
                                                        <article
                                                            key={item.id}
                                                            className="overflow-hidden rounded-lg border border-slate-200 bg-white transition-colors hover:border-[var(--primary)]"
                                                        >
                                                            <div className="grid sm:grid-cols-[140px_1fr]">
                                                                <Link
                                                                    href={generateStoreUrl('store.product', store, { id: productId })}
                                                                    className="flex min-h-36 items-center justify-center bg-slate-50 p-3"
                                                                >
                                                                    <img
                                                                        src={getImageUrl(item.cover_image || product.cover_image)}
                                                                        alt={item.name || product.name}
                                                                        className="h-full max-h-32 w-full object-contain"
                                                                        onError={(event) => {
                                                                            (event.target as HTMLImageElement).src =
                                                                                `https://placehold.co/280x280/f8fafc/2563eb?text=${encodeURIComponent(item.name || product.name)}`;
                                                                        }}
                                                                    />
                                                                </Link>
                                                                <div className="flex min-h-36 flex-col justify-between gap-5 p-5">
                                                                    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
                                                                        <div>
                                                                            <h3 className="text-lg font-bold text-slate-900">{item.name || product.name}</h3>
                                                                        </div>
                                                                        {Object.keys(variants).length > 0 && (
                                                                            <div className="flex flex-wrap gap-2 md:max-w-64 md:justify-end">
                                                                                {Object.entries(variants).map(([key, value]) => (
                                                                                    <span
                                                                                        key={key}
                                                                                        className="inline-flex rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600"
                                                                                    >
                                                                                        <span className="text-[var(--primary)]">{key}:</span>
                                                                                        <span className="ml-1">{String(value)}</span>
                                                                                    </span>
                                                                                ))}
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    <div className="flex flex-col gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-end sm:justify-between">
                                                                        <div className="flex flex-wrap items-center gap-3 text-sm">
                                                                            <span className="text-slate-500">
                                                                                Price:{' '}
                                                                                <span className="font-bold text-slate-900">
                                                                                    {formatCurrency(itemPrice, storeSettings as any, currencies as any)}
                                                                                </span>
                                                                            </span>
                                                                            {originalPrice > itemPrice && (
                                                                                <span className="text-slate-400 line-through">
                                                                                    {formatCurrency(originalPrice, storeSettings as any, currencies as any)}
                                                                                </span>
                                                                            )}
                                                                            <span className="text-slate-500">
                                                                                Qty: <span className="font-bold text-slate-900">{item.quantity}</span>
                                                                            </span>
                                                                        </div>
                                                                        <div className="text-right">
                                                                            <span className="block text-xs font-semibold text-slate-400">TOTAL</span>
                                                                            <span className="text-lg font-extrabold text-[var(--primary)]">
                                                                                {formatCurrency(itemPrice * item.quantity, storeSettings as any, currencies as any)}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </article>
                                                    );
                                                })}
                                            </div>

                                            <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 md:grid-cols-2">
                                                <div className="rounded border border-slate-200 bg-slate-50 p-4">
                                                    <h3 className="mb-2 text-sm font-bold text-slate-900">Shipping To</h3>
                                                    <p className="text-sm leading-6 text-slate-500">
                                                        {shippingData.firstName} {shippingData.lastName}
                                                        <br />
                                                        {shippingData.street}
                                                        <br />
                                                        {selectedCityName || shippingData.city}, {selectedStateName || shippingData.state} {shippingData.zip}
                                                    </p>
                                                </div>
                                                <div className="rounded border border-slate-200 bg-slate-50 p-4">
                                                    <h3 className="mb-2 text-sm font-bold text-slate-900">Payment</h3>
                                                    <p className="text-sm leading-6 text-slate-500">
                                                        {methodNames[paymentMethod] || paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1)}
                                                        {paymentMethod === 'whatsapp' && whatsappNumber ? ` • ${whatsappNumber}` : ''}
                                                        {paymentMethod === 'bank' && bankTransferFile ? ` • ${bankTransferFile.name}` : ''}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                                                <button
                                                    type="button"
                                                    onClick={() => setCurrentStep('payment')}
                                                    className="rounded border border-slate-200 bg-white px-7 py-4 text-base font-semibold text-slate-700 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary-light)] hover:text-[var(--primary)]"
                                                >
                                                    Back to Payment
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handlePlaceOrder}
                                                    className="inline-flex items-center justify-center rounded bg-[var(--primary)] px-8 py-4 text-base font-semibold text-white shadow-lg transition-all hover:opacity-90 hover:shadow-xl"
                                                >
                                                    <Lock className="mr-2 h-4 w-4" />
                                                    Place Order
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <aside className="lg:sticky lg:top-28 lg:self-start">
                                    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70">
                                        <h2 className="mb-6 text-2xl font-bold tracking-tight text-slate-900">Order Summary</h2>

                                        <div className="mb-6 border-b border-slate-100 pb-6">
                                            <div className="mb-4 flex items-center justify-between gap-3">
                                                <h3 className="text-sm font-bold text-slate-900">Order Items</h3>
                                                <span className="text-xs font-semibold text-slate-500">
                                                    {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
                                                </span>
                                            </div>
                                            <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
                                                {cartItems.map((item) => {
                                                    const product = item.product || item;
                                                    const productId = item.product_id || product.id || item.id;
                                                    const variants = parseVariants(item);
                                                    const itemPrice = parseFloat(String(item.sale_price || product.sale_price || item.price || product.price || 0));
                                                    const originalPrice = parseFloat(String(item.price || product.price || itemPrice));

                                                    return (
                                                        <div key={item.id} className="rounded border border-slate-200 bg-slate-50 p-3">
                                                            <div className="flex gap-3">
                                                                <Link
                                                                    href={generateStoreUrl('store.product', store, { id: productId })}
                                                                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded bg-white p-1.5"
                                                                >
                                                                    <img
                                                                        src={getImageUrl(item.cover_image || product.cover_image)}
                                                                        alt={item.name || product.name}
                                                                        className="h-full w-full object-contain"
                                                                        onError={(event) => {
                                                                            (event.target as HTMLImageElement).src =
                                                                                `https://placehold.co/160x160/f8fafc/2563eb?text=${encodeURIComponent(item.name || product.name)}`;
                                                                        }}
                                                                    />
                                                                </Link>
                                                                <div className="min-w-0 flex-1">
                                                                    <Link
                                                                        href={generateStoreUrl('store.product', store, { id: productId })}
                                                                        className="line-clamp-2 text-sm font-bold text-slate-900 transition-colors hover:text-[var(--primary)]"
                                                                    >
                                                                        {item.name || product.name}
                                                                    </Link>
                                                                    {Object.keys(variants).length > 0 && (
                                                                        <div className="mt-2 flex flex-wrap gap-1.5">
                                                                            {Object.entries(variants).map(([key, value]) => (
                                                                                <span
                                                                                    key={key}
                                                                                    className="inline-flex rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600"
                                                                                >
                                                                                    <span className="text-[var(--primary)]">{key}:</span>
                                                                                    <span className="ml-1">{String(value)}</span>
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                    <div className="mt-3 flex flex-wrap items-end justify-between gap-2 text-xs">
                                                                        <div className="text-slate-500">
                                                                            Qty: <span className="font-bold text-slate-900">{item.quantity}</span>
                                                                            <span className="mx-1.5 text-slate-300">•</span>
                                                                            <span className="font-bold text-slate-900">
                                                                                {formatCurrency(itemPrice, storeSettings as any, currencies as any)}
                                                                            </span>
                                                                            {originalPrice > itemPrice && (
                                                                                <span className="ml-1.5 text-slate-400 line-through">
                                                                                    {formatCurrency(originalPrice, storeSettings as any, currencies as any)}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                        <span className="font-extrabold text-[var(--primary)]">
                                                                            {formatCurrency(itemPrice * item.quantity, storeSettings as any, currencies as any)}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="mb-6 rounded bg-slate-50 p-4">
                                            <label htmlFor="checkout-coupon" className="mb-2 block text-sm font-semibold text-slate-700">
                                                Coupon Code
                                            </label>
                                            <div className="flex">
                                                <input
                                                    id="checkout-coupon"
                                                    type="text"
                                                    value={couponCode}
                                                    onChange={(event) => {
                                                        setCouponCode(event.target.value);
                                                        setCouponError('');
                                                        setCouponMessage('');
                                                    }}
                                                    onKeyDown={(event) => {
                                                        if (event.key === 'Enter') handleCouponSubmit();
                                                    }}
                                                    placeholder="Enter coupon code"
                                                    disabled={couponApplied || couponSubmitting}
                                                    className="min-w-0 flex-1 rounded-l border border-r-0 border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[var(--primary)] focus:ring-2 focus:outline-none disabled:bg-slate-100"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleCouponSubmit}
                                                    disabled={couponSubmitting}
                                                    className={`rounded-r px-4 py-3 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                                                        couponApplied ? 'bg-slate-900 hover:bg-slate-800' : 'bg-[var(--primary)] hover:opacity-90'
                                                    }`}
                                                >
                                                    {couponSubmitting ? 'Checking' : couponApplied ? 'Remove' : 'Apply'}
                                                </button>
                                            </div>
                                            {couponMessage && <p className="mt-2 text-sm font-medium text-[var(--primary)]">{couponMessage}</p>}
                                            {couponError && <p className="mt-2 text-sm font-medium text-red-600">{couponError}</p>}
                                        </div>

                                        <div className="space-y-4 text-sm">
                                            <div className="flex justify-between text-slate-500">
                                                <span>Subtotal</span>
                                                <span className="font-semibold text-slate-900">
                                                    {formatCurrency(subtotal, storeSettings as any, currencies as any)}
                                                </span>
                                            </div>
                                            {discount > 0 && (
                                                <div className="flex justify-between text-[var(--primary)]">
                                                    <span>Discount</span>
                                                    <span>-{formatCurrency(discount, storeSettings as any, currencies as any)}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between text-slate-500">
                                                <span>Shipping</span>
                                                <span className="font-semibold text-slate-900">
                                                    {shippingCost === 0 ? 'Free' : formatCurrency(shippingCost, storeSettings as any, currencies as any)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between text-slate-500">
                                                <span>Tax</span>
                                                <span className="font-semibold text-slate-900">
                                                    {formatCurrency(tax, storeSettings as any, currencies as any)}
                                                </span>
                                            </div>
                                            <div className="border-t border-slate-100 pt-5">
                                                <div className="flex justify-between text-lg">
                                                    <span className="font-bold text-slate-900">Total</span>
                                                    <span className="font-extrabold text-[var(--primary)]">
                                                        {formatCurrency(total, storeSettings as any, currencies as any)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {paymentErrors.general && (
                                            <div className="mt-6 rounded border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                                                {paymentErrors.general}
                                            </div>
                                        )}
                                    </div>
                                </aside>
                            </div>
                        </div>
                    </section>
                </main>
            </StoreLayout>
        </>
    );
}

function PaymentOption({
    active,
    title,
    description,
    onSelect,
}: {
    active: boolean;
    title: string;
    description: string;
    onSelect: () => void;
}) {
    return (
        <label
            className={`relative block min-h-[106px] cursor-pointer rounded border p-4 pr-12 transition-all ${
                active
                    ? 'border-[var(--primary)] bg-[var(--primary-light)] shadow-lg'
                    : 'border-slate-200 bg-white hover:border-[var(--primary)] hover:bg-slate-50 hover:shadow-md hover:shadow-slate-100'
            }`}
        >
            <input type="radio" name="payment" checked={active} onChange={onSelect} className="sr-only" />
            <span
                className={`absolute top-4 right-4 flex h-7 w-7 items-center justify-center rounded border transition-colors ${
                    active ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : 'border-slate-200 bg-white text-transparent'
                }`}
            >
                {active && (
                    <Check className="h-3 w-3" />
                )}
            </span>
            <span className="block">
                <span className="block text-base font-bold text-slate-900">{title}</span>
                <span className="mt-2 block text-sm leading-6 text-slate-500">{description}</span>
            </span>
        </label>
    );
}

export default function ElectronicsCheckout(props: ElectronicsCheckoutProps) {
    return (
        <CartProvider storeId={props.store.id} isLoggedIn={!!props.isLoggedIn}>
            <ElectronicsCheckoutContent {...props} />
        </CartProvider>
    );
}
