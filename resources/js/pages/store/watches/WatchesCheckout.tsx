import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ChevronRight, MapPin, Check, Clock, Shield, CreditCard } from 'lucide-react';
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
  variants?: any;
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

interface WatchesCheckoutProps {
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

export default function WatchesCheckout({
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
}: WatchesCheckoutProps) {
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
      country: ''
    }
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

  // Payment form state
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [whatsappNumber, setWhatsappNumber] = useState(userData.phone || '');
  const [bankTransferFile, setBankTransferFile] = useState<File | null>(null);
  const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});

  // Order notes and coupon code
  const [orderNotes, setOrderNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);

  const renderVariants = (variants: any) => {
    if (!variants) return null;
    let variantObj = variants;
    if (typeof variants === 'string') {
      try {
        variantObj = JSON.parse(variants);
      } catch {
        return null;
      }
    }

    if (!variantObj || typeof variantObj !== 'object' || Array.isArray(variantObj)) return null;

    return (
      <div className="mt-2 flex flex-wrap gap-2">
        {Object.entries(variantObj).map(([key, value]: [string, any]) => (
          <span key={key} className="inline-flex items-center rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-2.5 py-1 text-xs font-semibold text-[#0A192F]">
            {key}: {value}
          </span>
        ))}
      </div>
    );
  };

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

  const selectedShipping = shippingMethods.find(method => method.id === selectedShippingId);

  // Calculate shipping cost
  const getShippingCost = () => {
    if (!selectedShipping) return 0;

    // For free shipping type, return 0 if minimum is met
    if (selectedShipping.type === 'free_shipping' && cartSummary.subtotal >= (selectedShipping.min_order_amount || 0)) {
      return 0;
    }

    const cost = selectedShipping.cost ? parseFloat(String(selectedShipping.cost)) : 0;
    const handlingFee = selectedShipping.handling_fee ? parseFloat(String(selectedShipping.handling_fee)) : 0;
    return cost + handlingFee;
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

  const inputClass = 'w-full rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] px-4 py-3 text-sm text-[#0A192F] outline-none transition-colors duration-300 placeholder:text-[#64748B]/70 focus:border-[#C39F6F] focus:bg-white';
  const labelClass = 'mb-2 block text-sm font-medium text-[#0A192F]';
  const primaryButtonClass = 'inline-flex w-full items-center justify-center rounded-sm border border-[#0A192F] !bg-[#0A192F] px-5 py-4 text-center text-xs font-bold uppercase leading-5 tracking-[0.2em] !text-white transition-colors duration-300 hover:!border-[#C39F6F] hover:!bg-[#C39F6F] hover:!text-white sm:w-auto sm:px-8';
  const secondaryButtonClass = 'inline-flex w-full items-center justify-center rounded-sm border-2 border-[#0A192F] bg-transparent px-5 py-3.5 text-center text-xs font-bold uppercase leading-5 tracking-[0.2em] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:text-[#C39F6F] sm:w-auto sm:px-6';
  const stepIndex = steps.findIndex((step) => step.id === currentStep);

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
        storeId={String(store.id)}
        storeContent={storeContent}
        theme="watches"
      >
        <section className="border-b border-[#CAD5E2] bg-[#F0F4F8]">
          <div className="container mx-auto px-4 py-4 sm:px-8 lg:px-12">
            <nav className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#64748B]" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                Home
              </Link>
              <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
              </span>
              <Link href={generateStoreUrl('store.cart', store)} className="transition-colors duration-300 hover:text-[#0A192F]">
                Cart
              </Link>
              <span className="relative h-[1px] w-4 bg-[#C39F6F]" aria-hidden="true">
                <span className="absolute right-0 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rotate-45 border-r border-t border-[#C39F6F]"></span>
              </span>
              <span className="font-medium text-[#0A192F]">Checkout</span>
            </nav>
          </div>
        </section>

        <section className="bg-[#0A192F] py-16 text-white lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
              <div>
                <h1 className="font-serif text-5xl leading-tight tracking-tight text-[#C39F6F] md:text-6xl">Checkout</h1>
              </div>
              <div className="border-l border-[#C39F6F] pl-6">
                <span className="block font-serif text-4xl text-[#C39F6F]">{cartItems.length}</span>
                <span className="mt-2 block text-xs font-bold uppercase tracking-[0.2em] text-[#B8C2CF]">
                  Timepieces
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Progress Bar */}
        <div className="border-b border-[#CAD5E2] bg-white py-8">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-3xl">
              <div className="mb-4 flex items-center justify-between">
                {steps.map((step, stepIdx) => {
                  const isActive = currentStep === step.id;
                  const isCompleted = stepIndex > stepIdx;

                  return (
                    <div key={step.id} className="flex flex-1 items-center last:flex-none">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-sm border text-sm font-bold transition-colors ${isCompleted ? 'border-[#C39F6F] bg-[#C39F6F] text-[#0A192F]' :
                        isActive ? 'border-[#0A192F] bg-[#0A192F] text-white' : 'border-[#CAD5E2] bg-[#F0F4F8] text-[#64748B]'
                        }`}>
                        {isCompleted ? <Check className="h-4 w-4" /> : stepIdx + 1}
                      </div>
                      {stepIdx < steps.length - 1 && (
                        <div className={`mx-4 h-px flex-1 ${isCompleted ? 'bg-[#C39F6F]' : 'bg-[#CAD5E2]'
                          }`}></div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between text-xs font-bold uppercase tracking-[0.18em] text-[#64748B]">
                {steps.map((step) => (
                  <span key={step.id} className={currentStep === step.id ? 'text-[#0A192F]' : ''}>
                    {step.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white py-14 lg:py-20">
          <div className="container mx-auto px-4 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-7xl">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
                {/* Main Content */}
                <div className="min-w-0">
                  {/* Shipping Step */}
                  {currentStep === 'shipping' && (
                    <div className="space-y-8">
                      <div>
                        <div className="mb-4 flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F]">
                            <MapPin className="h-6 w-6" />
                          </div>
                          <div>
                            <h2 className="font-serif text-3xl text-[#0A192F]">Delivery Details</h2>
                            <p className="mt-1 text-sm font-light text-[#475569]">Where should we deliver your luxury timepieces?</p>
                          </div>
                        </div>
                      </div>

                      <form onSubmit={handleShippingSubmit} className="space-y-7 rounded-sm border border-[#CAD5E2] bg-white p-6 shadow-[0_18px_45px_rgba(10,25,47,0.05)] sm:p-8">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          {/* First Name */}
                          <div>
                            <label htmlFor="shipping-first-name" className={labelClass}>
                              First Name *
                            </label>
                            <input
                              id="shipping-first-name"
                              type="text"
                              value={shippingFirstName}
                              onChange={(e) => setShippingFirstName(e.target.value)}
                              className={`${inputClass} ${shippingErrors.shippingFirstName ? '!border-red-500' : ''}`}
                            />
                            {shippingErrors.shippingFirstName && (
                              <p className="mt-1 text-sm text-red-600">{shippingErrors.shippingFirstName}</p>
                            )}
                          </div>

                          {/* Last Name */}
                          <div>
                            <label htmlFor="shipping-last-name" className={labelClass}>
                              Last Name *
                            </label>
                            <input
                              id="shipping-last-name"
                              type="text"
                              value={shippingLastName}
                              onChange={(e) => setShippingLastName(e.target.value)}
                              className={`${inputClass} ${shippingErrors.shippingLastName ? '!border-red-500' : ''}`}
                            />
                            {shippingErrors.shippingLastName && (
                              <p className="mt-1 text-sm text-red-600">{shippingErrors.shippingLastName}</p>
                            )}
                          </div>

                          {/* Email */}
                          <div>
                            <label htmlFor="shipping-email" className={labelClass}>
                              Email Address *
                            </label>
                            <input
                              id="shipping-email"
                              type="email"
                              value={shippingEmail}
                              onChange={(e) => setShippingEmail(e.target.value)}
                              className={`${inputClass} ${shippingErrors.shippingEmail ? '!border-red-500' : ''}`}
                            />
                            {shippingErrors.shippingEmail && (
                              <p className="mt-1 text-sm text-red-600">{shippingErrors.shippingEmail}</p>
                            )}
                          </div>

                          {/* Phone */}
                          <div>
                            <label htmlFor="shipping-phone" className={labelClass}>
                              Phone Number *
                            </label>
                            <input
                              id="shipping-phone"
                              type="tel"
                              value={shippingPhone}
                              onChange={(e) => setShippingPhone(e.target.value)}
                              className={`${inputClass} ${shippingErrors.shippingPhone ? '!border-red-500' : ''}`}
                            />
                            {shippingErrors.shippingPhone && (
                              <p className="mt-1 text-sm text-red-600">{shippingErrors.shippingPhone}</p>
                            )}
                          </div>

                          {/* Street Address */}
                          <div className="md:col-span-2">
                            <label htmlFor="shipping-street" className={labelClass}>
                              Street Address *
                            </label>
                            <input
                              id="shipping-street"
                              type="text"
                              value={shippingStreet}
                              onChange={(e) => setShippingStreet(e.target.value)}
                              className={`${inputClass} ${shippingErrors.shippingStreet ? '!border-red-500' : ''}`}
                            />
                            {shippingErrors.shippingStreet && (
                              <p className="mt-1 text-sm text-red-600">{shippingErrors.shippingStreet}</p>
                            )}
                          </div>

                          {/* Country */}
                          <div>
                            <label htmlFor="shipping-country" className={labelClass}>
                              Country *
                            </label>
                            <select
                              id="shipping-country"
                              value={shippingCountry}
                              onChange={(e) => handleCountryChange(e.target.value)}
                              className={inputClass}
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
                            <label htmlFor="shipping-state" className={labelClass}>
                              State / Province *
                            </label>
                            <select
                              id="shipping-state"
                              value={shippingState}
                              onChange={(e) => handleStateChange(e.target.value)}
                              disabled={!shippingCountry || loadingStates}
                              className={`${inputClass} ${shippingErrors.shippingState ? '!border-red-500' : ''}`}
                            >
                              <option value="">{loadingStates ? 'Loading...' : 'Select State'}</option>
                              {states.map((state: any) => (
                                <option key={state.id} value={state.id.toString()}>
                                  {state.name}
                                </option>
                              ))}
                            </select>
                            {shippingErrors.shippingState && (
                              <p className="mt-1 text-sm text-red-600">{shippingErrors.shippingState}</p>
                            )}
                          </div>

                          {/* City */}
                          <div>
                            <label htmlFor="shipping-city" className={labelClass}>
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
                              className={`${inputClass} ${shippingErrors.shippingCity ? '!border-red-500' : ''}`}
                            >
                              <option value="">{loadingCities ? 'Loading...' : 'Select City'}</option>
                              {cities.map((city: any) => (
                                <option key={city.id} value={city.id.toString()}>
                                  {city.name}
                                </option>
                              ))}
                            </select>
                            {shippingErrors.shippingCity && (
                              <p className="mt-1 text-sm text-red-600">{shippingErrors.shippingCity}</p>
                            )}
                          </div>

                          {/* ZIP/Postal Code */}
                          <div>
                            <label htmlFor="shipping-zip" className={labelClass}>
                              ZIP / Postal Code *
                            </label>
                            <input
                              id="shipping-zip"
                              type="text"
                              value={shippingZip}
                              onChange={(e) => setShippingZip(e.target.value)}
                              className={`${inputClass} ${shippingErrors.shippingZip ? '!border-red-500' : ''}`}
                            />
                            {shippingErrors.shippingZip && (
                              <p className="mt-1 text-sm text-red-600">{shippingErrors.shippingZip}</p>
                            )}
                          </div>
                        </div>

                        {/* Shipping Methods */}
                        <div className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-5">
                          <h3 className="mb-4 flex items-center font-serif text-2xl text-[#0A192F]">
                            <Clock className="mr-2 h-5 w-5 text-[#C39F6F]" />
                            Delivery Options
                          </h3>

                          <div className="space-y-3">
                            {shippingMethods.length > 0 ? (
                              shippingMethods.map((method) => {
                                const shippingCost = method.type === 'free_shipping' && cartSummary.subtotal >= (method.min_order_amount || 0)
                                  ? 0
                                  : method.cost + (method.handling_fee || 0);

                                return (
                                  <label key={method.id} className={`block cursor-pointer rounded-sm border p-4 transition-colors duration-300 ${selectedShippingId === method.id ? 'border-[#C39F6F] bg-white' : 'border-[#CAD5E2] bg-white hover:border-[#0A192F]'
                                    }`}>
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center">
                                        <input
                                          id={`shipping-${method.id}`}
                                          name="shipping-method"
                                          type="radio"
                                          checked={selectedShippingId === method.id}
                                          onChange={() => setSelectedShippingId(method.id)}
                                          className="h-4 w-4 border-[#CAD5E2] text-[#0A192F] focus:ring-[#C39F6F]"
                                        />
                                        <div className="ml-3">
                                          <div className="text-sm font-semibold text-[#0A192F]">{method.name}</div>
                                          <div className="text-sm text-[#64748B]">
                                            {method.description || (method.delivery_time ? `Delivery in ${method.delivery_time}` : 'Standard delivery')}
                                          </div>
                                        </div>
                                      </div>
                                      <div className="text-sm font-semibold text-[#0A192F]">
                                        {shippingCost === 0 ? 'Free' : formatCurrency(shippingCost, storeSettings as any, currencies as any)}
                                      </div>
                                    </div>
                                  </label>
                                );
                              })
                            ) : (
                              <div className="py-8 text-center text-[#64748B]">
                                No shipping methods available
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Order Notes */}
                        <div>
                          <label htmlFor="order-notes" className={labelClass}>
                            Special Instructions (Optional)
                          </label>
                          <textarea
                            id="order-notes"
                            rows={3}
                            value={orderNotes}
                            onChange={(e) => setOrderNotes(e.target.value)}
                            placeholder="Any special delivery instructions"
                            className={inputClass}
                          />
                        </div>

                        <div className="flex justify-end pt-4">
                          <button
                            type="submit"
                            className={primaryButtonClass}
                          >
                            Continue to Review
                            <ChevronRight className="ml-2 h-5 w-5" />
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* Review Step */}
                  {currentStep === 'review' && (
                    <div className="space-y-8">
                      <div>
                        <div className="mb-4 flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F]">
                            <Check className="h-6 w-6" />
                          </div>
                          <div>
                            <h2 className="font-serif text-3xl text-[#0A192F]">Review Order</h2>
                            <p className="mt-1 text-sm font-light text-[#475569]">Please verify your timepiece order details</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-8 rounded-sm border border-[#CAD5E2] bg-white p-6 shadow-[0_18px_45px_rgba(10,25,47,0.05)] sm:p-8">
                        {/* Order Items */}
                        <div>
                          <h3 className="mb-6 font-serif text-2xl text-[#0A192F]">Your Timepieces</h3>

                          <div className="space-y-4">
                            {cartItems.map((item) => {
                              const itemPrice = item.sale_price || item.price;
                              const itemTotal = itemPrice * item.quantity;

                              return (
                                <div key={item.id} className="flex items-center gap-4 border-b border-[#CAD5E2] py-4 last:border-b-0">
                                  <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-2">
                                    <img
                                      className="h-full w-full object-contain"
                                      src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`}
                                      alt={item.name}
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src = `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`;
                                      }}
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="truncate text-sm font-semibold text-[#0A192F]">{item.name}</p>
                                    {renderVariants(item.variants)}
                                    <p className="text-sm text-[#64748B]">Qty {item.quantity}</p>
                                  </div>
                                  <div className="text-sm font-semibold text-[#0A192F]">
                                    {formatCurrency(itemTotal, storeSettings as any, currencies as any)}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Shipping Information */}
                        <div>
                          <h3 className="mb-6 font-serif text-2xl text-[#0A192F]">Delivery Information</h3>

                          <div className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <p className="mb-2 text-sm font-semibold text-[#0A192F]">Contact Details</p>
                                <p className="text-sm text-[#475569]">{shippingFirstName} {shippingLastName}</p>
                                <p className="text-sm text-[#475569]">{shippingEmail}</p>
                                <p className="text-sm text-[#475569]">{shippingPhone}</p>
                              </div>
                              <div>
                                <p className="mb-2 text-sm font-semibold text-[#0A192F]">Delivery Address</p>
                                <p className="text-sm text-[#475569]">{shippingStreet}</p>
                                <p className="text-sm text-[#475569]">{selectedCityName}, {selectedStateName} {shippingZip}</p>
                                <p className="text-sm text-[#475569]">{selectedCountryName}</p>
                              </div>
                            </div>
                            <div className="mt-6 border-t border-[#CAD5E2] pt-6">
                              <p className="mb-2 text-sm font-semibold text-[#0A192F]">Delivery Method</p>
                              <p className="text-sm text-[#475569]">
                                {selectedShipping ? `${selectedShipping.name} (${selectedShipping.delivery_time || 'Standard delivery'})` : 'No shipping method selected'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Order Notes */}
                        {orderNotes && (
                          <div>
                            <h3 className="mb-6 font-serif text-2xl text-[#0A192F]">Special Instructions</h3>

                            <div className="rounded-sm border border-[#CAD5E2] bg-[#F0F4F8] p-5">
                              <p className="text-sm text-[#475569]">{orderNotes}</p>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
                          <button
                            type="button"
                            onClick={() => setCurrentStep('shipping')}
                            className={secondaryButtonClass}
                          >
                            Back to Shipping
                          </button>
                          <button
                            type="button"
                            onClick={() => setCurrentStep('payment')}
                            className={primaryButtonClass}
                          >
                            Continue to Payment
                            <ChevronRight className="ml-2 h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Payment Step */}
                  {currentStep === 'payment' && (
                    <div className="space-y-8">
                      <div>
                        <div className="mb-4 flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-sm bg-[#0A192F] text-[#C39F6F]">
                            <CreditCard className="h-6 w-6" />
                          </div>
                          <div>
                            <h2 className="font-serif text-3xl text-[#0A192F]">Payment Details</h2>
                            <p className="mt-1 text-sm font-light text-[#475569]">Secure payment for your luxury timepieces</p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-8 rounded-sm border border-[#CAD5E2] bg-white p-6 shadow-[0_18px_45px_rgba(10,25,47,0.05)] sm:p-8">
                        {/* Billing Address */}
                        <div>
                          <h3 className="mb-6 font-serif text-2xl text-[#0A192F]">Billing Address</h3>

                          <div className="mb-6 flex items-center">
                            <input
                              id="same-as-shipping"
                              type="checkbox"
                              checked={sameAsShipping}
                              onChange={(e) => setSameAsShipping(e.target.checked)}
                              className="h-4 w-4 rounded-sm border-[#CAD5E2] text-[#0A192F] focus:ring-[#C39F6F]"
                            />
                            <label htmlFor="same-as-shipping" className="ml-3 text-sm text-[#475569]">
                              Same as delivery address
                            </label>
                          </div>

                          {!sameAsShipping && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                              <div>
                                <label className={labelClass}>First Name *</label>
                                <input type="text" value={billingFirstName} onChange={(e) => setBillingFirstName(e.target.value)} className={inputClass} />
                              </div>
                              <div>
                                <label className={labelClass}>Last Name *</label>
                                <input type="text" value={billingLastName} onChange={(e) => setBillingLastName(e.target.value)} className={inputClass} />
                              </div>
                              <div>
                                <label className={labelClass}>Email *</label>
                                <input type="email" value={billingEmail} onChange={(e) => setBillingEmail(e.target.value)} className={inputClass} />
                              </div>
                              <div>
                                <label className={labelClass}>Phone *</label>
                                <input type="tel" value={billingPhone} onChange={(e) => setBillingPhone(e.target.value)} className={inputClass} />
                              </div>
                              <div className="md:col-span-2">
                                <label className={labelClass}>Street Address *</label>
                                <input type="text" value={billingStreet} onChange={(e) => setBillingStreet(e.target.value)} className={inputClass} />
                              </div>
                              <div>
                                <label className={labelClass}>Country *</label>
                                <select value={billingCountry} onChange={(e) => handleBillingCountryChange(e.target.value)} className={inputClass}>
                                  <option value="">Select Country</option>
                                  {countries?.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className={labelClass}>State *</label>
                                <select value={billingState} onChange={(e) => handleBillingStateChange(e.target.value)} disabled={!billingCountry || loadingBillingStates} className={inputClass}>
                                  <option value="">{loadingBillingStates ? 'Loading...' : 'Select State'}</option>
                                  {billingStates.map((s: any) => <option key={s.id} value={s.id.toString()}>{s.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className={labelClass}>City *</label>
                                <select value={billingCity} onChange={(e) => { const c = billingCities.find((x: any) => x.id.toString() === e.target.value); setSelectedBillingCityName(c?.name || ''); setBillingCity(e.target.value); }} disabled={!billingState || loadingBillingCities} className={inputClass}>
                                  <option value="">{loadingBillingCities ? 'Loading...' : 'Select City'}</option>
                                  {billingCities.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className={labelClass}>ZIP *</label>
                                <input type="text" value={billingZip} onChange={(e) => setBillingZip(e.target.value)} className={inputClass} />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Payment Methods */}
                        <div>
                          <h3 className="mb-6 font-serif text-2xl text-[#0A192F]">Payment Method</h3>

                          <div className="space-y-3">
                            {/* Cash on Delivery - Only show if enabled */}
                            {enabledPaymentMethods.cod && (
                              <label className={`block cursor-pointer rounded-sm border p-4 transition-colors duration-300 ${paymentMethod === 'cod' ? 'border-[#C39F6F] bg-[#F0F4F8]' : 'border-[#CAD5E2] bg-white hover:border-[#0A192F]'
                                }`}>
                                <div className="flex items-center">
                                  <input
                                    id="payment-cod"
                                    name="payment-method"
                                    type="radio"
                                    checked={paymentMethod === 'cod'}
                                    onChange={() => setPaymentMethod('cod')}
                                    className="h-4 w-4 border-[#CAD5E2] text-[#0A192F] focus:ring-[#C39F6F]"
                                  />
                                  <div className="ml-3">
                                    <div className="text-sm font-semibold text-[#0A192F]">Cash on Delivery</div>
                                    <div className="text-sm text-[#64748B]">Pay when your timepiece is delivered</div>
                                  </div>
                                </div>
                              </label>
                            )}

                            {/* WhatsApp Payment Option */}
                            {enabledPaymentMethods.whatsapp && (
                              <label className={`block cursor-pointer rounded-sm border p-4 transition-colors duration-300 ${paymentMethod === 'whatsapp' ? 'border-[#C39F6F] bg-[#F0F4F8]' : 'border-[#CAD5E2] bg-white hover:border-[#0A192F]'
                                }`}>
                                <div className="flex items-center">
                                  <input
                                    id="payment-whatsapp"
                                    name="payment-method"
                                    type="radio"
                                    checked={paymentMethod === 'whatsapp'}
                                    onChange={() => setPaymentMethod('whatsapp')}
                                    className="h-4 w-4 border-[#CAD5E2] text-[#0A192F] focus:ring-[#C39F6F]"
                                  />
                                  <div className="ml-3">
                                    <div className="text-sm font-semibold text-[#0A192F]">WhatsApp</div>
                                    <div className="text-sm text-[#64748B]">Complete payment via WhatsApp</div>
                                  </div>
                                </div>
                              </label>
                            )}

                            {/* Telegram Payment Option - Only show if enabled */}
                            {enabledPaymentMethods.telegram && (
                              <label className={`block cursor-pointer rounded-sm border p-4 transition-colors duration-300 ${paymentMethod === 'telegram' ? 'border-[#C39F6F] bg-[#F0F4F8]' : 'border-[#CAD5E2] bg-white hover:border-[#0A192F]'
                                }`}>
                                <div className="flex items-center">
                                  <input
                                    id="payment-telegram"
                                    name="payment-method"
                                    type="radio"
                                    checked={paymentMethod === 'telegram'}
                                    onChange={() => setPaymentMethod('telegram')}
                                    className="h-4 w-4 border-[#CAD5E2] text-[#0A192F] focus:ring-[#C39F6F]"
                                  />
                                  <div className="ml-3">
                                    <div className="text-sm font-semibold text-[#0A192F]">Telegram</div>
                                    <div className="text-sm text-[#64748B]">Complete payment via Telegram</div>
                                  </div>
                                </div>
                              </label>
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
                                <div key={method} className={`cursor-pointer rounded-sm border transition-colors duration-300 ${paymentMethod === method ? 'border-[#C39F6F] bg-[#F0F4F8]' : 'border-[#CAD5E2] bg-white hover:border-[#0A192F]'
                                  }`}>
                                  <label className="block p-4">
                                    <div className="flex items-center">
                                      <input
                                        id={`payment-${method}`}
                                        name="payment-method"
                                        type="radio"
                                        checked={paymentMethod === method}
                                        onChange={() => setPaymentMethod(method)}
                                        className="h-4 w-4 border-[#CAD5E2] text-[#0A192F] focus:ring-[#C39F6F]"
                                      />
                                      <div className="ml-3">
                                        <div className="text-sm font-semibold text-[#0A192F]">
                                          {methodNames[method] || method.charAt(0).toUpperCase() + method.slice(1)}
                                        </div>
                                        <div className="text-sm text-[#64748B]">
                                          {method === 'bank' ? 'Transfer payment to our bank account' : `Secure payment with ${methodNames[method] || method}`}
                                        </div>
                                      </div>
                                    </div>
                                  </label>

                                  {/* Bank Transfer Details */}
                                  {method === 'bank' && paymentMethod === 'bank' && config.details && (
                                    <div className="mx-4 mb-4 rounded-sm border border-[#CAD5E2] bg-white p-4">
                                      <h4 className="mb-2 text-sm font-semibold text-[#0A192F]">Bank Transfer Details</h4>
                                      <div className="mb-4 whitespace-pre-line text-sm text-[#475569]">
                                        {config.details}
                                      </div>
                                      {/* File Upload for Bank Transfer */}
                                      <div className="mt-4 border-t border-[#CAD5E2] pt-4">
                                        <label htmlFor="bank-transfer-file" className={labelClass}>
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
                                          className={`block w-full cursor-pointer rounded-sm border bg-white p-2.5 text-sm text-[#0A192F] focus:outline-none ${paymentErrors.bankTransferFile ? 'border-red-500' : 'border-[#CAD5E2]'}`}
                                        />
                                        {paymentErrors.bankTransferFile && (
                                          <p className="mt-1 text-sm text-red-600">{paymentErrors.bankTransferFile}</p>
                                        )}
                                        {bankTransferFile && (
                                          <p className="mt-1 text-sm text-[#0A192F]">{bankTransferFile.name} selected</p>
                                        )}
                                        <p className="mt-1.5 text-xs text-[#64748B]">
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
                            <h3 className="mb-6 font-serif text-2xl text-[#0A192F]">WhatsApp Details</h3>

                            <div>
                              <label htmlFor="whatsapp-number" className={labelClass}>
                                WhatsApp Number *
                              </label>
                              <input
                                id="whatsapp-number"
                                type="tel"
                                value={whatsappNumber}
                                onChange={handleWhatsAppNumberChange}
                                placeholder="+1234567890"
                                className={`${inputClass} ${paymentErrors.whatsappNumber ? '!border-red-500' : ''}`}
                              />
                              {paymentErrors.whatsappNumber && (
                                <p className="mt-1 text-sm text-red-600">{paymentErrors.whatsappNumber}</p>
                              )}
                              <p className="mt-2 text-sm text-[#64748B]">
                                Enter your WhatsApp number with country code (e.g., +1234567890)
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col-reverse gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
                          <button
                            type="button"
                            onClick={() => setCurrentStep('review')}
                            className={secondaryButtonClass}
                          >
                            Back to Review
                          </button>
                          <button
                            type="button"
                            onClick={handlePlaceOrder}
                            className={primaryButtonClass}
                          >
                            <Shield className="mr-2 h-5 w-5" />
                            Complete Order
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Order Summary */}
                <div className="lg:sticky lg:top-8 lg:self-start">
                  <div className="rounded-sm bg-[#0A192F] p-6 text-white shadow-[0_24px_60px_rgba(10,25,47,0.20)]">
                    <h2 className="mb-6 flex items-center font-serif text-3xl text-[#C39F6F]">
                      Order Summary
                    </h2>

                    {/* Order Items */}
                    <div className="mb-6 space-y-3">
                      {cartItems.map((item) => {
                        return (
                          <div key={item.id} className="flex items-center gap-3 rounded-sm border border-white/15 bg-white/5 p-3">
                            <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-sm border border-white/15 bg-white p-1">
                              <img
                                src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`}
                                alt={item.name}
                                className="h-full w-full object-contain"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/600x600?text=${encodeURIComponent(item.name)}`;
                                }}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="truncate text-sm font-semibold text-white">{item.name}</h3>
                              {renderVariants(item.variants)}
                              <p className="text-sm text-[#B8C2CF]">Qty: {item.quantity}</p>
                            </div>
                            <div className="text-sm font-semibold text-[#C39F6F]">
                              {formatCurrency((parseFloat(String(item.sale_price || item.price)) * item.quantity), storeSettings as any, currencies as any)}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* General Payment Errors */}
                    {paymentErrors.general && (
                      <div className="mb-6">
                        <div className="rounded-sm border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                          {paymentErrors.general}
                        </div>
                      </div>
                    )}

                    {/* Coupon Code */}
                    <div className="mb-6 border-t border-white/15 pt-6">
                      <label htmlFor="coupon" className="mb-2 block text-xs font-bold uppercase tracking-[0.18em] text-[#B8C2CF]">Coupon Code</label>
                      <div className="flex">
                        <input
                          type="text"
                          id="coupon"
                          name="coupon"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Enter code"
                          className="min-w-0 flex-1 rounded-l-sm border border-white/20 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-[#B8C2CF] focus:border-[#C39F6F]"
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
                              } catch {
                                alert('Error validating coupon. Please try again.');
                              }
                            } else {
                              alert('Please enter a coupon code');
                            }
                          }}
                          className={`rounded-r-sm px-5 py-3 text-xs font-bold uppercase tracking-[0.18em] transition-colors duration-300 ${couponApplied ? 'border-l border-white/20 bg-[#0A192F] text-white hover:bg-[#C39F6F]' : 'bg-[#C39F6F] text-[#0A192F] hover:bg-white'
                            }`}
                        >
                          {couponApplied ? 'Remove' : 'Apply'}
                        </button>
                      </div>
                      {couponApplied && (
                        <p className="mt-2 text-sm text-[#C39F6F]">Coupon applied successfully!</p>
                      )}
                    </div>

                    {/* Price Summary */}
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-[#B8C2CF]">Subtotal</span>
                        <span className="font-semibold text-white">{formatCurrency(updatedCartSummary.subtotal, storeSettings as any, currencies as any)}</span>
                      </div>
                      {updatedCartSummary.discount > 0 && (
                        <div className="flex justify-between">
                          <span className="text-[#B8C2CF]">Discount</span>
                          <span className="font-semibold text-[#C39F6F]">-{formatCurrency(updatedCartSummary.discount, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-[#B8C2CF]">Shipping</span>
                        <span className="font-semibold text-white">
                          {updatedCartSummary.shipping === 0 ? 'Free' : formatCurrency(updatedCartSummary.shipping, storeSettings as any, currencies as any)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#B8C2CF]">Tax</span>
                        <span className="font-semibold text-white">{formatCurrency(updatedCartSummary.tax, storeSettings as any, currencies as any)}</span>
                      </div>
                      <div className="flex justify-between border-t border-white/15 pt-5 font-serif text-2xl">
                        <span>Total</span>
                        <span className="text-[#C39F6F]">{formatCurrency(updatedCartSummary.total, storeSettings as any, currencies as any)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </StoreLayout>
    </>
  );
}
