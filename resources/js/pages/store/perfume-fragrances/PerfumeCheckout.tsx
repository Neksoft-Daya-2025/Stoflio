import React, { useState, useEffect } from 'react';
import { Head, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link } from '@inertiajs/react';
import { Check, Lock, MapPin, CreditCard, Package, ShoppingCart } from 'lucide-react';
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

interface PerfumeCheckoutProps {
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

function PerfumeCheckout({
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
}: PerfumeCheckoutProps) {
  const { props } = usePage();
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

  const storeSlug = store.slug || 'demo';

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
      country: ''
    }
  };

  // Checkout steps
  const steps = [
    { id: 'shipping', name: 'Delivery', icon: Package },
    { id: 'review', name: 'Review', icon: ShoppingCart },
    { id: 'payment', name: 'Payment', icon: CreditCard },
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
      } catch { setBillingStates([]); }
      finally { setLoadingBillingStates(false); }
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
      } catch { setBillingCities([]); }
      finally { setLoadingBillingCities(false); }
    }
  };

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

  // Handle WhatsApp number validation
  const handleWhatsAppNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setWhatsappNumber(value);

    if (paymentErrors.whatsappNumber) {
      setPaymentErrors(prev => ({ ...prev, whatsappNumber: '' }));
    }

    if (value && paymentMethod === 'whatsapp') {
      const phoneRegex = /^[+]?[0-9]{10,15}$/;
      if (!phoneRegex.test(value.replace(/\s+/g, ''))) {
        setPaymentErrors(prev => ({ ...prev, whatsappNumber: 'Please enter a valid WhatsApp number' }));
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
  const selectedShipping = shippingMethods.find(method => method.id === selectedShippingId);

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


  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';
  const stepIndex = steps.findIndex((s) => s.id === currentStep);

  const inputClass = 'w-full rounded-sm border border-[var(--primary)]/20 bg-[#F5EDE6] px-4 py-3 text-sm text-[#1A1A1A] outline-none transition-colors duration-300 placeholder:text-gray-400 focus:border-[var(--primary)] focus:bg-white';
  const labelClass = 'mb-2 block text-xs font-bold uppercase tracking-[0.12em] text-[#1A1A1A]';
  const primaryBtn = 'inline-flex items-center justify-center rounded-sm border border-[var(--primary)] !bg-[var(--primary)] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-white transition-all duration-500 hover:!bg-transparent hover:text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-50';
  const secondaryBtn = 'inline-flex items-center justify-center rounded-sm border border-[var(--primary)] bg-transparent px-6 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-[var(--primary)] transition-all duration-500 hover:bg-[var(--primary)] hover:text-white';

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
        theme="perfume-fragrances"
      >
        <main className="min-h-screen bg-white" style={{ '--primary': primaryColor } as any}>

          {/* Breadcrumb */}
          <section className="border-b border-[var(--primary)]/10 bg-[#F5EDE6] py-4">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
                  <Link href={generateStoreUrl('store.home', store)} className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap">Home</Link>
                  <span className="mx-3 text-gray-400 shrink-0">/</span>
                  <Link href={generateStoreUrl('store.cart', store)} className="text-gray-600 hover:text-[var(--primary)] transition-colors whitespace-nowrap">Cart</Link>
                  <span className="mx-3 text-gray-400 shrink-0">/</span>
                  <span className="text-[var(--primary)] font-medium truncate">Checkout</span>
                </nav>
              </div>
            </div>
          </section>

          {/* Banner */}
          <section className="bg-[var(--primary)] py-16 lg:py-20">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto text-center">
                <h1 className="text-4xl lg:text-5xl font-serif text-[#F5EDE6]">Secure Checkout</h1>
              </div>
            </div>
          </section>

          {/* Step Progress */}
          <section className="border-b border-[var(--primary)]/10 bg-white py-8">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="mx-auto max-w-lg">
                  <div className="flex items-center justify-between mb-3">
                    {steps.map((step, idx) => {
                      const isActive = currentStep === step.id;
                      const isCompleted = stepIndex > idx;
                      return (
                        <div key={step.id} className="flex flex-1 items-center last:flex-none">
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border text-xs font-bold transition-colors duration-300 ${isCompleted ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : isActive ? 'border-[var(--primary)] bg-[var(--primary)] text-white' : 'border-[var(--primary)]/20 bg-[#F5EDE6] text-gray-400'}`}>
                            {isCompleted ? <Check className="h-4 w-4" /> : idx + 1}
                          </div>
                          {idx < steps.length - 1 && (
                            <div className={`mx-3 h-px flex-1 transition-colors duration-300 ${isCompleted ? 'bg-[var(--primary)]' : 'bg-[var(--primary)]/15'}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between">
                    {steps.map((step) => (
                      <span key={step.id} className={`text-[10px] font-bold uppercase tracking-[0.15em] ${currentStep === step.id ? 'text-[var(--primary)]' : 'text-gray-400'}`}>
                        {step.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Main Content */}
          <section className="bg-white py-14">
            <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
              <div className="max-w-[1400px] mx-auto">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">

                  {/* Left — Steps */}
                  <div>

                    {/* STEP 1 — Shipping */}
                    {currentStep === 'shipping' && (
                      <div className="space-y-6">
                        <div className="flex items-center gap-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-[var(--primary)]">
                            <MapPin className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <h2 className="font-serif text-2xl text-[#1A1A1A]">Delivery Information</h2>
                            <p className="text-xs font-light text-gray-400 mt-0.5">Where should we deliver your order?</p>
                          </div>
                        </div>

                        <form onSubmit={handleShippingSubmit} className="rounded-sm border border-[var(--primary)]/20 bg-white p-6 space-y-5">
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                              <label htmlFor="s-fname" className={labelClass}>First Name *</label>
                              <input id="s-fname" type="text" value={shippingFirstName} onChange={(e) => setShippingFirstName(e.target.value)} className={`${inputClass} ${shippingErrors.shippingFirstName ? '!border-red-400' : ''}`} />
                              {shippingErrors.shippingFirstName && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingFirstName}</p>}
                            </div>
                            <div>
                              <label htmlFor="s-lname" className={labelClass}>Last Name *</label>
                              <input id="s-lname" type="text" value={shippingLastName} onChange={(e) => setShippingLastName(e.target.value)} className={`${inputClass} ${shippingErrors.shippingLastName ? '!border-red-400' : ''}`} />
                              {shippingErrors.shippingLastName && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingLastName}</p>}
                            </div>
                            <div>
                              <label htmlFor="s-email" className={labelClass}>Email Address *</label>
                              <input id="s-email" type="email" value={shippingEmail} onChange={(e) => setShippingEmail(e.target.value)} className={`${inputClass} ${shippingErrors.shippingEmail ? '!border-red-400' : ''}`} />
                              {shippingErrors.shippingEmail && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingEmail}</p>}
                            </div>
                            <div>
                              <label htmlFor="s-phone" className={labelClass}>Phone Number *</label>
                              <input id="s-phone" type="tel" value={shippingPhone} onChange={(e) => setShippingPhone(e.target.value)} className={`${inputClass} ${shippingErrors.shippingPhone ? '!border-red-400' : ''}`} />
                              {shippingErrors.shippingPhone && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingPhone}</p>}
                            </div>
                            <div className="md:col-span-2">
                              <label htmlFor="s-street" className={labelClass}>Street Address *</label>
                              <input id="s-street" type="text" value={shippingStreet} onChange={(e) => setShippingStreet(e.target.value)} className={`${inputClass} ${shippingErrors.shippingStreet ? '!border-red-400' : ''}`} />
                              {shippingErrors.shippingStreet && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingStreet}</p>}
                            </div>
                            <div>
                              <label htmlFor="s-country" className={labelClass}>Country *</label>
                              <select id="s-country" value={shippingCountry} onChange={(e) => handleShippingCountryChange(e.target.value)} className={inputClass}>
                                <option value="">Select Country</option>
                                {countries?.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                              </select>
                            </div>
                            <div>
                              <label htmlFor="s-state" className={labelClass}>State / Province *</label>
                              <select id="s-state" value={shippingState} onChange={(e) => handleShippingStateChange(e.target.value)} disabled={!shippingCountry || loadingStates} className={`${inputClass} ${shippingErrors.shippingState ? '!border-red-400' : ''}`}>
                                <option value="">{loadingStates ? 'Loading...' : 'Select State'}</option>
                                {states.map((s: any) => <option key={s.id} value={s.id.toString()}>{s.name}</option>)}
                              </select>
                              {shippingErrors.shippingState && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingState}</p>}
                            </div>
                            <div>
                              <label htmlFor="s-city" className={labelClass}>City *</label>
                              <select id="s-city" value={shippingCity} onChange={(e) => { const c = cities.find((x: any) => x.id.toString() === e.target.value); setSelectedCityName(c?.name || ''); setShippingCity(e.target.value); }} disabled={!shippingState || loadingCities} className={`${inputClass} ${shippingErrors.shippingCity ? '!border-red-400' : ''}`}>
                                <option value="">{loadingCities ? 'Loading...' : 'Select City'}</option>
                                {cities.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                              </select>
                              {shippingErrors.shippingCity && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingCity}</p>}
                            </div>
                            <div>
                              <label htmlFor="s-zip" className={labelClass}>ZIP / Postal Code *</label>
                              <input id="s-zip" type="text" value={shippingZip} onChange={(e) => setShippingZip(e.target.value)} className={`${inputClass} ${shippingErrors.shippingZip ? '!border-red-400' : ''}`} />
                              {shippingErrors.shippingZip && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingZip}</p>}
                            </div>
                          </div>

                          {/* Shipping Methods */}
                          <div className="border-t border-[var(--primary)]/10 pt-5">
                            <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-[#1A1A1A] mb-4">Delivery Method</h3>
                            <div className="space-y-3">
                              {shippingMethods.length > 0 ? shippingMethods.map((method) => {
                                const cost = method.type === 'free_shipping' && cartSummary.subtotal >= (method.min_order_amount || 0) ? 0 : method.cost + (method.handling_fee || 0);
                                return (
                                  <label key={method.id} className={`flex cursor-pointer items-center gap-4 rounded-sm border p-4 transition-colors duration-300 ${selectedShippingId === method.id ? 'border-[var(--primary)] bg-[#F5EDE6]' : 'border-[var(--primary)]/15 bg-white hover:border-[var(--primary)]/40'}`}>
                                    <input type="radio" name="shipping-method" checked={selectedShippingId === method.id} onChange={() => setSelectedShippingId(method.id)} className="h-4 w-4 accent-[var(--primary)]" />
                                    <div className="flex-1">
                                      <span className="block text-sm font-medium text-[#1A1A1A]">{method.name}</span>
                                      <span className="block text-xs font-light text-gray-400">{method.description || (method.delivery_time ? `Delivery in ${method.delivery_time}` : 'Standard delivery')}</span>
                                    </div>
                                    <span className="text-sm font-semibold text-[var(--primary)]">{cost === 0 ? 'Free' : formatCurrency(cost as any, storeSettings as any, currencies as any)}</span>
                                  </label>
                                );
                              }) : <p className="text-sm text-gray-400">No shipping methods available.</p>}
                            </div>
                          </div>

                          {/* Order Notes */}
                          <div className="border-t border-[var(--primary)]/10 pt-5">
                            <label htmlFor="order-notes" className={labelClass}>Special Instructions (Optional)</label>
                            <textarea id="order-notes" rows={3} value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)} placeholder="Any special delivery instructions..." className={inputClass} />
                          </div>

                          <div className="flex justify-end pt-2">
                            <button type="submit" className={primaryBtn}>
                              Review Order
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* STEP 2 — Review */}
                    {currentStep === 'review' && (
                      <div className="space-y-6">
                        <div className="flex items-center gap-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-[var(--primary)]">
                            <ShoppingCart className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <h2 className="font-serif text-2xl text-[#1A1A1A]">Review Your Order</h2>
                            <p className="text-xs font-light text-gray-400 mt-0.5">Confirm your items and delivery details</p>
                          </div>
                        </div>

                        {/* Order Items */}
                        <div className="rounded-sm border border-[var(--primary)]/20 bg-white p-6">
                          <div className="space-y-4">
                            {cartItems.map((item) => {
                              const itemPrice = item.sale_price || item.price;
                              return (
                                <div key={item.id} className="flex items-center gap-4 border-b border-[var(--primary)]/10 pb-4 last:border-0 last:pb-0">
                                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-sm border border-[var(--primary)]/15 bg-[#F5EDE6]">
                                    <img className="h-full w-full object-cover" src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/64x64/F5EDE6/B5603E?text=${encodeURIComponent(item.name)}`} alt={item.name} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-[#1A1A1A] truncate">{item.name}</p>
                                    {(item as any).variants && Object.keys((item as any).variants).length > 0 && (
                                      <p className="text-xs text-gray-400">{Object.entries((item as any).variants).map(([k, v]) => `${k}: ${v}`).join(', ')}</p>
                                    )}
                                    <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity}</p>
                                  </div>
                                  <p className="text-sm font-semibold text-[var(--primary)] shrink-0">{formatCurrency((parseFloat(String(itemPrice)) * item.quantity) as any, storeSettings as any, currencies as any)}</p>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Delivery Info */}
                        <div className="rounded-sm border border-[var(--primary)]/20 bg-white p-6">
                          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--primary)] mb-2">Contact</p>
                              <p className="text-sm text-[#1A1A1A]">{shippingFirstName} {shippingLastName}</p>
                              <p className="text-sm text-gray-500">{shippingEmail}</p>
                              <p className="text-sm text-gray-500">{shippingPhone}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--primary)] mb-2">Address</p>
                              <p className="text-sm text-[#1A1A1A]">{shippingStreet}</p>
                              <p className="text-sm text-gray-500">{selectedCityName}{selectedStateName ? `, ${selectedStateName}` : ''} {shippingZip}</p>
                              <p className="text-sm text-gray-500">{selectedCountryName}</p>
                            </div>
                            {selectedShipping && (
                              <div className="sm:col-span-2 border-t border-[var(--primary)]/10 pt-4">
                                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--primary)] mb-2">Delivery Method</p>
                                <p className="text-sm text-[#1A1A1A]">{selectedShipping.name}{selectedShipping.delivery_time ? ` — ${selectedShipping.delivery_time}` : ''}</p>
                              </div>
                            )}
                            {orderNotes && (
                              <div className="sm:col-span-2 border-t border-[var(--primary)]/10 pt-4">
                                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--primary)] mb-2">Special Instructions</p>
                                <p className="text-sm text-gray-500">{orderNotes}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <button type="button" onClick={() => setCurrentStep('shipping')} className={secondaryBtn}>Back</button>
                          <button type="button" onClick={() => setCurrentStep('payment')} className={primaryBtn}>Continue to Payment</button>
                        </div>
                      </div>
                    )}

                    {/* STEP 3 — Payment */}
                    {currentStep === 'payment' && (
                      <div className="space-y-6">
                        <div className="flex items-center gap-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-[var(--primary)]">
                            <CreditCard className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <h2 className="font-serif text-2xl text-[#1A1A1A]">Payment</h2>
                            <p className="text-xs font-light text-gray-400 mt-0.5">Choose your payment method</p>
                          </div>
                        </div>

                        <div className="rounded-sm border border-[var(--primary)]/20 bg-white p-6 space-y-6">

                          {/* Billing Address */}
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-[#1A1A1A] mb-4">Billing Address</h3>
                            <label className="flex cursor-pointer items-center gap-3">
                              <input type="checkbox" checked={sameAsShipping} onChange={(e) => setSameAsShipping(e.target.checked)} className="h-4 w-4 accent-[var(--primary)]" />
                              <span className="text-sm text-[#1A1A1A]">Same as delivery address</span>
                            </label>
                            {!sameAsShipping && (
                              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 rounded-sm border border-[var(--primary)]/15 bg-[#F5EDE6]/50 p-4">
                                <div>
                                  <label className={labelClass}>First Name</label>
                                  <input type="text" value={billingFirstName} onChange={(e) => setBillingFirstName(e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                  <label className={labelClass}>Last Name</label>
                                  <input type="text" value={billingLastName} onChange={(e) => setBillingLastName(e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                  <label className={labelClass}>Email</label>
                                  <input type="email" value={billingEmail} onChange={(e) => setBillingEmail(e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                  <label className={labelClass}>Phone</label>
                                  <input type="tel" value={billingPhone} onChange={(e) => setBillingPhone(e.target.value)} className={inputClass} />
                                </div>
                                <div className="md:col-span-2">
                                  <label className={labelClass}>Street Address</label>
                                  <input type="text" value={billingStreet} onChange={(e) => setBillingStreet(e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                  <label className={labelClass}>Country</label>
                                  <select value={billingCountry} onChange={(e) => handleBillingCountryChange(e.target.value)} className={inputClass}>
                                    <option value="">Select Country</option>
                                    {countries?.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                  </select>
                                </div>
                                <div>
                                  <label className={labelClass}>State</label>
                                  <select value={billingState} onChange={(e) => handleBillingStateChange(e.target.value)} disabled={!billingCountry || loadingBillingStates} className={inputClass}>
                                    <option value="">{loadingBillingStates ? 'Loading...' : 'Select State'}</option>
                                    {billingStates.map((s: any) => <option key={s.id} value={s.id.toString()}>{s.name}</option>)}
                                  </select>
                                </div>
                                <div>
                                  <label className={labelClass}>City</label>
                                  <select value={billingCity} onChange={(e) => { const c = billingCities.find((x: any) => x.id.toString() === e.target.value); setSelectedBillingCityName(c?.name || ''); setBillingCity(e.target.value); }} disabled={!billingState || loadingBillingCities} className={inputClass}>
                                    <option value="">{loadingBillingCities ? 'Loading...' : 'Select City'}</option>
                                    {billingCities.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                  </select>
                                </div>
                                <div>
                                  <label className={labelClass}>ZIP Code</label>
                                  <input type="text" value={billingZip} onChange={(e) => setBillingZip(e.target.value)} className={inputClass} />
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Payment Methods */}
                          <div className="border-t border-[var(--primary)]/10 pt-5">
                            <h3 className="text-xs font-bold uppercase tracking-[0.15em] text-[#1A1A1A] mb-4">Payment Method</h3>
                            <div className="space-y-3">
                              {enabledPaymentMethods.cod && (
                                <label className={`flex cursor-pointer items-center gap-4 rounded-sm border p-4 transition-colors duration-300 ${paymentMethod === 'cod' ? 'border-[var(--primary)] bg-[#F5EDE6]' : 'border-[var(--primary)]/15 hover:border-[var(--primary)]/40'}`}>
                                  <input type="radio" name="payment-method" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="h-4 w-4 accent-[var(--primary)]" />
                                  <div>
                                    <span className="block text-sm font-medium text-[#1A1A1A]">Cash on Delivery</span>
                                    <span className="block text-xs font-light text-gray-400">Pay when your order is delivered</span>
                                  </div>
                                </label>
                              )}
                              {enabledPaymentMethods.whatsapp && (
                                <label className={`flex cursor-pointer items-center gap-4 rounded-sm border p-4 transition-colors duration-300 ${paymentMethod === 'whatsapp' ? 'border-[var(--primary)] bg-[#F5EDE6]' : 'border-[var(--primary)]/15 hover:border-[var(--primary)]/40'}`}>
                                  <input type="radio" name="payment-method" checked={paymentMethod === 'whatsapp'} onChange={() => setPaymentMethod('whatsapp')} className="h-4 w-4 accent-[var(--primary)]" />
                                  <div>
                                    <span className="block text-sm font-medium text-[#1A1A1A]">WhatsApp</span>
                                    <span className="block text-xs font-light text-gray-400">Complete your order via WhatsApp</span>
                                  </div>
                                </label>
                              )}
                              {enabledPaymentMethods.telegram && (
                                <label className={`flex cursor-pointer items-center gap-4 rounded-sm border p-4 transition-colors duration-300 ${paymentMethod === 'telegram' ? 'border-[var(--primary)] bg-[#F5EDE6]' : 'border-[var(--primary)]/15 hover:border-[var(--primary)]/40'}`}>
                                  <input type="radio" name="payment-method" checked={paymentMethod === 'telegram'} onChange={() => setPaymentMethod('telegram')} className="h-4 w-4 accent-[var(--primary)]" />
                                  <div>
                                    <span className="block text-sm font-medium text-[#1A1A1A]">Telegram</span>
                                    <span className="block text-xs font-light text-gray-400">Complete your order via Telegram</span>
                                  </div>
                                </label>
                              )}
                              {Object.entries(enabledPaymentMethods).filter(([m]) => !['whatsapp', 'telegram', 'cod'].includes(m)).map(([method, config]: [string, any]) => {
                                const methodNames: Record<string, string> = { stripe: 'Credit Card (Stripe)', paypal: 'PayPal', razorpay: 'Razorpay', paystack: 'Paystack', flutterwave: 'Flutterwave', bank: 'Bank Transfer', mercadopago: 'MercadoPago', paytabs: 'PayTabs', skrill: 'Skrill', midtrans: 'Midtrans', coingate: 'CoinGate', payfast: 'PayFast', tap: 'Tap', xendit: 'Xendit', paytr: 'PayTR', mollie: 'Mollie', toyyibpay: 'toyyibPay', cashfree: 'Cashfree', iyzipay: 'Iyzipay', benefit: 'Benefit', yookassa: 'YooKassa', ozow: 'Ozow', easebuzz: 'Easebuzz', khalti: 'Khalti', authorizenet: 'Authorize.Net', fedapay: 'FedaPay', payhere: 'PayHere', cinetpay: 'CinetPay' };
                                return (
                                  <div key={method}>
                                    <label className={`flex cursor-pointer items-center gap-4 rounded-sm border p-4 transition-colors duration-300 ${paymentMethod === method ? 'border-[var(--primary)] bg-[#F5EDE6]' : 'border-[var(--primary)]/15 hover:border-[var(--primary)]/40'}`}>
                                      <input type="radio" name="payment-method" checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} className="h-4 w-4 accent-[var(--primary)]" />
                                      <div>
                                        <span className="block text-sm font-medium text-[#1A1A1A]">{methodNames[method] || method.charAt(0).toUpperCase() + method.slice(1)}</span>
                                        <span className="block text-xs font-light text-gray-400">{method === 'bank' ? 'Transfer payment to our bank account' : `Pay securely with ${methodNames[method] || method}`}</span>
                                      </div>
                                    </label>
                                    {method === 'bank' && paymentMethod === 'bank' && config.details && (
                                      <div className="mt-2 rounded-sm border border-[var(--primary)]/15 bg-[#F5EDE6] p-4">
                                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--primary)] mb-2">Bank Transfer Details</p>
                                        <p className="text-sm text-[#1A1A1A] whitespace-pre-line font-mono mb-4">{config.details}</p>
                                        <div className="border-t border-[var(--primary)]/15 pt-4">
                                          <label className={labelClass}>Upload Payment Receipt *</label>
                                          <input type="file" accept="image/*,application/pdf" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setBankTransferFile(f); if (paymentErrors.bankTransferFile) setPaymentErrors(prev => ({ ...prev, bankTransferFile: '' })); } }} className={`block w-full text-sm text-[#1A1A1A] rounded-sm border ${paymentErrors.bankTransferFile ? 'border-red-400' : 'border-[var(--primary)]/20'} bg-white p-2.5 cursor-pointer`} />
                                          {paymentErrors.bankTransferFile && <p className="mt-1 text-xs text-red-500">{paymentErrors.bankTransferFile}</p>}
                                          {bankTransferFile && <p className="mt-1 text-xs text-green-600">✓ {bankTransferFile.name}</p>}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* WhatsApp Number */}
                          {paymentMethod === 'whatsapp' && (
                            <div className="border-t border-[var(--primary)]/10 pt-5">
                              <label className={labelClass}>WhatsApp Number *</label>
                              <input type="tel" value={whatsappNumber} onChange={handleWhatsAppNumberChange} placeholder="+1234567890" className={`${inputClass} ${paymentErrors.whatsappNumber ? '!border-red-400' : ''}`} />
                              {paymentErrors.whatsappNumber && <p className="mt-1 text-xs text-red-500">{paymentErrors.whatsappNumber}</p>}
                            </div>
                          )}

                          {paymentErrors.general && (
                            <div className="rounded-sm border border-red-200 bg-red-50 p-4 text-sm text-red-600">{paymentErrors.general}</div>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <button type="button" onClick={() => setCurrentStep('review')} className={secondaryBtn}>Back</button>
                          <button type="button" onClick={handlePlaceOrder} className={`${primaryBtn} gap-2`}>
                            <Lock className="h-4 w-4" />
                            Place Order
                          </button>
                        </div>
                      </div>
                    )}

                  </div>{/* end left col */}

                  {/* Right — Order Summary */}
                  <div className="lg:sticky lg:top-8 lg:self-start">
                    <div className="rounded-sm border border-[var(--primary)]/20 bg-white p-6">
                      <h2 className="font-serif text-xl text-[#1A1A1A] mb-5">Order Summary</h2>

                      {/* Items */}
                      <div className="space-y-4 mb-5 border-b border-[var(--primary)]/10 pb-5">
                        {cartItems.map((item) => {
                          const itemPrice = item.sale_price || item.price;
                          return (
                            <div key={item.id} className="flex items-center gap-3">
                              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-sm border border-[var(--primary)]/15 bg-[#F5EDE6]">
                                <img src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/48x48/F5EDE6/B5603E?text=${encodeURIComponent(item.name)}`} alt={item.name} className="h-full w-full object-cover" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-[#1A1A1A] truncate">{item.name}</p>
                                {(item as any).variants && Object.keys((item as any).variants).length > 0 && (
                                  <p className="text-[10px] text-gray-400">{Object.entries((item as any).variants).map(([k, v]) => `${k}: ${v}`).join(', ')}</p>
                                )}
                                <p className="text-[10px] text-gray-400">Qty: {item.quantity}</p>
                              </div>
                              <p className="text-xs font-semibold text-[var(--primary)] shrink-0">{formatCurrency((parseFloat(String(itemPrice)) * item.quantity) as any, storeSettings as any, currencies as any)}</p>
                            </div>
                          );
                        })}
                      </div>

                      {/* Coupon */}
                      <div className="mb-5 border-b border-[var(--primary)]/10 pb-5">
                        <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--primary)]">Coupon Code</label>
                        <div className="flex w-full">
                          <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            placeholder="Enter code"
                            disabled={couponApplied}
                            className="flex-1 min-w-0 w-full rounded-l-sm border border-r-0 border-[var(--primary)]/20 bg-[#F5EDE6] px-3 py-2.5 text-sm text-[#1A1A1A] outline-none focus:border-[var(--primary)] focus:bg-white transition-colors"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              if (couponApplied) { setCouponApplied(false); setCouponCode(''); setCouponDiscount(0); return; }
                              if (!couponCode) { alert('Please enter a coupon code'); return; }
                              try {
                                const res = await fetch(route('api.coupon.validate'), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '' }, body: JSON.stringify({ store_id: store.id, coupon_code: couponCode, shipping_method_id: selectedShippingId || null }) });
                                const data = await res.json();
                                if (data.valid) { setCouponApplied(true); setCouponDiscount(data.discount); alert(data.message); } else { alert(data.message); }
                              } catch { alert('Error validating coupon.'); }
                            }}
                            className={`rounded-r-sm border border-l-0 px-4 py-2.5 text-xs shrink-0 font-bold uppercase tracking-[0.12em] transition-all duration-500 ${couponApplied ? 'border-[var(--primary)]/30 bg-transparent text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white' : 'border-[var(--primary)] bg-[var(--primary)] text-white hover:bg-transparent hover:text-[var(--primary)]'}`}
                          >
                            {couponApplied ? 'Remove' : 'Apply'}
                          </button>
                        </div>
                        {couponApplied && <p className="mt-1.5 text-xs text-green-600">Coupon applied successfully!</p>}
                      </div>

                      {/* Totals */}
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Subtotal</span>
                          <span className="font-medium text-[#1A1A1A]">{formatCurrency(updatedCartSummary.subtotal as any, storeSettings as any, currencies as any)}</span>
                        </div>
                        {updatedCartSummary.discount > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Discount</span>
                            <span className="font-medium text-green-600">-{formatCurrency(updatedCartSummary.discount as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Shipping</span>
                          <span className="font-medium text-[#1A1A1A]">{selectedShippingId ? (updatedCartSummary.shipping === 0 ? 'FREE' : formatCurrency(updatedCartSummary.shipping as any, storeSettings as any, currencies as any)) : '—'}</span>
                        </div>
                        {updatedCartSummary.tax > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Tax</span>
                            <span className="font-medium text-[#1A1A1A]">{formatCurrency(updatedCartSummary.tax as any, storeSettings as any, currencies as any)}</span>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-[var(--primary)]/15 pt-3">
                          <span className="font-serif text-base text-[#1A1A1A]">Total</span>
                          <span className="font-serif text-lg text-[var(--primary)]">{formatCurrency(updatedCartSummary.total as any, storeSettings as any, currencies as any)}</span>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-center gap-2 border-t border-[var(--primary)]/10 pt-4">
                        <Lock className="h-3.5 w-3.5 text-gray-400" />
                        <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-gray-400">Secure & Protected Checkout</p>
                      </div>
                    </div>
                  </div>

                </div>{/* end grid */}
              </div>
            </div>
          </section>

        </main>
      </StoreLayout>
    </>
  );
}

export default PerfumeCheckout;
