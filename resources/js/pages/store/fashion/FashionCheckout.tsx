import StoreLayout from '@/layouts/StoreLayout';
import { handleOrderPlacement as handleCashfreeOrderPlacement } from '@/utils/cashfree-payment';
import { formatCurrency } from '@/utils/currency-formatter';
import { handleOrderPlacement as handleFlutterwaveOrderPlacement } from '@/utils/flutterwave-payment';
import { getImageUrl } from '@/utils/image-helper';
import { handleOrderPlacement as handleRazorpayOrderPlacement } from '@/utils/razorpay-payment';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Head, Link, usePage } from '@inertiajs/react';
import { Check, ChevronRight, Lock, User } from 'lucide-react';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';

interface CartItem {
    id: number;
    name: string;
    price: number;
    sale_price?: number;
    cover_image: string;
    quantity: number;
    stock: number;
    is_active: boolean;
    category: {
        id: number;
        name: string;
    };
    variants?: any;
}

interface CartSummary {
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
}

interface User {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    address: {
        address: string;
        city: string;
        state: string;
        postal_code: string;
        country: string;
    };
}

interface ShippingMethod {
    id: number;
    name: string;
    description: string;
    cost: number;
    delivery_time: string;
    type: string;
    zone_type: string;
    countries: string;
    min_order_amount: number;
    handling_fee: number;
}

interface FashionCheckoutProps {
    cartItems: CartItem[];
    cartSummary: CartSummary;
    shippingMethods: ShippingMethod[];
    enabledPaymentMethods?: any;
    user?: User;
    store: any;
    storeContent?: any;
    cartCount?: number;
    wishlistCount?: number;
    isLoggedIn?: boolean;
    userName?: string;
    countries?: any[];
    customPages?: Array<{
        id: number;
        name: string;
        href: string;
    }>;
}

export default function FashionCheckout({
    cartItems = [],
    cartSummary,
    shippingMethods = [],
    enabledPaymentMethods = {},
    user,
    store = {},
    storeContent,
    cartCount = 0,
    wishlistCount = 0,
    isLoggedIn = true,
    userName = '',
    countries = [],
    customPages = [],
}: FashionCheckoutProps) {
    const { props } = usePage();
    const storeSettings = props.storeSettings || {};
    const currencies = props.currencies || [];

    // Use user data if available, otherwise use defaults
    const userData = user || {
        id: 0,
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        address: {
            address: '',
            city: '',
            state: '',
            postal_code: '',
            country: '',
        },
    };

    // Checkout steps
    const steps = [
        { id: 'shipping', name: 'Shipping' },
        { id: 'review', name: 'Review' },
        { id: 'payment', name: 'Payment' },
    ];

    const [currentStep, setCurrentStep] = useState('shipping');

    // Shipping form state
    const [shippingFirstName, setShippingFirstName] = useState(userData.first_name || '');
    const [shippingLastName, setShippingLastName] = useState(userData.last_name || '');
    const [shippingEmail, setShippingEmail] = useState(userData.email || '');
    const [shippingPhone, setShippingPhone] = useState(userData.phone || '');
    const [shippingStreet, setShippingStreet] = useState(userData.address.address || '');
    const [shippingCity, setShippingCity] = useState(userData.address.city || '');
    const [shippingState, setShippingState] = useState(userData.address.state || '');
    const [shippingZip, setShippingZip] = useState(userData.address.postal_code || '');
    const [shippingCountry, setShippingCountry] = useState(userData.address.country || '');
    const [states, setStates] = useState<any[]>([]);
    const [cities, setCities] = useState<any[]>([]);
    const [loadingStates, setLoadingStates] = useState(false);
    const [loadingCities, setLoadingCities] = useState(false);
    const [selectedCountryName, setSelectedCountryName] = useState('');
    const [selectedStateName, setSelectedStateName] = useState('');
    const [selectedCityName, setSelectedCityName] = useState('');
    const [selectedShippingId, setSelectedShippingId] = useState<number | null>(null);
    const [shippingErrors, setShippingErrors] = useState<Record<string, string>>({});

    // Auto-load states/cities when country/state pre-filled from logged-in user
    useEffect(() => {
        if (!shippingCountry) return;
        const prefilledState = userData.address.state || '';
        const prefilledCity = userData.address.city || '';
        const countryObj = countries?.find((c: any) => c.id.toString() === shippingCountry);
        setSelectedCountryName(countryObj?.name || '');
        setLoadingStates(true);
        fetch(route('api.locations.states', shippingCountry))
            .then(r => r.json())
            .then(data => {
                const stateList = data.states || [];
                setStates(stateList);
                if (prefilledState) {
                    const stateObj = stateList.find((s: any) => s.id.toString() === prefilledState);
                    setSelectedStateName(stateObj?.name || '');
                    if (prefilledCity) {
                        setLoadingCities(true);
                        fetch(route('api.locations.cities', prefilledState))
                            .then(r => r.json())
                            .then(cityData => {
                                const cityList = cityData.cities || [];
                                setCities(cityList);
                                const cityObj = cityList.find((c: any) => c.id.toString() === prefilledCity);
                                setSelectedCityName(cityObj?.name || '');
                            })
                            .catch(() => setCities([]))
                            .finally(() => setLoadingCities(false));
                    }
                }
            })
            .catch(() => setStates([]))
            .finally(() => setLoadingStates(false));
    }, [countries]);

    // Billing form state
    const [sameAsShipping, setSameAsShipping] = useState(true);
    const [billingFirstName, setBillingFirstName] = useState(userData.first_name || '');
    const [billingLastName, setBillingLastName] = useState(userData.last_name || '');
    const [billingEmail, setBillingEmail] = useState(userData.email || '');
    const [billingPhone, setBillingPhone] = useState(userData.phone || '');
    const [billingStreet, setBillingStreet] = useState(userData.address.address || '');
    const [billingCity, setBillingCity] = useState(userData.address.city || '');
    const [billingState, setBillingState] = useState(userData.address.state || '');
    const [billingZip, setBillingZip] = useState(userData.address.postal_code || '');
    const [billingCountry, setBillingCountry] = useState(userData.address.country || '');
    const [billingStates, setBillingStates] = useState([]);
    const [billingCities, setBillingCities] = useState([]);
    const [loadingBillingStates, setLoadingBillingStates] = useState(false);
    const [loadingBillingCities, setLoadingBillingCities] = useState(false);
    const [selectedBillingCountryName, setSelectedBillingCountryName] = useState('');
    const [selectedBillingStateName, setSelectedBillingStateName] = useState('');
    const [selectedBillingCityName, setSelectedBillingCityName] = useState('');

    // Auto-load billing states/cities when billing country/state pre-filled
    useEffect(() => {
        if (!billingCountry) return;
        const prefilledBillingState = userData.address.state || '';
        const prefilledBillingCity = userData.address.city || '';
        const countryObj = countries?.find((c: any) => c.id.toString() === billingCountry);
        setSelectedBillingCountryName(countryObj?.name || '');
        setLoadingBillingStates(true);
        fetch(route('api.locations.states', billingCountry))
            .then(r => r.json())
            .then(data => {
                const stateList = data.states || [];
                setBillingStates(stateList);
                if (prefilledBillingState) {
                    const stateObj = stateList.find((s: any) => s.id.toString() === prefilledBillingState);
                    setSelectedBillingStateName(stateObj?.name || '');
                    if (prefilledBillingCity) {
                        setLoadingBillingCities(true);
                        fetch(route('api.locations.cities', prefilledBillingState))
                            .then(r => r.json())
                            .then(cityData => {
                                const cityList = cityData.cities || [];
                                setBillingCities(cityList);
                                const cityObj = cityList.find((c: any) => c.id.toString() === prefilledBillingCity);
                                setSelectedBillingCityName(cityObj?.name || '');
                            })
                            .catch(() => setBillingCities([]))
                            .finally(() => setLoadingBillingCities(false));
                    }
                }
            })
            .catch(() => setBillingStates([]))
            .finally(() => setLoadingBillingStates(false));
    }, [countries]);

    // Payment form state
    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [whatsappNumber, setWhatsappNumber] = useState('');
    const [bankTransferFile, setBankTransferFile] = useState<File | null>(null);
    const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});

    // Order notes and coupon code
    const [orderNotes, setOrderNotes] = useState('');
    const [couponCode, setCouponCode] = useState('');
    const [couponApplied, setCouponApplied] = useState(false);
    const [couponDiscount, setCouponDiscount] = useState(0);

    // Handle country change for shipping
    const handleShippingCountryChange = async (countryId: string) => {
        const selectedCountry = countries?.find((c: any) => c.id.toString() === countryId);
        setSelectedCountryName(selectedCountry?.name || '');
        setShippingCountry(countryId);
        setShippingState('');
        setShippingCity('');
        setSelectedStateName('');
        setSelectedCityName('');
        setStates([]);
        setCities([]);

        if (countryId) {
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
        }
    };

    // Handle state change for shipping
    const handleShippingStateChange = async (stateId: string) => {
        const selectedState = states.find((s: any) => s.id.toString() === stateId);
        setSelectedStateName(selectedState?.name || '');
        setShippingState(stateId);
        setShippingCity('');
        setSelectedCityName('');
        setCities([]);

        if (stateId) {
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
        }
    };

    // Handle country change for billing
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
            } catch (error) {
                console.error('Failed to load states:', error);
                setBillingStates([]);
            } finally {
                setLoadingBillingStates(false);
            }
        }
    };

    // Handle state change for billing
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
            } catch (error) {
                console.error('Failed to load cities:', error);
                setBillingCities([]);
            } finally {
                setLoadingBillingCities(false);
            }
        }
    };

    // Handle shipping form submission
    const handleShippingSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Reset errors
        setShippingErrors({});

        // Simple validation
        const newErrors: Record<string, string> = {};

        if (!shippingFirstName) {
            newErrors.shippingFirstName = 'First name is required';
        }

        if (!shippingLastName) {
            newErrors.shippingLastName = 'Last name is required';
        }

        if (!shippingEmail) {
            newErrors.shippingEmail = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(shippingEmail)) {
            newErrors.shippingEmail = 'Email is invalid';
        }

        if (!shippingPhone) {
            newErrors.shippingPhone = 'Phone number is required';
        }

        if (!shippingStreet) {
            newErrors.shippingStreet = 'Street address is required';
        }

        if (!shippingCity) {
            newErrors.shippingCity = 'City is required';
        }

        if (!shippingState) {
            newErrors.shippingState = 'State is required';
        }

        if (!shippingZip) {
            newErrors.shippingZip = 'ZIP code is required';
        }

        if (Object.keys(newErrors).length > 0) {
            setShippingErrors(newErrors);
            return;
        }

        // Proceed to review step
        setCurrentStep('review');
    };

    // Handle WhatsApp number validation on input change
    const handleWhatsAppNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setWhatsappNumber(value);

        // Clear previous errors
        if (paymentErrors.whatsappNumber) {
            setPaymentErrors((prev) => ({ ...prev, whatsappNumber: '' }));
        }

        // Real-time validation
        if (value && paymentMethod === 'whatsapp') {
            const phoneRegex = /^[+]?[0-9]{10,15}$/;
            if (!phoneRegex.test(value.replace(/\s+/g, ''))) {
                setPaymentErrors((prev) => ({ ...prev, whatsappNumber: 'Please enter a valid WhatsApp number' }));
            }
        }
    };

    // Handle order placement
    const handlePlaceOrder = async () => {
        // Validate WhatsApp number if WhatsApp payment is selected
        if (paymentMethod === 'whatsapp') {
            const newErrors: Record<string, string> = {};

            if (!whatsappNumber) {
                newErrors.whatsappNumber = 'WhatsApp number is required';
            } else {
                const phoneRegex = /^[+]?[0-9]{10,15}$/;
                if (!phoneRegex.test(whatsappNumber.replace(/\s+/g, ''))) {
                    newErrors.whatsappNumber = 'Please enter a valid WhatsApp number';
                }
            }

            if (Object.keys(newErrors).length > 0) {
                setPaymentErrors(newErrors);
                return;
            }
        }

        // Validate bank transfer file if bank payment is selected
        if (paymentMethod === 'bank') {
            const newErrors: Record<string, string> = {};

            if (!bankTransferFile) {
                newErrors.bankTransferFile = 'Payment receipt/proof is required for bank transfer';
            }

            if (Object.keys(newErrors).length > 0) {
                setPaymentErrors(newErrors);
                alert('Please upload payment receipt/proof for bank transfer');
                return;
            }
        }

        const orderData = {
            store_id: store.id,
            customer_first_name: shippingFirstName,
            customer_last_name: shippingLastName,
            customer_email: shippingEmail,
            customer_phone: shippingPhone,
            shipping_address: shippingStreet,
            shipping_city: shippingCity,
            shipping_city_name: selectedCityName || shippingCity,
            shipping_state: shippingState,
            shipping_state_name: selectedStateName || shippingState,
            shipping_postal_code: shippingZip,
            shipping_country: shippingCountry,
            shipping_country_name: selectedCountryName || shippingCountry,
            billing_address: sameAsShipping ? shippingStreet : billingStreet,
            billing_city: sameAsShipping ? shippingCity : billingCity,
            billing_city_name: sameAsShipping ? (selectedCityName || shippingCity) : (selectedBillingCityName || billingCity),
            billing_state: sameAsShipping ? shippingState : billingState,
            billing_state_name: sameAsShipping ? (selectedStateName || shippingState) : (selectedBillingStateName || billingState),
            billing_postal_code: sameAsShipping ? shippingZip : billingZip,
            billing_country: sameAsShipping ? shippingCountry : billingCountry,
            billing_country_name: sameAsShipping ? (selectedCountryName || shippingCountry) : (selectedBillingCountryName || billingCountry),
            payment_method: paymentMethod,
            shipping_method_id: selectedShippingId,
            notes: orderNotes,
            coupon_code: couponApplied ? couponCode : null,
            whatsapp_number: paymentMethod === 'whatsapp' ? whatsappNumber : undefined,
        };

        // Use appropriate utility based on payment method
        if (paymentMethod === 'cashfree') {
            await handleCashfreeOrderPlacement(orderData, store, (error: string) => {
                setPaymentErrors({ general: error });
            });
        } else if (paymentMethod === 'razorpay') {
            await handleRazorpayOrderPlacement(
                orderData,
                store,
                (orderNumber: string) => {
                    window.location.href = generateStoreUrl('store.order-confirmation', store, { orderNumber: orderNumber });
                },
                (error: string) => {
                    setPaymentErrors({ general: error });
                },
            );
        } else if (paymentMethod === 'flutterwave') {
            await handleFlutterwaveOrderPlacement(
                orderData,
                store,
                (orderNumber: string) => {
                    window.location.href = generateStoreUrl('store.order-confirmation', store, { orderNumber: orderNumber });
                },
                (error: string) => {
                    setPaymentErrors({ general: error });
                },
            );
        } else {
            // Handle other payment methods with form submission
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

            // Add bank transfer file if present
            if (paymentMethod === 'bank' && bankTransferFile) {
                const fileInput = document.createElement('input');
                fileInput.type = 'file';
                fileInput.name = 'bank_transfer_receipt';
                fileInput.style.display = 'none';

                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(bankTransferFile);
                fileInput.files = dataTransfer.files;

                form.appendChild(fileInput);
                form.enctype = 'multipart/form-data';
            }

            document.body.appendChild(form);
            form.submit();
        }
    };

    // Get selected shipping method
    const selectedShipping = shippingMethods.find((method) => method.id === selectedShippingId);

    // Calculate shipping cost
    const getShippingCost = () => {
        if (!selectedShipping) return 0;

        // For free shipping type, return 0 if minimum is met
        if (selectedShipping.type === 'free_shipping' && cartSummary.subtotal >= (selectedShipping.min_order_amount || 0)) {
            return 0;
        }

        return parseFloat(String(selectedShipping.cost)) + parseFloat(String(selectedShipping.handling_fee || 0));
    };

    // Calculate updated cart summary
    const shippingCost = getShippingCost();
    const discount = couponApplied ? couponDiscount : cartSummary.discount;
    const updatedCartSummary = {
        ...cartSummary,
        shipping: shippingCost,
        discount,
        total: cartSummary.subtotal - discount + shippingCost + cartSummary.tax,
    };

    return (
        <>
            <Head title={`Checkout - ${store.name}`} />

            <StoreLayout
                storeName={store.name}
                logo={store.logo}
                cartCount={cartCount}
                wishlistCount={wishlistCount}
                isLoggedIn={isLoggedIn}
                userName={userName}
                customPages={customPages}
                storeId={store.id}
                storeContent={storeContent}
                theme="fashion"
            >
                <main className="fashion-checkout-page min-h-screen bg-[#FCFAF8]">
                    <style>{`
            .fashion-checkout-page input:not([type='radio']):not([type='checkbox']),
            .fashion-checkout-page select,
            .fashion-checkout-page textarea {
              border-radius: 1.25rem;
              border-color: #E8DDE1;
              background-color: #FCFAF8;
              color: #4A2A33;
            }

            .fashion-checkout-page input:not([type='radio']):not([type='checkbox']):focus,
            .fashion-checkout-page select:focus,
            .fashion-checkout-page textarea:focus {
              border-color: #9A3B52 !important;
              box-shadow: none;
            }

            .fashion-checkout-page input[type='radio'] {
              color: #9A3B52;
              border-color: #D8C6CD;
            }

            .fashion-checkout-page #coupon {
              border-top-right-radius: 0 !important;
              border-bottom-right-radius: 0 !important;
            }
          `}</style>
                    <section className="border-b border-[#F1E8EB] bg-[#FCFAF8] py-4">
                        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                            <nav className="flex items-center text-sm font-light">
                                <Link href={generateStoreUrl('store.home', store)} className="text-gray-400 transition-colors hover:text-[#9A3B52]">
                                    Home
                                </Link>
                                <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                                <Link href={generateStoreUrl('store.cart', store)} className="text-gray-400 transition-colors hover:text-[#9A3B52]">
                                    Shopping Cart
                                </Link>
                                <ChevronRight className="mx-3 h-3.5 w-3.5 text-[#D8C6CD]" />
                                <span className="text-[#4A2A33]">Checkout</span>
                            </nav>
                        </div>
                    </section>

                    <section className="py-12 lg:py-16">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="flex flex-col justify-between gap-3 border-b border-[#F1E8EB] pb-5 sm:flex-row sm:items-end">
                                <div>
                                    <p className="mb-2 text-xs font-medium text-[#9A3B52]">Secure Checkout</p>
                                    <h1 className="text-3xl font-light tracking-tight text-[#4A2A33]">Complete Your Order</h1>
                                </div>
                                <p className="text-sm font-light text-gray-500">Shipping, review, and payment in three simple steps.</p>
                            </div>
                        </div>
                    </section>

                    {/* Checkout Steps - Fashion Style */}
                    <section className="pb-10">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
                                {steps.map((step, stepIdx) => {
                                    const isActive = currentStep === step.id;
                                    const isCompleted = steps.findIndex((s) => s.id === currentStep) > stepIdx;

                                    return (
                                        <div key={step.id} className="flex items-center gap-3">
                                            <div className="flex flex-col items-center">
                                                <div
                                                    className={`flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-300 ${isCompleted ? 'border-[#9A3B52] bg-[#9A3B52]' : isActive ? 'border-[#9A3B52] bg-white' : 'border-[#E8DDE1] bg-[#FCFAF8]'} `}
                                                >
                                                    {isCompleted ? (
                                                        <Check className="h-5 w-5 text-white" />
                                                    ) : (
                                                        <span className={`text-sm font-medium ${isActive ? 'text-[#9A3B52]' : 'text-gray-400'}`}>
                                                            {stepIdx + 1}
                                                        </span>
                                                    )}
                                                </div>
                                                <span
                                                    className={`mt-3 text-xs font-medium ${isActive ? 'text-[#9A3B52]' : isCompleted ? 'text-[#4A2A33]' : 'text-gray-400'} `}
                                                >
                                                    {step.name}
                                                </span>
                                            </div>
                                            {stepIdx < steps.length - 1 && (
                                                <div
                                                    className={`hidden h-px w-12 sm:block ${isCompleted ? 'bg-[#9A3B52]' : 'bg-[#E8DDE1]'} transition-colors duration-300`}
                                                ></div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* Content */}
                    <section className="pb-16 lg:pb-24">
                        <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
                                {/* Main Content */}
                                <div>
                                    {/* Shipping Step */}
                                    {currentStep === 'shipping' && (
                                        <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm sm:p-8">
                                            <div className="mb-8">
                                                <h2 className="mb-2 text-2xl font-thin">Shipping Information</h2>
                                                <p className="font-light text-gray-600">Enter your shipping details and choose a shipping method.</p>
                                            </div>

                                            <form onSubmit={handleShippingSubmit} className="space-y-8">
                                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                                    {/* First Name */}
                                                    <div>
                                                        <label htmlFor="shipping-first-name" className="mb-3 block text-sm font-light">
                                                            First Name *
                                                        </label>
                                                        <input
                                                            id="shipping-first-name"
                                                            type="text"
                                                            value={shippingFirstName}
                                                            onChange={(e) => setShippingFirstName(e.target.value)}
                                                            className={`block w-full border px-4 py-3 ${
                                                                shippingErrors.shippingFirstName ? 'border-red-500' : 'border-gray-300'
                                                            } font-light transition-colors focus:border-black focus:outline-none`}
                                                        />
                                                        {shippingErrors.shippingFirstName && (
                                                            <p className="mt-2 text-sm font-light text-red-600">{shippingErrors.shippingFirstName}</p>
                                                        )}
                                                    </div>

                                                    {/* Last Name */}
                                                    <div>
                                                        <label htmlFor="shipping-last-name" className="mb-3 block text-sm font-light">
                                                            Last Name *
                                                        </label>
                                                        <input
                                                            id="shipping-last-name"
                                                            type="text"
                                                            value={shippingLastName}
                                                            onChange={(e) => setShippingLastName(e.target.value)}
                                                            className={`block w-full border px-4 py-3 ${
                                                                shippingErrors.shippingLastName ? 'border-red-500' : 'border-gray-300'
                                                            } font-light transition-colors focus:border-black focus:outline-none`}
                                                        />
                                                        {shippingErrors.shippingLastName && (
                                                            <p className="mt-2 text-sm font-light text-red-600">{shippingErrors.shippingLastName}</p>
                                                        )}
                                                    </div>

                                                    {/* Email */}
                                                    <div>
                                                        <label htmlFor="shipping-email" className="mb-3 block text-sm font-light">
                                                            Email Address *
                                                        </label>
                                                        <input
                                                            id="shipping-email"
                                                            type="email"
                                                            value={shippingEmail}
                                                            onChange={(e) => setShippingEmail(e.target.value)}
                                                            className={`block w-full border px-4 py-3 ${
                                                                shippingErrors.shippingEmail ? 'border-red-500' : 'border-gray-300'
                                                            } font-light transition-colors focus:border-black focus:outline-none`}
                                                        />
                                                        {shippingErrors.shippingEmail && (
                                                            <p className="mt-2 text-sm font-light text-red-600">{shippingErrors.shippingEmail}</p>
                                                        )}
                                                    </div>

                                                    {/* Phone */}
                                                    <div>
                                                        <label htmlFor="shipping-phone" className="mb-3 block text-sm font-light">
                                                            Phone Number *
                                                        </label>
                                                        <input
                                                            id="shipping-phone"
                                                            type="tel"
                                                            value={shippingPhone}
                                                            onChange={(e) => setShippingPhone(e.target.value)}
                                                            className={`block w-full border px-4 py-3 ${
                                                                shippingErrors.shippingPhone ? 'border-red-500' : 'border-gray-300'
                                                            } font-light transition-colors focus:border-black focus:outline-none`}
                                                        />
                                                        {shippingErrors.shippingPhone && (
                                                            <p className="mt-2 text-sm font-light text-red-600">{shippingErrors.shippingPhone}</p>
                                                        )}
                                                    </div>

                                                    {/* Street Address */}
                                                    <div className="md:col-span-2">
                                                        <label htmlFor="shipping-street" className="mb-3 block text-sm font-light">
                                                            Street Address *
                                                        </label>
                                                        <input
                                                            id="shipping-street"
                                                            type="text"
                                                            value={shippingStreet}
                                                            onChange={(e) => setShippingStreet(e.target.value)}
                                                            className={`block w-full border px-4 py-3 ${
                                                                shippingErrors.shippingStreet ? 'border-red-500' : 'border-gray-300'
                                                            } font-light transition-colors focus:border-black focus:outline-none`}
                                                        />
                                                        {shippingErrors.shippingStreet && (
                                                            <p className="mt-2 text-sm font-light text-red-600">{shippingErrors.shippingStreet}</p>
                                                        )}
                                                    </div>

                                                    {/* Country */}
                                                    <div>
                                                        <label htmlFor="shipping-country" className="mb-3 block text-sm font-light">
                                                            Country *
                                                        </label>
                                                        <select
                                                            id="shipping-country"
                                                            value={shippingCountry}
                                                            onChange={(e) => handleShippingCountryChange(e.target.value)}
                                                            className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                        >
                                                            <option value="">Select Country</option>
                                                            {countries?.map((country: any) => (
                                                                <option key={country.id} value={country.id.toString()}>
                                                                    {country.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </div>

                                                    {/* State/Province */}
                                                    <div>
                                                        <label htmlFor="shipping-state" className="mb-3 block text-sm font-light">
                                                            State / Province *
                                                        </label>
                                                        <select
                                                            id="shipping-state"
                                                            value={shippingState}
                                                            onChange={(e) => handleShippingStateChange(e.target.value)}
                                                            disabled={!shippingCountry || loadingStates}
                                                            className={`block w-full border px-4 py-3 ${
                                                                shippingErrors.shippingState ? 'border-red-500' : 'border-gray-300'
                                                            } font-light transition-colors focus:border-black focus:outline-none`}
                                                        >
                                                            <option value="">{loadingStates ? 'Loading...' : 'Select State'}</option>
                                                            {states.map((state: any) => (
                                                                <option key={state.id} value={state.id.toString()}>
                                                                    {state.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        {shippingErrors.shippingState && (
                                                            <p className="mt-2 text-sm font-light text-red-600">{shippingErrors.shippingState}</p>
                                                        )}
                                                    </div>

                                                    {/* City */}
                                                    <div>
                                                        <label htmlFor="shipping-city" className="mb-3 block text-sm font-light">
                                                            City *
                                                        </label>
                                                        <select
                                                            id="shipping-city"
                                                            value={shippingCity}
                                                            onChange={(e) => {
                                                                const selectedCity = cities.find((c: any) => c.id.toString() === e.target.value);
                                                                setSelectedCityName(selectedCity?.name || '');
                                                                setShippingCity(e.target.value);
                                                            }}
                                                            disabled={!shippingState || loadingCities}
                                                            className={`block w-full border px-4 py-3 ${
                                                                shippingErrors.shippingCity ? 'border-red-500' : 'border-gray-300'
                                                            } font-light transition-colors focus:border-black focus:outline-none`}
                                                        >
                                                            <option value="">{loadingCities ? 'Loading...' : 'Select City'}</option>
                                                            {cities.map((city: any) => (
                                                                <option key={city.id} value={city.id.toString()}>
                                                                    {city.name}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        {shippingErrors.shippingCity && (
                                                            <p className="mt-2 text-sm font-light text-red-600">{shippingErrors.shippingCity}</p>
                                                        )}
                                                    </div>

                                                    {/* ZIP/Postal Code */}
                                                    <div>
                                                        <label htmlFor="shipping-zip" className="mb-3 block text-sm font-light">
                                                            ZIP / Postal Code *
                                                        </label>
                                                        <input
                                                            id="shipping-zip"
                                                            type="text"
                                                            value={shippingZip}
                                                            onChange={(e) => setShippingZip(e.target.value)}
                                                            className={`block w-full border px-4 py-3 ${
                                                                shippingErrors.shippingZip ? 'border-red-500' : 'border-gray-300'
                                                            } font-light transition-colors focus:border-black focus:outline-none`}
                                                        />
                                                        {shippingErrors.shippingZip && (
                                                            <p className="mt-2 text-sm font-light text-red-600">{shippingErrors.shippingZip}</p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Shipping Methods */}
                                                <div>
                                                    <h3 className="mb-6 text-lg font-light">Shipping Method</h3>

                                                    <div className="space-y-4">
                                                        {shippingMethods.length > 0 ? (
                                                            shippingMethods.map((method) => {
                                                                const shippingCost =
                                                                    method.type === 'free_shipping' &&
                                                                    cartSummary.subtotal >= (method.min_order_amount || 0)
                                                                        ? 0
                                                                        : method.cost + (method.handling_fee || 0);

                                                                return (
                                                                    <div
                                                                        key={method.id}
                                                                        className={`relative flex rounded-[1.5rem] border p-6 transition-colors ${
                                                                            selectedShippingId === method.id
                                                                                ? 'border-[#9A3B52] bg-[#FCFAF8]'
                                                                                : 'border-[#E8DDE1] bg-white hover:border-[#9A3B52]'
                                                                        }`}
                                                                    >
                                                                        <div className="flex h-5 items-center">
                                                                            <input
                                                                                id={`shipping-${method.id}`}
                                                                                name="shipping-method"
                                                                                type="radio"
                                                                                checked={selectedShippingId === method.id}
                                                                                onChange={() => setSelectedShippingId(method.id)}
                                                                                className="h-4 w-4 border-[#D8C6CD] text-[#9A3B52] focus:ring-[#9A3B52]"
                                                                            />
                                                                        </div>
                                                                        <label
                                                                            htmlFor={`shipping-${method.id}`}
                                                                            className="ml-4 flex cursor-pointer flex-col"
                                                                        >
                                                                            <span className="block text-sm font-medium text-[#4A2A33]">
                                                                                {method.name}
                                                                            </span>
                                                                            <span className="block text-sm font-light text-gray-500">
                                                                                {method.description ||
                                                                                    (method.delivery_time
                                                                                        ? `Delivery in ${method.delivery_time}`
                                                                                        : 'Standard delivery')}
                                                                            </span>
                                                                            {method.min_order_amount > 0 && (
                                                                                <span className="block text-xs font-light text-gray-400">
                                                                                    {method.type === 'free_shipping'
                                                                                        ? `Free shipping on orders over $${method.min_order_amount}`
                                                                                        : `Minimum order: $${method.min_order_amount}`}
                                                                                </span>
                                                                            )}
                                                                        </label>
                                                                        <span className="ml-auto text-sm font-medium text-[#4A2A33]">
                                                                            {shippingCost === 0
                                                                                ? 'Free'
                                                                                : formatCurrency(
                                                                                      shippingCost,
                                                                                      storeSettings as any,
                                                                                      currencies as any,
                                                                                  )}
                                                                        </span>
                                                                    </div>
                                                                );
                                                            })
                                                        ) : (
                                                            <div className="py-8 text-center font-light text-gray-500">
                                                                No shipping methods available
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Order Notes */}
                                                <div>
                                                    <label htmlFor="order-notes" className="mb-3 block text-sm font-light">
                                                        Order Notes (Optional)
                                                    </label>
                                                    <textarea
                                                        id="order-notes"
                                                        rows={4}
                                                        value={orderNotes}
                                                        onChange={(e) => setOrderNotes(e.target.value)}
                                                        placeholder="Special instructions for delivery or any other notes"
                                                        className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                    />
                                                </div>

                                                <div className="flex justify-end">
                                                    <button
                                                        type="submit"
                                                        className="rounded-full !bg-[#9A3B52] px-8 py-3 text-sm font-medium !text-white transition-colors hover:!bg-[#7D2E41]"
                                                    >
                                                        Review Order
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    )}

                                    {/* Review Step */}
                                    {currentStep === 'review' && (
                                        <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm sm:p-8">
                                            <div className="mb-8">
                                                <h2 className="mb-2 text-2xl font-thin">Review Your Order</h2>
                                                <p className="font-light text-gray-600">
                                                    Please review your order details before placing your order.
                                                </p>
                                            </div>

                                            <div className="space-y-8">
                                                {/* Order Items */}
                                                <div>
                                                    <div className="mb-5 flex items-center justify-between border-b border-[#F1E8EB] pb-4">
                                                        <h3 className="text-lg font-light text-[#4A2A33]">Order Items</h3>
                                                        <span className="text-sm font-light text-gray-500">
                                                            {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
                                                        </span>
                                                    </div>

                                                    <div className="space-y-3">
                                                        {cartItems.map((item) => {
                                                            const itemPrice = item.sale_price || item.price;
                                                            const itemTotal = itemPrice * item.quantity;

                                                            return (
                                                                <div
                                                                    key={item.id}
                                                                    className="grid grid-cols-[96px_1fr] gap-5 rounded-[1.5rem] border border-[#F1E8EB] bg-white p-4 shadow-sm sm:grid-cols-[112px_1fr]"
                                                                >
                                                                    <div className="flex h-[112px] w-24 self-start overflow-hidden rounded-[1.25rem] bg-[#FCFAF8] p-2 sm:h-[128px] sm:w-28">
                                                                        <img
                                                                            className="h-full w-full object-contain"
                                                                            src={
                                                                                item.cover_image
                                                                                    ? getImageUrl(item.cover_image)
                                                                                    : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`
                                                                            }
                                                                            alt={item.name}
                                                                            onError={(e) => {
                                                                                (e.target as HTMLImageElement).src =
                                                                                    `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`;
                                                                            }}
                                                                        />
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                                                                            <div className="min-w-0">
                                                                                <div className="line-clamp-2 text-sm font-medium text-[#4A2A33]">
                                                                                    {item.name}
                                                                                </div>
                                                                                <div className="mt-2 text-sm font-light text-gray-500">
                                                                                    Price:{' '}
                                                                                    <span className="font-medium text-[#4A2A33]">
                                                                                        {formatCurrency(
                                                                                            itemPrice,
                                                                                            storeSettings as any,
                                                                                            currencies as any,
                                                                                        )}
                                                                                    </span>
                                                                                </div>
                                                                            </div>

                                                                            {item.variants && Object.entries(item.variants).length > 0 && (
                                                                                <div className="flex max-w-[220px] flex-wrap items-start gap-1.5 sm:justify-end">
                                                                                    {Object.entries(item.variants).map(([key, value]) => (
                                                                                        <span
                                                                                            key={key}
                                                                                            className="inline-flex shrink-0 rounded-full bg-white px-2.5 py-1 text-[12px] text-[#4A2A33]"
                                                                                        >
                                                                                            <span className="mr-1 text-[12px] font-medium text-[#9A3B52]">
                                                                                                {key}
                                                                                            </span>
                                                                                            {String(value)}
                                                                                        </span>
                                                                                    ))}
                                                                                </div>
                                                                            )}
                                                                        </div>

                                                                        <div className="mt-4 flex items-end justify-between gap-4 border-t border-[#F1E8EB] pt-3">
                                                                            <span className="text-sm font-light text-gray-500">
                                                                                Qty: {item.quantity}
                                                                            </span>
                                                                            <div className="text-right">
                                                                                <p className="text-[11px] font-medium text-gray-400">Total</p>
                                                                                <p className="text-sm font-medium text-[#4A2A33]">
                                                                                    {formatCurrency(
                                                                                        itemTotal,
                                                                                        storeSettings as any,
                                                                                        currencies as any,
                                                                                    )}
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>

                                                {/* Shipping Information */}
                                                <div>
                                                    <h3 className="mb-5 text-lg font-light text-[#4A2A33]">Shipping Information</h3>

                                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                        <div className="rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-5">
                                                            <p className="mb-3 text-xs font-medium text-[#9A3B52]">Contact Information</p>
                                                            <p className="text-sm font-medium text-[#4A2A33]">
                                                                {shippingFirstName} {shippingLastName}
                                                            </p>
                                                            <p className="mt-1 text-sm font-light text-gray-500">{shippingEmail}</p>
                                                            <p className="text-sm font-light text-gray-500">{shippingPhone}</p>
                                                        </div>
                                                        <div className="rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-5">
                                                            <p className="mb-3 text-xs font-medium text-[#9A3B52]">Shipping Address</p>
                                                            <p className="text-sm font-light text-[#4A2A33]">{shippingStreet}</p>
                                                            <p className="text-sm font-light text-[#4A2A33]">
                                                                {selectedCityName}, {selectedStateName} {shippingZip}
                                                            </p>
                                                            <p className="text-sm font-light text-[#4A2A33]">{selectedCountryName}</p>
                                                        </div>
                                                        <div className="rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-5 md:col-span-2">
                                                            <p className="mb-3 text-xs font-medium text-[#9A3B52]">Shipping Method</p>
                                                            <p className="text-sm font-light text-[#4A2A33]">
                                                                {selectedShipping
                                                                    ? `${selectedShipping.name} (${selectedShipping.delivery_time || 'Standard delivery'})`
                                                                    : 'No shipping method selected'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Order Notes */}
                                                {orderNotes && (
                                                    <div>
                                                        <h3 className="mb-6 text-lg font-light">Order Notes</h3>

                                                        <div className="rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-5">
                                                            <p className="text-sm font-light text-[#4A2A33]">{orderNotes}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                                                    <button
                                                        type="button"
                                                        onClick={() => setCurrentStep('shipping')}
                                                        className="rounded-full border border-[#E8DDE1] bg-white px-6 py-3 text-sm font-medium text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52]"
                                                    >
                                                        Back to Shipping
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setCurrentStep('payment')}
                                                        className="rounded-full !bg-[#9A3B52] px-8 py-3 text-sm font-medium !text-white transition-colors hover:!bg-[#7D2E41]"
                                                    >
                                                        Continue to Payment
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Payment Step */}
                                    {currentStep === 'payment' && (
                                        <div className="rounded-[2rem] border border-[#F1E8EB] bg-white p-6 shadow-sm sm:p-8">
                                            <div className="mb-8">
                                                <h2 className="mb-2 text-2xl font-thin">Payment Information</h2>
                                                <p className="font-light text-gray-600">Choose your payment method and enter your billing details.</p>
                                            </div>

                                            <div className="space-y-8">
                                                {/* Billing Address */}
                                                <div>
                                                    <h3 className="mb-6 text-lg font-light">Billing Address</h3>

                                                    <div className="mb-6 flex items-center rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-4">
                                                        <input
                                                            id="same-as-shipping"
                                                            type="checkbox"
                                                            checked={sameAsShipping}
                                                            onChange={(e) => setSameAsShipping(e.target.checked)}
                                                            className="h-4 w-4 rounded border-[#D8C6CD] text-[#9A3B52] focus:ring-[#9A3B52]"
                                                        />
                                                        <label htmlFor="same-as-shipping" className="ml-3 block text-sm font-light text-[#4A2A33]">
                                                            Same as shipping address
                                                        </label>
                                                    </div>

                                                    {!sameAsShipping && (
                                                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                                            {/* First Name */}
                                                            <div>
                                                                <label htmlFor="billing-first-name" className="mb-3 block text-sm font-light">
                                                                    First Name *
                                                                </label>
                                                                <input
                                                                    id="billing-first-name"
                                                                    type="text"
                                                                    value={billingFirstName}
                                                                    onChange={(e) => setBillingFirstName(e.target.value)}
                                                                    className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                                />
                                                            </div>

                                                            {/* Last Name */}
                                                            <div>
                                                                <label htmlFor="billing-last-name" className="mb-3 block text-sm font-light">
                                                                    Last Name *
                                                                </label>
                                                                <input
                                                                    id="billing-last-name"
                                                                    type="text"
                                                                    value={billingLastName}
                                                                    onChange={(e) => setBillingLastName(e.target.value)}
                                                                    className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                                />
                                                            </div>

                                                            {/* Email */}
                                                            <div>
                                                                <label htmlFor="billing-email" className="mb-3 block text-sm font-light">
                                                                    Email Address *
                                                                </label>
                                                                <input
                                                                    id="billing-email"
                                                                    type="email"
                                                                    value={billingEmail}
                                                                    onChange={(e) => setBillingEmail(e.target.value)}
                                                                    className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                                />
                                                            </div>

                                                            {/* Phone */}
                                                            <div>
                                                                <label htmlFor="billing-phone" className="mb-3 block text-sm font-light">
                                                                    Phone Number *
                                                                </label>
                                                                <input
                                                                    id="billing-phone"
                                                                    type="tel"
                                                                    value={billingPhone}
                                                                    onChange={(e) => setBillingPhone(e.target.value)}
                                                                    className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                                />
                                                            </div>

                                                            {/* Street Address */}
                                                            <div className="md:col-span-2">
                                                                <label htmlFor="billing-street" className="mb-3 block text-sm font-light">
                                                                    Street Address *
                                                                </label>
                                                                <input
                                                                    id="billing-street"
                                                                    type="text"
                                                                    value={billingStreet}
                                                                    onChange={(e) => setBillingStreet(e.target.value)}
                                                                    className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                                />
                                                            </div>

                                                            {/* Country */}
                                                            <div>
                                                                <label htmlFor="billing-country" className="mb-3 block text-sm font-light">
                                                                    Country *
                                                                </label>
                                                                <select
                                                                    id="billing-country"
                                                                    value={billingCountry}
                                                                    onChange={(e) => handleBillingCountryChange(e.target.value)}
                                                                    className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                                >
                                                                    <option value="">Select Country</option>
                                                                    {countries?.map((country: any) => (
                                                                        <option key={country.id} value={country.id.toString()}>
                                                                            {country.name}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </div>

                                                            {/* State/Province */}
                                                            <div>
                                                                <label htmlFor="billing-state" className="mb-3 block text-sm font-light">
                                                                    State / Province *
                                                                </label>
                                                                <select
                                                                    id="billing-state"
                                                                    value={billingState}
                                                                    onChange={(e) => handleBillingStateChange(e.target.value)}
                                                                    disabled={!billingCountry || loadingBillingStates}
                                                                    className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                                >
                                                                    <option value="">{loadingBillingStates ? 'Loading...' : 'Select State'}</option>
                                                                    {billingStates.map((state: any) => (
                                                                        <option key={state.id} value={state.id.toString()}>
                                                                            {state.name}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </div>

                                                            {/* City */}
                                                            <div>
                                                                <label htmlFor="billing-city" className="mb-3 block text-sm font-light">
                                                                    City *
                                                                </label>
                                                                <select
                                                                    id="billing-city"
                                                                    value={billingCity}
                                                                    onChange={(e) => {
                                                                        const cityObj = billingCities.find((c: any) => c.id.toString() === e.target.value);
                                                                        setSelectedBillingCityName(cityObj?.name || '');
                                                                        setBillingCity(e.target.value);
                                                                    }}
                                                                    disabled={!billingState || loadingBillingCities}
                                                                    className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                                >
                                                                    <option value="">{loadingBillingCities ? 'Loading...' : 'Select City'}</option>
                                                                    {billingCities.map((city: any) => (
                                                                        <option key={city.id} value={city.id.toString()}>
                                                                            {city.name}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            </div>

                                                            {/* ZIP/Postal Code */}
                                                            <div>
                                                                <label htmlFor="billing-zip" className="mb-3 block text-sm font-light">
                                                                    ZIP / Postal Code *
                                                                </label>
                                                                <input
                                                                    id="billing-zip"
                                                                    type="text"
                                                                    value={billingZip}
                                                                    onChange={(e) => setBillingZip(e.target.value)}
                                                                    className="block w-full border border-gray-300 px-4 py-3 font-light transition-colors focus:border-black focus:outline-none"
                                                                />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Payment Methods */}
                                                <div>
                                                    <h3 className="mb-6 text-lg font-light">Payment Method</h3>

                                                    <div className="space-y-4">
                                                        {/* Cash on Delivery - Only show if enabled */}
                                                        {enabledPaymentMethods.cod && (
                                                            <div
                                                                className={`relative flex rounded-[1.5rem] border p-6 transition-colors ${
                                                                    paymentMethod === 'cod'
                                                                        ? 'border-[#9A3B52] bg-[#FCFAF8]'
                                                                        : 'border-[#E8DDE1] bg-white hover:border-[#9A3B52]'
                                                                }`}
                                                            >
                                                                <div className="flex h-5 items-center">
                                                                    <input
                                                                        id="payment-cod"
                                                                        name="payment-method"
                                                                        type="radio"
                                                                        checked={paymentMethod === 'cod'}
                                                                        onChange={() => setPaymentMethod('cod')}
                                                                        className="h-4 w-4 border-[#D8C6CD] text-[#9A3B52] focus:ring-[#9A3B52]"
                                                                    />
                                                                </div>
                                                                <label htmlFor="payment-cod" className="ml-4 flex cursor-pointer flex-col">
                                                                    <span className="block text-sm font-medium text-[#4A2A33]">Cash on Delivery</span>
                                                                    <span className="block text-sm font-light text-gray-500">
                                                                        Pay when your order is delivered
                                                                    </span>
                                                                </label>
                                                            </div>
                                                        )}

                                                        {/* WhatsApp Payment Option - Only show if enabled */}
                                                        {enabledPaymentMethods.whatsapp && (
                                                            <div
                                                                className={`relative flex rounded-[1.5rem] border p-6 transition-colors ${
                                                                    paymentMethod === 'whatsapp'
                                                                        ? 'border-[#9A3B52] bg-[#FCFAF8]'
                                                                        : 'border-[#E8DDE1] bg-white hover:border-[#9A3B52]'
                                                                }`}
                                                            >
                                                                <div className="flex h-5 items-center">
                                                                    <input
                                                                        id="payment-whatsapp"
                                                                        name="payment-method"
                                                                        type="radio"
                                                                        checked={paymentMethod === 'whatsapp'}
                                                                        onChange={() => setPaymentMethod('whatsapp')}
                                                                        className="h-4 w-4 border-[#D8C6CD] text-[#9A3B52] focus:ring-[#9A3B52]"
                                                                    />
                                                                </div>
                                                                <label htmlFor="payment-whatsapp" className="ml-4 flex cursor-pointer flex-col">
                                                                    <span className="block text-sm font-medium text-[#4A2A33]">WhatsApp</span>
                                                                    <span className="block text-sm font-light text-gray-500">
                                                                        Complete payment via WhatsApp
                                                                    </span>
                                                                </label>
                                                            </div>
                                                        )}

                                                        {/* Telegram Payment Option - Only show if enabled */}
                                                        {enabledPaymentMethods.telegram && (
                                                            <div
                                                                className={`relative flex rounded-[1.5rem] border p-6 transition-colors ${
                                                                    paymentMethod === 'telegram'
                                                                        ? 'border-[#9A3B52] bg-[#FCFAF8]'
                                                                        : 'border-[#E8DDE1] bg-white hover:border-[#9A3B52]'
                                                                }`}
                                                            >
                                                                <div className="flex h-5 items-center">
                                                                    <input
                                                                        id="payment-telegram"
                                                                        name="payment-method"
                                                                        type="radio"
                                                                        checked={paymentMethod === 'telegram'}
                                                                        onChange={() => setPaymentMethod('telegram')}
                                                                        className="h-4 w-4 border-[#D8C6CD] text-[#9A3B52] focus:ring-[#9A3B52]"
                                                                    />
                                                                </div>
                                                                <label htmlFor="payment-telegram" className="ml-4 flex cursor-pointer flex-col">
                                                                    <span className="block text-sm font-medium text-[#4A2A33]">Telegram</span>
                                                                    <span className="block text-sm font-light text-gray-500">
                                                                        Complete payment via Telegram
                                                                    </span>
                                                                </label>
                                                            </div>
                                                        )}

                                                        {/* Dynamic Payment Methods */}
                                                        {Object.entries(enabledPaymentMethods)
                                                            .filter(([method]) => !['whatsapp', 'telegram', 'cod'].includes(method))
                                                            .map(([method, config]: [string, any]) => {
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

                                                                return (
                                                                    <div
                                                                        key={method}
                                                                        className={`relative rounded-[1.5rem] border p-6 transition-colors ${
                                                                            paymentMethod === method
                                                                                ? 'border-[#9A3B52] bg-[#FCFAF8]'
                                                                                : 'border-[#E8DDE1] bg-white hover:border-[#9A3B52]'
                                                                        }`}
                                                                    >
                                                                        <div className="flex">
                                                                            <div className="flex h-5 items-center">
                                                                                <input
                                                                                    id={`payment-${method}`}
                                                                                    name="payment-method"
                                                                                    type="radio"
                                                                                    checked={paymentMethod === method}
                                                                                    onChange={() => setPaymentMethod(method)}
                                                                                    className="h-4 w-4 border-[#D8C6CD] text-[#9A3B52] focus:ring-[#9A3B52]"
                                                                                />
                                                                            </div>
                                                                            <label
                                                                                htmlFor={`payment-${method}`}
                                                                                className="ml-4 flex cursor-pointer flex-col"
                                                                            >
                                                                                <span className="block text-sm font-medium text-[#4A2A33]">
                                                                                    {methodNames[method] ||
                                                                                        method.charAt(0).toUpperCase() + method.slice(1)}
                                                                                </span>
                                                                                <span className="block text-sm font-light text-gray-500">
                                                                                    {method === 'bank'
                                                                                        ? 'Transfer payment to our bank account'
                                                                                        : `Pay securely with ${methodNames[method] || method}`}
                                                                                </span>
                                                                            </label>
                                                                        </div>

                                                                        {/* Bank Transfer Details */}
                                                                        {method === 'bank' && paymentMethod === 'bank' && config.details && (
                                                                            <div className="mt-5 rounded-[1.25rem] border border-[#E8DDE1] bg-white p-5">
                                                                                <h4 className="mb-3 text-sm font-medium text-[#9A3B52]">
                                                                                    Bank Transfer Details
                                                                                </h4>
                                                                                <div className="mb-4 rounded-[1rem] bg-[#FCFAF8] p-4 text-sm leading-relaxed font-light whitespace-pre-line text-[#4A2A33]">
                                                                                    {config.details}
                                                                                </div>
                                                                                {/* File Upload for Bank Transfer */}
                                                                                <div className="mt-4 border-t border-[#F1E8EB] pt-4">
                                                                                    <label
                                                                                        htmlFor="bank-transfer-file"
                                                                                        className="mb-3 block text-sm font-medium text-[#4A2A33]"
                                                                                    >
                                                                                        Upload Payment Receipt/Proof *
                                                                                    </label>
                                                                                    <input
                                                                                        type="file"
                                                                                        id="bank-transfer-file"
                                                                                        accept="image/*,application/pdf"
                                                                                        onChange={(e) => {
                                                                                            const file = e.target.files?.[0];
                                                                                            if (file) {
                                                                                                setBankTransferFile(file);
                                                                                                if (paymentErrors.bankTransferFile) {
                                                                                                    setPaymentErrors((prev) => ({
                                                                                                        ...prev,
                                                                                                        bankTransferFile: '',
                                                                                                    }));
                                                                                                }
                                                                                            }
                                                                                        }}
                                                                                        className={`block w-full rounded-[1.25rem] border text-sm text-[#4A2A33] ${paymentErrors.bankTransferFile ? 'border-red-500' : 'border-[#E8DDE1]'} cursor-pointer bg-[#FCFAF8] p-3 font-light focus:border-[#9A3B52] focus:outline-none`}
                                                                                    />
                                                                                    {paymentErrors.bankTransferFile && (
                                                                                        <p className="mt-1 text-sm font-light text-red-600">
                                                                                            {paymentErrors.bankTransferFile}
                                                                                        </p>
                                                                                    )}
                                                                                    {bankTransferFile && (
                                                                                        <p className="mt-2 text-sm font-light text-[#9A3B52]">
                                                                                            ✓ {bankTransferFile.name} selected
                                                                                        </p>
                                                                                    )}
                                                                                    <p className="mt-2 text-xs font-light text-gray-500">
                                                                                        Please upload a screenshot or photo of your payment receipt
                                                                                        (JPG, PNG, or PDF)
                                                                                    </p>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })}
                                                    </div>
                                                </div>

                                                {/* WhatsApp Number Input */}
                                                {paymentMethod === 'whatsapp' && (
                                                    <div>
                                                        <h3 className="mb-6 text-lg font-light">WhatsApp Details</h3>

                                                        <div className="rounded-[1.5rem] border border-[#F1E8EB] bg-[#FCFAF8] p-5">
                                                            <label
                                                                htmlFor="whatsapp-number"
                                                                className="mb-3 block text-sm font-medium text-[#4A2A33]"
                                                            >
                                                                WhatsApp Number *
                                                            </label>
                                                            <input
                                                                id="whatsapp-number"
                                                                type="tel"
                                                                value={whatsappNumber}
                                                                onChange={handleWhatsAppNumberChange}
                                                                placeholder="+1234567890"
                                                                className={`block w-full border px-4 py-3 ${
                                                                    paymentErrors.whatsappNumber ? 'border-red-500' : 'border-gray-300'
                                                                } font-light transition-colors focus:border-black focus:outline-none`}
                                                            />
                                                            {paymentErrors.whatsappNumber && (
                                                                <p className="mt-2 text-sm font-light text-red-600">{paymentErrors.whatsappNumber}</p>
                                                            )}
                                                            <p className="mt-3 text-sm font-light text-gray-500">
                                                                Enter your WhatsApp number with country code (e.g., +1234567890). You will receive
                                                                order confirmation via WhatsApp.
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                                                    <button
                                                        type="button"
                                                        onClick={() => setCurrentStep('review')}
                                                        className="rounded-full border border-[#E8DDE1] bg-white px-6 py-3 text-sm font-medium text-[#4A2A33] transition-colors hover:border-[#9A3B52] hover:text-[#9A3B52]"
                                                    >
                                                        Back to Review
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handlePlaceOrder}
                                                        className="rounded-full !bg-[#9A3B52] px-8 py-3 text-sm font-medium !text-white transition-colors hover:!bg-[#7D2E41]"
                                                    >
                                                        Place Order
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Order Summary */}
                                <div>
                                    <div className="sticky top-6 rounded-[2rem] border border-[#F1E8EB] bg-white p-6 text-[#4A2A33] shadow-xl shadow-rose-900/5 sm:p-8">
                                        <h2 className="mb-6 text-2xl font-light tracking-tight text-[#4A2A33]">Order Summary</h2>

                                        {/* Order Items */}
                                        <div className="mb-8 space-y-4">
                                            {cartItems.map((item) => {
                                                const itemPrice = item.sale_price || item.price;

                                                return (
                                                    <div key={item.id} className="flex">
                                                        <div className="h-16 w-16 flex-shrink-0 overflow-hidden border border-gray-200">
                                                            <img
                                                                src={
                                                                    item.cover_image
                                                                        ? getImageUrl(item.cover_image)
                                                                        : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`
                                                                }
                                                                alt={item.name}
                                                                className="h-full w-full object-cover object-center"
                                                                onError={(e) => {
                                                                    (e.target as HTMLImageElement).src =
                                                                        `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`;
                                                                }}
                                                            />
                                                        </div>
                                                        <div className="ml-4 flex flex-1 flex-col">
                                                            <div>
                                                                <div className="flex justify-between text-sm font-light text-[#4A2A33]">
                                                                    <h3 className="line-clamp-1">{item.name}</h3>
                                                                    <p className="ml-4">
                                                                        {formatCurrency(
                                                                            parseFloat(itemPrice as any) * item.quantity,
                                                                            storeSettings as any,
                                                                            currencies as any,
                                                                        )}
                                                                    </p>
                                                                </div>
                                                                {item.variants && Object.entries(item.variants).length > 0 && (
                                                                    <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] font-light text-gray-500">
                                                                        {Object.entries(item.variants).map(([key, value]) => (
                                                                            <span key={key} className="rounded-full bg-[#FCFAF8] px-2 py-1">
                                                                                <span className="font-medium text-[#9A3B52]">{key}</span>{' '}
                                                                                {String(value)}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                                <p className="mt-1 text-sm font-light text-gray-500">Qty {item.quantity}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* General Payment Errors */}
                                        {paymentErrors.general && (
                                            <div className="mb-8">
                                                <div className="rounded-xl border-2 border-red-200 bg-red-50 p-4 text-sm text-red-600">
                                                    {paymentErrors.general}
                                                </div>
                                            </div>
                                        )}

                                        {/* Coupon Code */}
                                        <div className="mb-8 border-t border-[#F1E8EB] pt-8">
                                            <div className="flex flex-col space-y-3">
                                                <label htmlFor="coupon" className="text-sm font-medium text-[#9A3B52]">
                                                    Coupon Code
                                                </label>
                                                <div className="flex">
                                                    <input
                                                        type="text"
                                                        id="coupon"
                                                        name="coupon"
                                                        value={couponCode}
                                                        onChange={(e) => setCouponCode(e.target.value)}
                                                        placeholder="Enter coupon code"
                                                        className="min-w-0 flex-grow rounded-l-full rounded-r-none border border-r-0 border-[#E8DDE1] bg-[#FCFAF8] px-4 py-2 text-sm font-light text-[#4A2A33] focus:border-[#9A3B52] focus:outline-none"
                                                        disabled={couponApplied}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={async () => {
                                                            if (couponApplied) {
                                                                setCouponApplied(false);
                                                                setCouponCode('');
                                                                setCouponDiscount(0);
                                                            } else if (couponCode) {
                                                                try {
                                                                    const response = await fetch(route('api.coupon.validate'), {
                                                                        method: 'POST',
                                                                        headers: {
                                                                            'Content-Type': 'application/json',
                                                                            'X-CSRF-TOKEN':
                                                                                document
                                                                                    .querySelector('meta[name="csrf-token"]')
                                                                                    ?.getAttribute('content') || '',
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
                                                                        setCouponDiscount(data.discount);
                                                                        alert(data.message);
                                                                    } else {
                                                                        alert(data.message);
                                                                    }
                                                                } catch {
                                                                    alert('Error validating coupon. Please try again.');
                                                                }
                                                            } else {
                                                                alert('Please enter a coupon code');
                                                            }
                                                        }}
                                                        className={`rounded-l-none rounded-r-full px-4 py-2 text-sm font-medium transition-colors ${couponApplied ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-[#9A3B52] text-white hover:bg-[#7D2E41]'}`}
                                                    >
                                                        {couponApplied ? 'Remove' : 'Apply'}
                                                    </button>
                                                </div>
                                                {couponApplied && <p className="text-sm font-light text-[#9A3B52]">Coupon applied successfully!</p>}
                                            </div>
                                        </div>

                                        {/* Price Summary */}
                                        <div className="space-y-4">
                                            <div className="flex justify-between text-sm font-light text-gray-500">
                                                <p>Subtotal</p>
                                                <span className="font-medium">
                                                    {formatCurrency(updatedCartSummary.subtotal, storeSettings as any, currencies as any)}
                                                </span>
                                            </div>

                                            {updatedCartSummary.discount > 0 && (
                                                <div className="flex justify-between text-sm font-light text-[#9A3B52]">
                                                    <p>Discount</p>
                                                    <span className="font-medium">
                                                        -{formatCurrency(updatedCartSummary.discount, storeSettings as any, currencies as any)}
                                                    </span>
                                                </div>
                                            )}

                                            <div className="flex justify-between text-sm font-light text-gray-500">
                                                <p>Shipping</p>
                                                <p>
                                                    {selectedShippingId
                                                        ? formatCurrency(updatedCartSummary.shipping, storeSettings as any, currencies as any)
                                                        : 'Select method'}
                                                </p>
                                            </div>

                                            <div className="flex justify-between text-sm font-light text-gray-500">
                                                <p>Tax</p>
                                                <p>{formatCurrency(updatedCartSummary.tax, storeSettings as any, currencies as any)}</p>
                                            </div>

                                            <div className="flex justify-between border-t border-[#F1E8EB] pt-4 text-lg font-light text-[#4A2A33]">
                                                <p>Total</p>
                                                <span className="font-medium">
                                                    {formatCurrency(updatedCartSummary.total, storeSettings as any, currencies as any)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Secure Checkout */}
                                        <div className="mt-8 flex items-center justify-center">
                                            <Lock className="mr-2 h-4 w-4 text-gray-400" />
                                            <p className="font-lightst text-xs text-gray-400">Secure Checkout</p>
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
