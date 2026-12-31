import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { MapPin, Check, Lock, Sparkles } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { handleOrderPlacement as handleCashfreeOrderPlacement } from '@/utils/cashfree-payment';
import { handleOrderPlacement as handleRazorpayOrderPlacement } from '@/utils/razorpay-payment';
import { handleOrderPlacement as handleFlutterwaveOrderPlacement } from '@/utils/flutterwave-payment';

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

interface BeautyCheckoutProps {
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

export default function BeautyCheckout({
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
}: BeautyCheckoutProps) {
  const { props } = usePage() as any;
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];

  const storeSlug = store.slug || 'demo';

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
      country: ''
    }
  };

  const steps = [
    { id: 'shipping', name: 'Shipping', icon: MapPin },
    { id: 'review', name: 'Review', icon: Check },
    { id: 'payment', name: 'Payment', icon: Lock },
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

  // Render variants helper
  const renderVariants = (variants: any, isSidebar: boolean = false) => {
    if (!variants) return null;

    let parsedVariants = variants;
    if (typeof variants === 'string') {
      try {
        parsedVariants = JSON.parse(variants);
      } catch (e) {
        return null;
      }
    }

    if (!parsedVariants || typeof parsedVariants !== 'object' || Object.keys(parsedVariants).length === 0) {
      return null;
    }

    return (
      <div className={`flex flex-wrap gap-1 ${isSidebar ? 'mt-0.5' : 'my-1'}`}>
        {Object.entries(parsedVariants).map(([key, value]) => (
          <span
            key={key}
            className={`rounded-full px-2 py-0.5 text-[10px] italic ${isSidebar
              ? 'border border-[var(--primary-light)] bg-[#FFFAFA] text-[var(--primary-light)]0'
              : 'border border-[var(--primary-light)] bg-[#FFFAFA] text-[var(--primary-light)]0'
              }`}
          >
            {key}: {String(value)}
          </span>
        ))}
      </div>
    );
  };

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
  const [billingStates, setBillingStates] = useState<any[]>([]);
  const [billingCities, setBillingCities] = useState<any[]>([]);
  const [loadingBillingStates, setLoadingBillingStates] = useState(false);
  const [loadingBillingCities, setLoadingBillingCities] = useState(false);
  const [selectedBillingCountryName, setSelectedBillingCountryName] = useState('');
  const [selectedBillingStateName, setSelectedBillingStateName] = useState('');
  const [selectedBillingCityName, setSelectedBillingCityName] = useState('');

  // Auto-load billing states/cities when billing country/state pre-filled
  useEffect(() => {
    if (!billingCountry || !countries?.length) return;
    const prefilledBillingState = userData.address.state || '';
    const prefilledBillingCity = userData.address.city || '';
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

  // Auto-load shipping states/cities when shipping country/state pre-filled
  useEffect(() => {
    if (!shippingCountry || !countries?.length) return;
    const prefilledState = userData.address.state || '';
    const prefilledCity = userData.address.city || '';
    const countryObj = countries.find((c: any) => c.id.toString() === shippingCountry);
    if (countryObj) setSelectedCountryName(countryObj.name);
    setLoadingStates(true);
    fetch(route('api.locations.states', shippingCountry))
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

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [bankTransferFile, setBankTransferFile] = useState<File | null>(null);
  const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});

  // Order notes and coupon code
  const [orderNotes, setOrderNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);

  // Handle country change
  const handleCountryChange = async (countryId: string) => {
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

  // Handle state change
  const handleStateChange = async (stateId: string) => {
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
        setBillingCities([]);
      } finally {
        setLoadingBillingCities(false);
      }
    }
  };

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setShippingErrors({});

    const newErrors: Record<string, string> = {};

    if (!shippingFirstName) newErrors.shippingFirstName = 'First name is required';
    if (!shippingLastName) newErrors.shippingLastName = 'Last name is required';
    if (!shippingEmail) {
      newErrors.shippingEmail = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(shippingEmail)) {
      newErrors.shippingEmail = 'Email is invalid';
    }
    if (!shippingPhone) newErrors.shippingPhone = 'Phone number is required';
    if (!shippingStreet) newErrors.shippingStreet = 'Street address is required';
    if (!shippingCity) newErrors.shippingCity = 'City is required';
    if (!shippingState) newErrors.shippingState = 'State is required';
    if (!shippingZip) newErrors.shippingZip = 'ZIP code is required';

    if (Object.keys(newErrors).length > 0) {
      setShippingErrors(newErrors);
      return;
    }

    setCurrentStep('review');
  };

  // Handle WhatsApp number validation on input change
  const handleWhatsAppNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setWhatsappNumber(value);

    // Clear previous errors
    if (paymentErrors.whatsappNumber) {
      setPaymentErrors(prev => ({ ...prev, whatsappNumber: '' }));
    }

    // Real-time validation
    if (value && paymentMethod === 'whatsapp') {
      const phoneRegex = /^[+]?[0-9]{10,15}$/;
      if (!phoneRegex.test(value.replace(/\s+/g, ''))) {
        setPaymentErrors(prev => ({ ...prev, whatsappNumber: 'Please enter a valid WhatsApp number' }));
      }
    }
  };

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
        return; // Stop execution if validation fails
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
        }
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
        }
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

  const selectedShipping = shippingMethods.find(method => method.id === selectedShippingId);

  const getShippingCost = () => {
    if (!selectedShipping) return 0;
    if (selectedShipping.type === 'free_shipping' && cartSummary.subtotal >= (selectedShipping.min_order_amount || 0)) {
      return 0;
    }
    return parseFloat(String(selectedShipping.cost)) + parseFloat(String(selectedShipping.handling_fee || 0));
  };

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
        theme="beauty-cosmetics"
      >
        <main className="bg-white" style={{ '--primary': storeContent?.theme_colors?.primary || '#EF7B8E', '--primary-light': `${storeContent?.theme_colors?.primary || '#EF7B8E'}1a` } as React.CSSProperties}>
          <div className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-4">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Link href={generateStoreUrl('store.home', store)} className="font-medium text-gray-500 transition-colors hover:text-[var(--primary)]">
                  Home
                </Link>
                <span className="text-[var(--primary-light)]">/</span>
                <span className="font-semibold text-gray-900">Checkout</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[var(--primary-light)] bg-[#FFFAFA] py-5 lg:py-6">
            <div className="container mx-auto px-4 lg:px-8">
              <h1 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">Beauty Checkout</h1>
            </div>
          </section>

          {/* Checkout Steps */}
          <div className="border-b border-[var(--primary-light)] bg-white py-8 overflow-hidden">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="mx-auto max-w-4xl">
                <div className="flex items-center w-full">
                  {steps.map((step, stepIdx) => {
                    const isActive = currentStep === step.id;
                    const isCompleted = steps.findIndex(s => s.id === currentStep) > stepIdx;
                    const Icon = step.icon;

                    return (
                      <div key={step.id} className="flex items-center flex-1 min-w-0">
                        <div className="flex flex-col items-center flex-shrink-0">
                          <div className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-lg border transition-colors ${isCompleted ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : isActive ? 'border-[var(--primary)] bg-white text-[var(--primary)]' : 'border-[var(--primary-light)] bg-[#FFFAFA] text-gray-400'}`}>
                            {isCompleted ? (
                              <Check className="h-4 w-4 sm:h-6 sm:w-6" />
                            ) : (
                              <Icon className="h-4 w-4 sm:h-6 sm:w-6" />
                            )}
                          </div>
                          <span
                            className={`
                            mt-2 text-[10px] sm:text-xs font-bold uppercase tracking-tight sm:tracking-[0.14em] whitespace-nowrap
                            ${isActive ? 'text-[var(--primary)]' : isCompleted ? 'text-[var(--primary)]' : 'text-gray-400'}
                          `}
                          >
                            {step.name}
                          </span>
                        </div>
                        {stepIdx < steps.length - 1 && (
                          <div className={`flex-1 min-w-0 mx-1 sm:mx-3 h-px transition-colors duration-300 ${isCompleted ? 'bg-[var(--primary)]' : 'bg-[var(--primary-light)]'}`}></div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="bg-white py-14 lg:py-20">
            <div className="container mx-auto px-4 lg:px-8">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_420px]">
                {/* Main Content */}
                <div>
                  {/* Shipping Step */}
                  {currentStep === 'shipping' && (
                    <div className="rounded-2xl border border-[var(--primary-light)] bg-white p-6 shadow-lg sm:p-8">
                      <div className="mb-8">
                        <h2 className="mb-3 font-serif text-3xl leading-tight text-gray-900">Shipping Information</h2>
                        <p className="text-gray-600">
                          Enter your shipping details and choose a shipping method.
                        </p>
                      </div>

                      <form onSubmit={handleShippingSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                          {/* First Name */}
                          <div>
                            <label htmlFor="shipping-first-name" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
                              First Name *
                            </label>
                            <input
                              id="shipping-first-name"
                              type="text"
                              value={shippingFirstName}
                              onChange={(e) => setShippingFirstName(e.target.value)}
                              className={`block w-full rounded-lg border bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${shippingErrors.shippingFirstName ? 'border-red-500' : 'border-[var(--primary-light)]'}`}
                            />
                            {shippingErrors.shippingFirstName && (
                              <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingFirstName}</p>
                            )}
                          </div>

                          {/* Last Name */}
                          <div>
                            <label htmlFor="shipping-last-name" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
                              Last Name *
                            </label>
                            <input
                              id="shipping-last-name"
                              type="text"
                              value={shippingLastName}
                              onChange={(e) => setShippingLastName(e.target.value)}
                              className={`block w-full rounded-lg border bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${shippingErrors.shippingLastName ? 'border-red-500' : 'border-[var(--primary-light)]'}`}
                            />
                            {shippingErrors.shippingLastName && (
                              <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingLastName}</p>
                            )}
                          </div>

                          {/* Email */}
                          <div>
                            <label htmlFor="shipping-email" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
                              Email Address *
                            </label>
                            <input
                              id="shipping-email"
                              type="email"
                              value={shippingEmail}
                              onChange={(e) => setShippingEmail(e.target.value)}
                              className={`block w-full rounded-lg border bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${shippingErrors.shippingEmail ? 'border-red-500' : 'border-[var(--primary-light)]'}`}
                            />
                            {shippingErrors.shippingEmail && (
                              <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingEmail}</p>
                            )}
                          </div>

                          {/* Phone */}
                          <div>
                            <label htmlFor="shipping-phone" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
                              Phone Number *
                            </label>
                            <input
                              id="shipping-phone"
                              type="tel"
                              value={shippingPhone}
                              onChange={(e) => setShippingPhone(e.target.value)}
                              className={`block w-full rounded-lg border bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${shippingErrors.shippingPhone ? 'border-red-500' : 'border-[var(--primary-light)]'}`}
                            />
                            {shippingErrors.shippingPhone && (
                              <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingPhone}</p>
                            )}
                          </div>

                          {/* Street Address */}
                          <div className="md:col-span-2">
                            <label htmlFor="shipping-street" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
                              Street Address *
                            </label>
                            <input
                              id="shipping-street"
                              type="text"
                              value={shippingStreet}
                              onChange={(e) => setShippingStreet(e.target.value)}
                              className={`block w-full rounded-lg border bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${shippingErrors.shippingStreet ? 'border-red-500' : 'border-[var(--primary-light)]'}`}
                            />
                            {shippingErrors.shippingStreet && (
                              <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingStreet}</p>
                            )}
                          </div>

                          {/* Country */}
                          <div>
                            <label htmlFor="shipping-country" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
                              Country *
                            </label>
                            <select
                              id="shipping-country"
                              value={shippingCountry}
                              onChange={(e) => handleCountryChange(e.target.value)}
                              className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]"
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
                            <label htmlFor="shipping-state" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
                              State / Province *
                            </label>
                            <select
                              id="shipping-state"
                              value={shippingState}
                              onChange={(e) => handleStateChange(e.target.value)}
                              disabled={!shippingCountry || loadingStates}
                              className={`block w-full rounded-lg border bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${shippingErrors.shippingState ? 'border-red-500' : 'border-[var(--primary-light)]'}`}
                            >
                              <option value="">{loadingStates ? 'Loading...' : 'Select State'}</option>
                              {states.map((state: any) => (
                                <option key={state.id} value={state.id.toString()}>
                                  {state.name}
                                </option>
                              ))}
                            </select>
                            {shippingErrors.shippingState && (
                              <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingState}</p>
                            )}
                          </div>

                          {/* City */}
                          <div>
                            <label htmlFor="shipping-city" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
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
                              className={`block w-full rounded-lg border bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${shippingErrors.shippingCity ? 'border-red-500' : 'border-[var(--primary-light)]'}`}
                            >
                              <option value="">{loadingCities ? 'Loading...' : 'Select City'}</option>
                              {cities.map((city: any) => (
                                <option key={city.id} value={city.id.toString()}>
                                  {city.name}
                                </option>
                              ))}
                            </select>
                            {shippingErrors.shippingCity && (
                              <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingCity}</p>
                            )}
                          </div>

                          {/* ZIP/Postal Code */}
                          <div>
                            <label htmlFor="shipping-zip" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
                              ZIP / Postal Code *
                            </label>
                            <input
                              id="shipping-zip"
                              type="text"
                              value={shippingZip}
                              onChange={(e) => setShippingZip(e.target.value)}
                              className={`block w-full rounded-lg border bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${shippingErrors.shippingZip ? 'border-red-500' : 'border-[var(--primary-light)]'}`}
                            />
                            {shippingErrors.shippingZip && (
                              <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingZip}</p>
                            )}
                          </div>
                        </div>

                        {/* Shipping Methods */}
                        <div>
                          <h3 className="mb-5 font-serif text-2xl leading-tight text-gray-900">Shipping Method</h3>

                          <div className="space-y-4">
                            {shippingMethods.length > 0 ? (
                              shippingMethods.map((method) => {
                                const shippingCost = method.type === 'free_shipping' && cartSummary.subtotal >= (method.min_order_amount || 0)
                                  ? 0
                                  : method.cost + (method.handling_fee || 0);

                                return (
                                  <div key={method.id} className={`relative cursor-pointer rounded-lg border p-5 transition-colors ${selectedShippingId === method.id ? 'border-[var(--primary)] bg-[#FFFAFA]' : 'border-[var(--primary-light)] bg-white hover:border-[var(--primary)]'
                                    }`}>
                                    <div className="flex items-center">
                                      <input
                                        id={`shipping-${method.id}`}
                                        name="shipping-method"
                                        type="radio"
                                        checked={selectedShippingId === method.id}
                                        onChange={() => setSelectedShippingId(method.id)}
                                        className="h-5 w-5 text-[var(--primary)] focus:ring-[var(--primary)]0 border-[var(--primary)]"
                                      />
                                      <label htmlFor={`shipping-${method.id}`} className="ml-4 flex-1 cursor-pointer">
                                        <div className="flex justify-between items-start">
                                          <div>
                                            <span className="block font-medium text-gray-900">{method.name}</span>
                                            <span className="block text-sm text-gray-600">
                                              {method.description || (method.delivery_time ? `Delivery in ${method.delivery_time}` : 'Standard delivery')}
                                            </span>
                                            {method.min_order_amount > 0 && (
                                              <span className="block text-xs text-gray-500 mt-1">
                                                {method.type === 'free_shipping'
                                                  ? `Free shipping on orders over $${method.min_order_amount}`
                                                  : `Minimum order: $${method.min_order_amount}`}
                                              </span>
                                            )}
                                          </div>
                                          <span className="font-semibold text-[var(--primary)]">
                                            {shippingCost === 0 ? 'Free' : formatCurrency(shippingCost, storeSettings as any, currencies as any)}
                                          </span>
                                        </div>
                                      </label>
                                    </div>
                                  </div>
                                );
                              })
                            ) : (
                              <div className="text-center py-8 text-gray-500">
                                No shipping methods available
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Order Notes */}
                        <div>
                          <label htmlFor="order-notes" className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-gray-400">
                            Order Notes (Optional)
                          </label>
                          <textarea
                            id="order-notes"
                            rows={4}
                            value={orderNotes}
                            onChange={(e) => setOrderNotes(e.target.value)}
                            placeholder="Special instructions for delivery or any other notes"
                            className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]"
                          />
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="rounded-lg !bg-[var(--primary)] px-8 py-4 text-sm font-bold uppercase tracking-[0.16em] text-white transition-colors hover:!bg-[var(--primary)]"
                          >
                            Review Order
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Review Step */}
                  {currentStep === 'review' && (
                    <div className="rounded-2xl border border-[var(--primary-light)] bg-white p-6 shadow-lg sm:p-8">
                      <div className="mb-8">
                        <h2 className="mb-3 font-serif text-3xl leading-tight text-gray-900">Review Your Order</h2>
                        <p className="text-gray-600">
                          Please review your order details before placing your order.
                        </p>
                      </div>

                      <div className="space-y-8">
                        {/* Order Items */}
                        <div>
                          <h3 className="mb-5 font-serif text-2xl leading-tight text-gray-900">Order Items</h3>

                          <div className="space-y-4">
                            {cartItems.map((item) => {
                              const itemPrice = item.sale_price || item.price;
                              const itemTotal = itemPrice * item.quantity;

                              return (
                                <div key={item.id} className="flex items-center gap-4 rounded-lg border border-[var(--primary-light)] bg-white p-4">
                                  <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-stone-50 p-2">
                                    <img
                                      className="max-h-full max-w-full object-contain"
                                      src={item.cover_image ? getImageUrl(item.cover_image) : `https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=64&h=64&fit=crop&crop=center`}
                                      alt={item.name}
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=64&h=64&fit=crop&crop=center`;
                                      }}
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <div className="font-medium text-gray-900">{item.name}</div>
                                    {renderVariants(item.variants)}
                                    <div className="text-sm text-gray-600">Qty: {item.quantity}</div>
                                  </div>
                                  <div className="font-semibold text-[var(--primary)]">
                                    {formatCurrency(itemTotal, storeSettings as any, currencies as any)}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Shipping Information */}
                        <div>
                          <h3 className="mb-5 font-serif text-2xl leading-tight text-gray-900">Shipping Information</h3>

                          <div className="rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] p-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <p className="text-sm font-medium text-gray-500 mb-2">Contact Information</p>
                                <p className="text-gray-900">{shippingFirstName} {shippingLastName}</p>
                                <p className="text-gray-900">{shippingEmail}</p>
                                <p className="text-gray-900">{shippingPhone}</p>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-500 mb-2">Shipping Address</p>
                                <p className="text-gray-900">{shippingStreet}</p>
                                <p className="text-gray-900">{selectedCityName}, {selectedStateName} {shippingZip}</p>
                                <p className="text-gray-900">{selectedCountryName}</p>
                              </div>
                            </div>
                            <div className="mt-6 border-t border-[var(--primary-light)] pt-6">
                              <p className="text-sm font-medium text-gray-500 mb-2">Shipping Method</p>
                              <p className="text-gray-900">
                                {selectedShipping ? `${selectedShipping.name} (${selectedShipping.delivery_time || 'Standard delivery'})` : 'No shipping method selected'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Order Notes */}
                        {orderNotes && (
                          <div>
                            <h3 className="mb-5 font-serif text-2xl leading-tight text-gray-900">Order Notes</h3>

                            <div className="rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] p-5">
                              <p className="text-gray-900">{orderNotes}</p>
                            </div>
                          </div>
                        )}

                        <div className="flex justify-between">
                          <button
                            type="button"
                            onClick={() => setCurrentStep('shipping')}
                            className="rounded-lg border border-[var(--primary-light)] px-6 py-3 text-sm font-semibold text-[var(--primary)] transition-colors hover:border-[var(--primary)]"
                          >
                            Back to Shipping
                          </button>
                          <button
                            type="button"
                            onClick={() => setCurrentStep('payment')}
                            className="rounded-lg !bg-[var(--primary)] px-8 py-4 text-sm font-bold uppercase tracking-[0.16em] text-white transition-colors hover:!bg-[var(--primary)]"
                          >
                            Continue to Payment
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Payment Step */}
                  {currentStep === 'payment' && (
                    <div className="rounded-2xl border border-[var(--primary-light)] bg-white p-6 shadow-lg sm:p-8">
                      <div className="mb-8">
                        <h2 className="mb-3 font-serif text-3xl leading-tight text-gray-900">Payment Information</h2>
                        <p className="text-gray-600">
                          Choose your payment method and enter your billing details.
                        </p>
                      </div>

                      <div className="space-y-8">
                        {/* Billing Address */}
                        <div>
                          <h3 className="text-xl font-medium text-gray-900 mb-6">Billing Address</h3>

                          <div className="flex items-center mb-6">
                            <input
                              id="same-as-shipping"
                              type="checkbox"
                              checked={sameAsShipping}
                              onChange={(e) => setSameAsShipping(e.target.checked)}
                              className="h-5 w-5 text-[var(--primary)] focus:ring-[var(--primary)]0 border-[var(--primary)] rounded"
                            />
                            <label htmlFor="same-as-shipping" className="ml-3 block text-gray-900 font-medium">
                              Same as shipping address
                            </label>
                          </div>

                          {!sameAsShipping && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                                <input type="text" value={billingFirstName} onChange={(e) => setBillingFirstName(e.target.value)} className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]" />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                                <input type="text" value={billingLastName} onChange={(e) => setBillingLastName(e.target.value)} className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]" />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                                <input type="email" value={billingEmail} onChange={(e) => setBillingEmail(e.target.value)} className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]" />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                                <input type="tel" value={billingPhone} onChange={(e) => setBillingPhone(e.target.value)} className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]" />
                              </div>
                              <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Street Address *</label>
                                <input type="text" value={billingStreet} onChange={(e) => setBillingStreet(e.target.value)} className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]" />
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                                <select value={billingCountry} onChange={(e) => handleBillingCountryChange(e.target.value)} className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]">
                                  <option value="">Select Country</option>
                                  {countries?.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                                <select value={billingState} onChange={(e) => handleBillingStateChange(e.target.value)} disabled={!billingCountry || loadingBillingStates} className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]">
                                  <option value="">{loadingBillingStates ? 'Loading...' : 'Select State'}</option>
                                  {billingStates.map((s: any) => <option key={s.id} value={s.id.toString()}>{s.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                                <select value={billingCity} onChange={(e) => { const c = billingCities.find((x: any) => x.id.toString() === e.target.value); setSelectedBillingCityName(c?.name || ''); setBillingCity(e.target.value); }} disabled={!billingState || loadingBillingCities} className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]">
                                  <option value="">{loadingBillingCities ? 'Loading...' : 'Select City'}</option>
                                  {billingCities.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code *</label>
                                <input type="text" value={billingZip} onChange={(e) => setBillingZip(e.target.value)} className="block w-full rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)]" />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Payment Methods */}
                        <div>
                          <h3 className="text-xl font-medium text-gray-900 mb-6">Payment Method</h3>

                          <div className="space-y-4">
                            {/* Cash on Delivery - Only show if enabled */}
                            {enabledPaymentMethods.cod && (
                              <div className={`relative cursor-pointer rounded-lg border p-5 transition-colors ${paymentMethod === 'cod' ? 'border-[var(--primary)] bg-[#FFFAFA]' : 'border-[var(--primary-light)] bg-white hover:border-[var(--primary)]'
                                }`}>
                                <div className="flex items-center">
                                  <input
                                    id="payment-cod"
                                    name="payment-method"
                                    type="radio"
                                    checked={paymentMethod === 'cod'}
                                    onChange={() => setPaymentMethod('cod')}
                                    className="h-5 w-5 text-[var(--primary)] focus:ring-[var(--primary)]0 border-[var(--primary)]"
                                  />
                                  <label htmlFor="payment-cod" className="ml-4 flex-1 cursor-pointer">
                                    <span className="block font-medium text-gray-900">Cash on Delivery</span>
                                    <span className="block text-sm text-gray-600">Pay when your order is delivered</span>
                                  </label>
                                </div>
                              </div>
                            )}

                            {/* WhatsApp Payment Option - Only show if enabled */}
                            {enabledPaymentMethods.whatsapp && (
                              <div className={`relative cursor-pointer rounded-lg border p-5 transition-colors ${paymentMethod === 'whatsapp' ? 'border-[var(--primary)] bg-[#FFFAFA]' : 'border-[var(--primary-light)] bg-white hover:border-[var(--primary)]'
                                }`}>
                                <div className="flex items-center">
                                  <input
                                    id="payment-whatsapp"
                                    name="payment-method"
                                    type="radio"
                                    checked={paymentMethod === 'whatsapp'}
                                    onChange={() => setPaymentMethod('whatsapp')}
                                    className="h-5 w-5 text-[var(--primary)] focus:ring-[var(--primary)]0 border-[var(--primary)]"
                                  />
                                  <label htmlFor="payment-whatsapp" className="ml-4 flex-1 cursor-pointer">
                                    <span className="block font-medium text-gray-900">WhatsApp</span>
                                    <span className="block text-sm text-gray-600">Complete payment via WhatsApp</span>
                                  </label>
                                </div>
                              </div>
                            )}

                            {/* Telegram Payment Option - Only show if enabled */}
                            {enabledPaymentMethods.telegram && (
                              <div className={`relative cursor-pointer rounded-lg border p-5 transition-colors ${paymentMethod === 'telegram' ? 'border-[var(--primary)] bg-[#FFFAFA]' : 'border-[var(--primary-light)] bg-white hover:border-[var(--primary)]'
                                }`}>
                                <div className="flex items-center">
                                  <input
                                    id="payment-telegram"
                                    name="payment-method"
                                    type="radio"
                                    checked={paymentMethod === 'telegram'}
                                    onChange={() => setPaymentMethod('telegram')}
                                    className="h-5 w-5 text-[var(--primary)] focus:ring-[var(--primary)]0 border-[var(--primary)]"
                                  />
                                  <label htmlFor="payment-telegram" className="ml-4 flex-1 cursor-pointer">
                                    <span className="block font-medium text-gray-900">Telegram</span>
                                    <span className="block text-sm text-gray-600">Complete payment via Telegram</span>
                                  </label>
                                </div>
                              </div>
                            )}

                            {/* Dynamic Payment Methods */}
                            {Object.entries(enabledPaymentMethods).filter(([method]) => !['whatsapp', 'telegram', 'cod'].includes(method)).map(([method, config]: [string, any]) => {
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
                                <div key={method} className={`relative cursor-pointer rounded-lg border transition-colors ${paymentMethod === method ? 'border-[var(--primary)] bg-[#FFFAFA]' : 'border-[var(--primary-light)] bg-white hover:border-[var(--primary)]'
                                  }`}>
                                  <div className="flex items-center p-5">
                                    <input
                                      id={`payment-${method}`}
                                      name="payment-method"
                                      type="radio"
                                      checked={paymentMethod === method}
                                      onChange={() => setPaymentMethod(method)}
                                      className="h-5 w-5 text-[var(--primary)] focus:ring-[var(--primary)]0 border-[var(--primary)]"
                                    />
                                    <label htmlFor={`payment-${method}`} className="ml-4 flex-1 cursor-pointer">
                                      <span className="block font-medium text-gray-900">
                                        {methodNames[method] || method.charAt(0).toUpperCase() + method.slice(1)}
                                      </span>
                                      <span className="block text-sm text-gray-600">
                                        {method === 'bank' ? 'Transfer payment to our bank account' : `Pay securely with ${methodNames[method] || method}`}
                                      </span>
                                    </label>
                                  </div>

                                  {/* Bank Transfer Details */}
                                  {method === 'bank' && paymentMethod === 'bank' && config.details && (
                                    <div className="mx-5 mb-5 rounded-lg border border-[var(--primary-light)] bg-white p-4">
                                      <h4 className="mb-2 text-sm font-semibold text-gray-900">Bank Transfer Details</h4>
                                      <div className="mb-4 whitespace-pre-line text-sm text-gray-600">
                                        {config.details}
                                      </div>
                                      {/* File Upload for Bank Transfer */}
                                      <div className="mt-4 border-t border-[var(--primary-light)] pt-4">
                                        <label htmlFor="bank-transfer-file" className="mb-2 block text-sm font-semibold text-gray-900">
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
                                                setPaymentErrors(prev => ({ ...prev, bankTransferFile: '' }));
                                              }
                                            }
                                          }}
                                          className={`block w-full cursor-pointer rounded-lg border bg-white p-2.5 text-sm text-gray-900 focus:outline-none ${paymentErrors.bankTransferFile ? 'border-red-500' : 'border-[var(--primary-light)]'}`}
                                        />
                                        {paymentErrors.bankTransferFile && (
                                          <p className="mt-1 text-sm text-red-600">{paymentErrors.bankTransferFile}</p>
                                        )}
                                        {bankTransferFile && (
                                          <p className="mt-1 text-sm text-[var(--primary)]">{bankTransferFile.name} selected</p>
                                        )}
                                        <p className="mt-1.5 text-xs text-gray-500">
                                          Please upload a screenshot or photo of your payment receipt (JPG, PNG, or PDF)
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
                            <h3 className="text-xl font-medium text-gray-900 mb-6">WhatsApp Details</h3>

                            <div>
                              <label htmlFor="whatsapp-number" className="block text-sm font-medium text-gray-900 mb-3">
                                WhatsApp Number *
                              </label>
                              <input
                                id="whatsapp-number"
                                type="tel"
                                value={whatsappNumber}
                                onChange={handleWhatsAppNumberChange}
                                placeholder="+1234567890"
                                className={`block w-full rounded-lg border bg-[#FFFAFA] px-4 py-3.5 text-sm text-gray-900 outline-none transition-colors focus:border-[var(--primary)] focus:bg-white focus:ring-2 focus:ring-[var(--primary)] ${paymentErrors.whatsappNumber ? 'border-red-500' : 'border-[var(--primary-light)]'}`}
                              />
                              {paymentErrors.whatsappNumber && (
                                <p className="mt-2 text-sm text-red-600">{paymentErrors.whatsappNumber}</p>
                              )}
                              <p className="mt-2 text-sm text-gray-600">
                                Enter your WhatsApp number with country code (e.g., +1234567890)
                              </p>
                            </div>
                          </div>
                        )}

                        {/* General Payment Errors */}
                        {paymentErrors.general && (
                          <div>
                            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                              {paymentErrors.general}
                            </div>
                          </div>
                        )}

                        <div className="flex justify-between">
                          <button
                            type="button"
                            onClick={() => setCurrentStep('review')}
                            className="rounded-lg border border-[var(--primary-light)] px-6 py-3 text-sm font-semibold text-[var(--primary)] transition-colors hover:border-[var(--primary)]"
                          >
                            Back to Review
                          </button>
                          <button
                            type="button"
                            onClick={handlePlaceOrder}
                            className="flex items-center gap-2 rounded-lg !bg-[var(--primary)] px-8 py-4 text-sm font-bold uppercase tracking-[0.16em] text-white transition-colors hover:!bg-[var(--primary)]"
                          >
                            <Sparkles className="h-5 w-5" />
                            Place Order
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Order Summary */}
                <div>
                  <div className="sticky top-6 rounded-2xl border border-[var(--primary-light)] bg-white p-6 shadow-lg sm:p-7">
                    <h2 className="font-serif text-3xl leading-tight text-gray-900">Order Summary</h2>

                    {/* Order Items */}
                    <div className="my-7 border-b border-[var(--primary-light)] pb-7">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <h3 className="text-sm font-bold text-gray-900">Order Items</h3>
                        <span className="text-xs font-semibold text-gray-500">
                          {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
                        </span>
                      </div>

                      <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
                        {cartItems.map((item) => {
                          const itemPrice = parseFloat(String(item.sale_price || item.price || 0));
                          const originalPrice = parseFloat(String(item.price || itemPrice));
                          const itemTotal = itemPrice * item.quantity;

                          return (
                            <div key={item.id} className="rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] p-3">
                              <div className="flex gap-3">
                                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1.5">
                                  <img
                                    src={item.cover_image ? getImageUrl(item.cover_image) : `https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=80&h=80&fit=crop&crop=center`}
                                    alt={item.name}
                                    className="max-h-full max-w-full object-contain"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=80&h=80&fit=crop&crop=center`;
                                    }}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <h3 className="line-clamp-2 text-sm font-semibold text-gray-900">{item.name}</h3>
                                  {renderVariants(item.variants, true)}
                                  <div className="mt-2 flex flex-wrap items-end justify-between gap-2 text-xs">
                                    <p className="text-gray-500">
                                      Qty: <span className="font-semibold text-gray-900">{item.quantity}</span>
                                      <span className="mx-1.5 text-[var(--primary-light)]">•</span>
                                      <span className="font-semibold text-gray-900">{formatCurrency(itemPrice, storeSettings as any, currencies as any)}</span>
                                      {originalPrice > itemPrice && (
                                        <span className="ml-1.5 text-gray-400 line-through">
                                          {formatCurrency(originalPrice, storeSettings as any, currencies as any)}
                                        </span>
                                      )}
                                    </p>
                                    <span className="font-bold text-[var(--primary)]">
                                      {formatCurrency(itemTotal, storeSettings as any, currencies as any)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Coupon Code */}
                    <div className="mb-7">
                      <div className="flex flex-col space-y-3">
                        <label htmlFor="coupon" className="text-sm font-semibold text-gray-900">Coupon Code</label>
                        <div className="flex">
                          <input
                            type="text"
                            id="coupon"
                            name="coupon"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            placeholder="Enter coupon code"
                            className="min-w-0 flex-1 rounded-l-lg border border-r-0 border-[var(--primary-light)] bg-[#FFFAFA] px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-[var(--primary)]"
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
                                    setCouponDiscount(data.discount);
                                    alert(data.message);
                                  } else {
                                    alert(data.message);
                                  }
                                } catch (error) {
                                  alert('Error validating coupon. Please try again.');
                                }
                              } else {
                                alert('Please enter a coupon code');
                              }
                            }}
                            className={`rounded-r-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors ${couponApplied ? 'bg-gray-900 hover:bg-gray-800' : 'bg-[var(--primary)] hover:bg-[var(--primary)]'}`}
                          >
                            {couponApplied ? 'Remove' : 'Apply'}
                          </button>
                        </div>
                        {couponApplied && (
                          <p className="text-sm text-[var(--primary)]">Coupon applied successfully.</p>
                        )}
                      </div>
                    </div>

                    {/* Price Summary */}
                    <div className="space-y-4">
                      <div className="flex justify-between text-sm text-gray-500">
                        <p>Subtotal</p>
                        <p>{formatCurrency(updatedCartSummary.subtotal, storeSettings, currencies)}</p>
                      </div>

                      {updatedCartSummary.discount > 0 && (
                        <div className="flex justify-between text-sm text-[var(--primary)]">
                          <p>Discount</p>
                          <p>-{formatCurrency(updatedCartSummary.discount, storeSettings, currencies)}</p>
                        </div>
                      )}

                      <div className="flex justify-between text-sm text-gray-500">
                        <p>Shipping</p>
                        <p>{selectedShippingId ? formatCurrency(updatedCartSummary.shipping, storeSettings, currencies) : 'Select method'}</p>
                      </div>

                      <div className="flex justify-between text-sm text-gray-500">
                        <p>Tax</p>
                        <p>{formatCurrency(updatedCartSummary.tax, storeSettings, currencies)}</p>
                      </div>

                      <div className="flex justify-between border-t border-[var(--primary-light)] pt-4 text-lg font-semibold text-gray-900">
                        <p>Total</p>
                        <p>{formatCurrency(updatedCartSummary.total, storeSettings, currencies)}</p>
                      </div>
                    </div>

                    {/* Secure Checkout */}
                    <div className="mt-8 flex items-center justify-center">
                      <Lock className="mr-2 h-4 w-4 text-[var(--primary)]" />
                      <p className="text-xs font-medium text-gray-500">Secure Checkout</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </StoreLayout>
    </>
  );
}
