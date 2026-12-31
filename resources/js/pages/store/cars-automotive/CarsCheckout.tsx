import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ChevronRight, User, Mail, Phone, MapPin, Check, Lock, ShoppingCart, Package, CreditCard, Wrench, Settings, Zap } from 'lucide-react';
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

interface CarsCheckoutProps {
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

function CarsCheckout({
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
}: CarsCheckoutProps) {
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
    if (selectedShipping.type === 'free_shipping' && parseFloat(String(cartSummary.subtotal)) >= parseFloat(String(selectedShipping.min_order_amount || 0))) {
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
    total: parseFloat(String(cartSummary.subtotal)) - parseFloat(String(discount)) + parseFloat(String(shippingCost)) + parseFloat(String(cartSummary.tax)),
  };

  // Shared input class
  const inputClass = (hasError?: boolean) =>
    `block w-full px-4 py-3 border ${hasError ? 'border-[#CC0000]' : 'border-gray-200'} focus:border-[#CC0000] focus:outline-none transition-colors rounded-none bg-white text-[#111827] text-sm font-medium placeholder:text-gray-400`;

  const labelClass = 'block text-[10px] font-black tracking-[0.15em] uppercase text-[#111827] mb-2';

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
        theme="cars-automotive"
      >
        {/* Page Banner — matches Cart/Wishlist */}
        <section className="bg-[#111827]">
          <div className="container mx-auto px-4 py-8 lg:py-12">
            <nav className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] uppercase text-white/50 mb-8" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="hover:text-white transition-colors">HOME</Link>
              <ChevronRight className="w-3 h-3" />
              <Link href={generateStoreUrl('store.cart', store)} className="hover:text-white transition-colors">CART</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-white">CHECKOUT</span>
            </nav>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <h1 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight leading-none">
                SECURE CHECKOUT
              </h1>
            </div>
          </div>
        </section>

        {/* Step Progress */}
        <div className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between max-w-2xl mx-auto py-4 sm:py-5 gap-2 sm:gap-0 overflow-x-auto">
              {steps.map((step, stepIdx) => {
                const isActive = currentStep === step.id;
                const isCompleted = steps.findIndex(s => s.id === currentStep) > stepIdx;
                const Icon = step.icon;
                return (
                  <React.Fragment key={step.id}>
                    <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 shrink-0">
                      <div className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center border-2 transition-colors shrink-0 ${isCompleted ? 'bg-[#CC0000] border-[#CC0000]' : isActive ? 'border-[#CC0000] bg-white' : 'border-gray-300 bg-white'}`}>
                        {isCompleted
                          ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={3} />
                          : <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isActive ? 'text-[#CC0000]' : 'text-gray-400'}`} />
                        }
                      </div>
                      <span className={`text-[9px] sm:text-[11px] font-black tracking-[0.08em] sm:tracking-[0.1em] uppercase whitespace-nowrap text-center sm:text-left ${isActive ? 'text-[#CC0000]' : isCompleted ? 'text-[#111827]' : 'text-gray-400'}`}>
                        {step.name}
                      </span>
                    </div>
                    {stepIdx < steps.length - 1 && (
                      <div className={`hidden sm:block flex-1 h-[2px] mx-3 transition-colors ${isCompleted ? 'bg-[#CC0000]' : 'bg-gray-200'}`} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-12 items-start">
              {/* Main Content */}
              <div className="w-full lg:w-[65%] xl:w-[70%]">
                {/* Shipping Step */}
                {currentStep === 'shipping' && (
                  <div className="bg-white border border-gray-200 shadow-sm">
                    <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200">
                      <Package className="h-5 w-5 text-[#CC0000]" />
                      <h2 className="text-base font-black tracking-[0.1em] uppercase text-[#111827]">Delivery Information</h2>
                    </div>
                    <div className="p-6">

                    <form onSubmit={handleShippingSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* First Name */}
                        <div>
                          <label htmlFor="shipping-first-name" className={labelClass}>First Name *</label>
                          <input
                            id="shipping-first-name"
                            type="text"
                            value={shippingFirstName}
                            onChange={(e) => setShippingFirstName(e.target.value)}
                            className={inputClass(!!shippingErrors.shippingFirstName)}
                          />
                          {shippingErrors.shippingFirstName && (
                            <p className="mt-1 text-xs text-[#CC0000] font-bold">{shippingErrors.shippingFirstName}</p>
                          )}
                        </div>

                        {/* Last Name */}
                        <div>
                          <label htmlFor="shipping-last-name" className={labelClass}>Last Name *</label>
                          <input
                            id="shipping-last-name"
                            type="text"
                            value={shippingLastName}
                            onChange={(e) => setShippingLastName(e.target.value)}
                            className={inputClass(!!shippingErrors.shippingLastName)}
                          />
                          {shippingErrors.shippingLastName && (
                            <p className="mt-1 text-xs text-[#CC0000] font-bold">{shippingErrors.shippingLastName}</p>
                          )}
                        </div>

                        {/* Email */}
                        <div>
                          <label htmlFor="shipping-email" className={labelClass}>Email Address *</label>
                          <input
                            id="shipping-email"
                            type="email"
                            value={shippingEmail}
                            onChange={(e) => setShippingEmail(e.target.value)}
                            className={inputClass(!!shippingErrors.shippingEmail)}
                          />
                          {shippingErrors.shippingEmail && (
                            <p className="mt-1 text-xs text-[#CC0000] font-bold">{shippingErrors.shippingEmail}</p>
                          )}
                        </div>

                        {/* Phone */}
                        <div>
                          <label htmlFor="shipping-phone" className={labelClass}>Phone Number *</label>
                          <input
                            id="shipping-phone"
                            type="tel"
                            value={shippingPhone}
                            onChange={(e) => setShippingPhone(e.target.value)}
                            className={inputClass(!!shippingErrors.shippingPhone)}
                          />
                          {shippingErrors.shippingPhone && (
                            <p className="mt-1 text-xs text-[#CC0000] font-bold">{shippingErrors.shippingPhone}</p>
                          )}
                        </div>

                        {/* Street Address */}
                        <div className="md:col-span-2">
                          <label htmlFor="shipping-street" className={labelClass}>Street Address *</label>
                          <input
                            id="shipping-street"
                            type="text"
                            value={shippingStreet}
                            onChange={(e) => setShippingStreet(e.target.value)}
                            className={inputClass(!!shippingErrors.shippingStreet)}
                          />
                          {shippingErrors.shippingStreet && (
                            <p className="mt-1 text-xs text-[#CC0000] font-bold">{shippingErrors.shippingStreet}</p>
                          )}
                        </div>

                        {/* Country */}
                        <div>
                          <label htmlFor="shipping-country" className={labelClass}>Country *</label>
                          <select
                            id="shipping-country"
                            value={shippingCountry}
                            onChange={(e) => handleShippingCountryChange(e.target.value)}
                            className={inputClass()}
                          >
                            <option value="">Select Country</option>
                            {countries?.map((country: any) => (
                              <option key={country.id} value={country.id.toString()}>{country.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* State/Province */}
                        <div>
                          <label htmlFor="shipping-state" className={labelClass}>State / Province *</label>
                          <select
                            id="shipping-state"
                            value={shippingState}
                            onChange={(e) => handleShippingStateChange(e.target.value)}
                            disabled={!shippingCountry || loadingStates}
                            className={inputClass(!!shippingErrors.shippingState)}
                          >
                            <option value="">{loadingStates ? 'Loading...' : 'Select State'}</option>
                            {states.map((state: any) => (
                              <option key={state.id} value={state.id.toString()}>{state.name}</option>
                            ))}
                          </select>
                          {shippingErrors.shippingState && (
                            <p className="mt-1 text-xs text-[#CC0000] font-bold">{shippingErrors.shippingState}</p>
                          )}
                        </div>

                        {/* City */}
                        <div>
                          <label htmlFor="shipping-city" className={labelClass}>City *</label>
                          <select
                            id="shipping-city"
                            value={shippingCity}
                            onChange={(e) => {
                              const selectedCity = cities.find((c: any) => c.id.toString() === e.target.value);
                              setSelectedCityName(selectedCity?.name || '');
                              setShippingCity(e.target.value);
                            }}
                            disabled={!shippingState || loadingCities}
                            className={inputClass(!!shippingErrors.shippingCity)}
                          >
                            <option value="">{loadingCities ? 'Loading...' : 'Select City'}</option>
                            {cities.map((city: any) => (
                              <option key={city.id} value={city.id.toString()}>{city.name}</option>
                            ))}
                          </select>
                          {shippingErrors.shippingCity && (
                            <p className="mt-1 text-xs text-[#CC0000] font-bold">{shippingErrors.shippingCity}</p>
                          )}
                        </div>

                        {/* ZIP/Postal Code */}
                        <div>
                          <label htmlFor="shipping-zip" className={labelClass}>ZIP / Postal Code *</label>
                          <input
                            id="shipping-zip"
                            type="text"
                            value={shippingZip}
                            onChange={(e) => setShippingZip(e.target.value)}
                            className={inputClass(!!shippingErrors.shippingZip)}
                          />
                          {shippingErrors.shippingZip && (
                            <p className="mt-1 text-xs text-[#CC0000] font-bold">{shippingErrors.shippingZip}</p>
                          )}
                        </div>
                      </div>

                      {/* Shipping Methods */}
                      <div className="mt-8 pt-8 border-t border-gray-200">
                        <h3 className="text-base font-black tracking-[0.1em] uppercase text-[#111827] mb-6">Delivery Method</h3>

                        <div className="space-y-4">
                          {shippingMethods.length > 0 ? (
                            shippingMethods.map((method) => {
                              const shippingCost = method.type === 'free_shipping' && cartSummary.subtotal >= (method.min_order_amount || 0)
                                ? 0
                                : method.cost + (method.handling_fee || 0);

                              return (
                                <div key={method.id} className={`relative border p-4 cursor-pointer transition-all duration-300 ${selectedShippingId === method.id ? 'border-[#CC0000] bg-red-50/50' : 'border-gray-200 hover:border-[#CC0000]'}`}>
                                  <div className="flex items-start">
                                    <input
                                      id={`shipping-${method.id}`}
                                      name="shipping-method"
                                      type="radio"
                                      checked={selectedShippingId === method.id}
                                      onChange={() => setSelectedShippingId(method.id)}
                                      className="h-4 w-4 text-[#CC0000] focus:ring-[#CC0000] border-gray-300 mt-1 cursor-pointer"
                                    />
                                    <label htmlFor={`shipping-${method.id}`} className="ml-3 flex-1 cursor-pointer">
                                      <div className="flex justify-between items-start gap-4">
                                        <div>
                                          <span className="block text-sm font-black text-[#111827]">{method.name}</span>
                                          <span className="block text-xs font-bold text-gray-500 mt-1">
                                            {method.description || (method.delivery_time ? `Delivery in ${method.delivery_time}` : 'Standard delivery')}
                                          </span>
                                        </div>
                                        <span className="text-sm font-black text-[#CC0000]">
                                          {shippingCost === 0 ? 'FREE' : formatCurrency(shippingCost, storeSettings, currencies)}
                                        </span>
                                      </div>
                                    </label>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div className="text-center py-6 text-sm font-bold text-gray-400 bg-gray-50 border border-gray-200">
                              NO SHIPPING METHODS AVAILABLE
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Order Notes */}
                      <div className="mt-8 pt-8 border-t border-gray-200">
                        <label htmlFor="order-notes" className={labelClass}>Installation Notes (Optional)</label>
                        <textarea
                          id="order-notes"
                          rows={4}
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          placeholder="Any special installation instructions or requirements"
                          className={`${inputClass()} resize-y min-h-[100px]`}
                        />
                      </div>

                      <div className="flex justify-end pt-8">
                        <button
                          type="submit"
                          className="!bg-[#CC0000] hover:!bg-[#A30000] !text-white px-8 py-4 font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none w-full sm:w-auto !border-none"
                        >
                          Review Order
                        </button>
                      </div>
                    </form>
                    </div>
                  </div>
                )}

                {/* Review Step */}
                {currentStep === 'review' && (
                  <div className="bg-white border border-gray-200 shadow-sm">
                    <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200">
                      <ShoppingCart className="h-5 w-5 text-[#CC0000]" />
                      <h2 className="text-base font-black tracking-[0.1em] uppercase text-[#111827]">Review Your Order</h2>
                    </div>

                    <div className="p-6 space-y-8">
                      {/* Order Items */}
                      <div>
                        <h3 className="text-sm font-black tracking-[0.1em] uppercase text-[#111827] mb-4">Performance Parts</h3>

                        <div className="space-y-4">
                          {cartItems.map((item) => {
                            const itemPrice = parseFloat(String(item.sale_price || item.price));
                            const itemTotal = itemPrice * item.quantity;

                            return (
                              <div key={item.id} className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4 border border-gray-200 bg-white">
                                <div className="h-20 w-20 shrink-0 border border-gray-200 bg-[#F4F5F7] flex items-center justify-center">
                                  <img
                                    className="h-full w-full object-cover mix-blend-multiply"
                                    src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/400x400/f5f5f5/666666?text=${encodeURIComponent(item.name)}`}
                                    alt={item.name}
                                  />
                                </div>
                                <div className="flex-1 text-center sm:text-left">
                                  <div className="text-base font-black tracking-tight text-[#111827] uppercase">{item.name}</div>
                                  {item.variants && Object.keys(typeof item.variants === 'string' ? JSON.parse(item.variants) : item.variants).length > 0 && (
                                    <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 mt-2">
                                      {Object.entries(typeof item.variants === 'string' ? JSON.parse(item.variants) : item.variants).map(([key, value]: [string, any]) => (
                                        <span key={key} className="bg-white text-[#111827] border border-gray-200 px-2 py-0.5 text-[10px] font-bold tracking-[0.1em] uppercase">
                                          {key}: {value}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  <div className="text-xs font-bold text-gray-500 uppercase tracking-[0.1em] mt-2">
                                    Qty: <span className="text-[#111827]">{item.quantity}</span>
                                  </div>
                                </div>
                                <div className="text-lg font-black text-[#111827]">
                                  {formatCurrency(itemTotal as any, storeSettings as any, currencies as any)}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Delivery Information */}
                      <div>
                        <h3 className="text-sm font-black tracking-[0.1em] uppercase text-[#111827] mb-4">Delivery Information</h3>

                        <div className="border border-gray-200 bg-white p-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                              <p className="text-[10px] font-black tracking-[0.1em] uppercase text-[#CC0000] mb-3">Contact Details</p>
                              <div className="space-y-1 text-sm font-medium text-[#111827]">
                                <p>{shippingFirstName} {shippingLastName}</p>
                                <p>{shippingEmail}</p>
                                <p>{shippingPhone}</p>
                              </div>
                            </div>
                            <div>
                              <p className="text-[10px] font-black tracking-[0.1em] uppercase text-[#CC0000] mb-3">Delivery Address</p>
                              <div className="space-y-1 text-sm font-medium text-[#111827]">
                                <p>{shippingStreet}</p>
                                <p>{selectedCityName}, {selectedStateName} {shippingZip}</p>
                                <p>{selectedCountryName}</p>
                              </div>
                            </div>
                          </div>
                          <div className="mt-6 pt-6 border-t border-gray-200">
                            <p className="text-[10px] font-black tracking-[0.1em] uppercase text-[#CC0000] mb-3">Delivery Method</p>
                            <p className="text-sm font-medium text-[#111827]">
                              {selectedShipping ? `${selectedShipping.name} (${selectedShipping.delivery_time || 'Standard delivery'})` : 'No shipping method selected'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Order Notes */}
                      {orderNotes && (
                        <div>
                          <h3 className="text-sm font-black tracking-[0.1em] uppercase text-[#111827] mb-4">Installation Notes</h3>
                          <div className="border border-gray-200 bg-white p-6">
                            <p className="text-sm font-medium text-[#111827]">{orderNotes}</p>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row justify-between gap-4 pt-8 border-t border-gray-200">
                        <button
                          type="button"
                          onClick={() => setCurrentStep('shipping')}
                          className="border border-[#111827] text-[#111827] px-6 py-4 font-bold text-xs tracking-[0.1em] uppercase hover:bg-[#111827] hover:text-white transition-colors rounded-none w-full sm:w-auto text-center"
                        >
                          Back to Delivery
                        </button>
                        <button
                          type="button"
                          onClick={() => setCurrentStep('payment')}
                          className="bg-[#CC0000] hover:bg-[#A30000] text-white px-8 py-4 font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none w-full sm:w-auto text-center"
                        >
                          Continue to Payment
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Payment Step */}
                {currentStep === 'payment' && (
                  <div className="bg-white border border-gray-200 shadow-sm">
                    <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200">
                      <CreditCard className="h-5 w-5 text-[#CC0000]" />
                      <h2 className="text-base font-black tracking-[0.1em] uppercase text-[#111827]">Payment Details</h2>
                    </div>

                    <div className="p-6 space-y-8">
                      {/* Billing Address */}
                      <div>
                        <h3 className="text-sm font-black tracking-[0.1em] uppercase text-[#111827] mb-4">Billing Address</h3>

                        <div className="flex items-center mb-6">
                          <input
                            id="same-as-shipping"
                            type="checkbox"
                            checked={sameAsShipping}
                            onChange={(e) => setSameAsShipping(e.target.checked)}
                            className="h-4 w-4 text-[#CC0000] focus:ring-[#CC0000] border-gray-300"
                          />
                          <label htmlFor="same-as-shipping" className="ml-3 block text-sm text-[#111827] font-bold">
                            Same as delivery address
                          </label>
                        </div>

                        {!sameAsShipping && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-6 border border-gray-200 bg-gray-50">
                            <div>
                              <label className={labelClass}>First Name *</label>
                              <input type="text" value={billingFirstName} onChange={(e) => setBillingFirstName(e.target.value)} className={inputClass()} />
                            </div>
                            <div>
                              <label className={labelClass}>Last Name *</label>
                              <input type="text" value={billingLastName} onChange={(e) => setBillingLastName(e.target.value)} className={inputClass()} />
                            </div>
                            <div>
                              <label className={labelClass}>Email Address *</label>
                              <input type="email" value={billingEmail} onChange={(e) => setBillingEmail(e.target.value)} className={inputClass()} />
                            </div>
                            <div>
                              <label className={labelClass}>Phone Number *</label>
                              <input type="tel" value={billingPhone} onChange={(e) => setBillingPhone(e.target.value)} className={inputClass()} />
                            </div>
                            <div className="md:col-span-2">
                              <label className={labelClass}>Street Address *</label>
                              <input type="text" value={billingStreet} onChange={(e) => setBillingStreet(e.target.value)} className={inputClass()} />
                            </div>
                            <div>
                              <label className={labelClass}>Country *</label>
                              <select value={billingCountry} onChange={(e) => handleBillingCountryChange(e.target.value)} className={inputClass()}>
                                <option value="">Select Country</option>
                                {countries?.map((country: any) => (
                                  <option key={country.id} value={country.id.toString()}>{country.name}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={labelClass}>State / Province *</label>
                              <select value={billingState} onChange={(e) => handleBillingStateChange(e.target.value)} disabled={!billingCountry || loadingBillingStates} className={inputClass()}>
                                <option value="">{loadingBillingStates ? 'Loading...' : 'Select State'}</option>
                                {billingStates.map((state: any) => (
                                  <option key={state.id} value={state.id.toString()}>{state.name}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={labelClass}>City *</label>
                              <select value={billingCity} onChange={(e) => { const c = billingCities.find((x: any) => x.id.toString() === e.target.value); setSelectedBillingCityName(c?.name || ''); setBillingCity(e.target.value); }} disabled={!billingState || loadingBillingCities} className={inputClass()}>
                                <option value="">{loadingBillingCities ? 'Loading...' : 'Select City'}</option>
                                {billingCities.map((city: any) => (
                                  <option key={city.id} value={city.id.toString()}>{city.name}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={labelClass}>ZIP / Postal Code *</label>
                              <input type="text" value={billingZip} onChange={(e) => setBillingZip(e.target.value)} className={inputClass()} />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Payment Methods */}
                      <div>
                        <h3 className="text-sm font-black tracking-[0.1em] uppercase text-[#111827] mb-4">Payment Method</h3>

                        <div className="space-y-4">
                          {/* Cash on Delivery */}
                          {enabledPaymentMethods.cod && (
                            <div className={`relative border p-4 cursor-pointer transition-all duration-300 ${paymentMethod === 'cod' ? 'border-[#CC0000] bg-red-50/50' : 'border-gray-200 hover:border-[#CC0000]'}`}>
                              <div className="flex items-start">
                                <input
                                  id="payment-cod"
                                  name="payment-method"
                                  type="radio"
                                  checked={paymentMethod === 'cod'}
                                  onChange={() => setPaymentMethod('cod')}
                                  className="h-4 w-4 text-[#CC0000] focus:ring-[#CC0000] border-gray-300 mt-1 cursor-pointer"
                                />
                                <label htmlFor="payment-cod" className="ml-3 flex-1 cursor-pointer">
                                  <span className="block text-sm font-black text-[#111827]">Cash on Delivery</span>
                                  <span className="block text-xs font-bold text-gray-500 mt-1">Pay when your parts are delivered</span>
                                </label>
                              </div>
                            </div>
                          )}

                          {/* WhatsApp Payment Option */}
                          {enabledPaymentMethods.whatsapp && (
                            <div className={`relative border p-4 cursor-pointer transition-all duration-300 ${paymentMethod === 'whatsapp' ? 'border-[#CC0000] bg-red-50/50' : 'border-gray-200 hover:border-[#CC0000]'}`}>
                              <div className="flex items-start">
                                <input
                                  id="payment-whatsapp"
                                  name="payment-method"
                                  type="radio"
                                  checked={paymentMethod === 'whatsapp'}
                                  onChange={() => setPaymentMethod('whatsapp')}
                                  className="h-4 w-4 text-[#CC0000] focus:ring-[#CC0000] border-gray-300 mt-1 cursor-pointer"
                                />
                                <label htmlFor="payment-whatsapp" className="ml-3 flex-1 cursor-pointer">
                                  <span className="block text-sm font-black text-[#111827]">WhatsApp</span>
                                  <span className="block text-xs font-bold text-gray-500 mt-1">Complete payment via WhatsApp</span>
                                </label>
                              </div>
                            </div>
                          )}

                          {/* Telegram Payment Option */}
                          {enabledPaymentMethods.telegram && (
                            <div className={`relative border p-4 cursor-pointer transition-all duration-300 ${paymentMethod === 'telegram' ? 'border-[#CC0000] bg-red-50/50' : 'border-gray-200 hover:border-[#CC0000]'}`}>
                              <div className="flex items-start">
                                <input
                                  id="payment-telegram"
                                  name="payment-method"
                                  type="radio"
                                  checked={paymentMethod === 'telegram'}
                                  onChange={() => setPaymentMethod('telegram')}
                                  className="h-4 w-4 text-[#CC0000] focus:ring-[#CC0000] border-gray-300 mt-1 cursor-pointer"
                                />
                                <label htmlFor="payment-telegram" className="ml-3 flex-1 cursor-pointer">
                                  <span className="block text-sm font-black text-[#111827]">Telegram</span>
                                  <span className="block text-xs font-bold text-gray-500 mt-1">Complete payment via Telegram</span>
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
                              <div key={method} className={`relative border p-4 cursor-pointer transition-all duration-300 ${paymentMethod === method ? 'border-[#CC0000] bg-red-50/50' : 'border-gray-200 hover:border-[#CC0000]'}`}>
                                <div className="flex items-start">
                                  <input
                                    id={`payment-${method}`}
                                    name="payment-method"
                                    type="radio"
                                    checked={paymentMethod === method}
                                    onChange={() => setPaymentMethod(method)}
                                    className="h-4 w-4 text-[#CC0000] focus:ring-[#CC0000] border-gray-300 mt-1 cursor-pointer"
                                  />
                                  <label htmlFor={`payment-${method}`} className="ml-3 flex-1 cursor-pointer">
                                    <span className="block text-sm font-black text-[#111827]">
                                      {methodNames[method] || method.charAt(0).toUpperCase() + method.slice(1)}
                                    </span>
                                    <span className="block text-xs font-bold text-gray-500 mt-1">
                                      {method === 'bank' ? 'Transfer payment to our bank account' : `Pay securely with ${methodNames[method] || method}`}
                                    </span>
                                  </label>
                                </div>

                                {/* Bank Transfer Details */}
                                {method === 'bank' && paymentMethod === 'bank' && config.details && (
                                  <div className="mt-4 p-5 bg-gray-50 border border-gray-200">
                                    <h4 className="text-[10px] font-black tracking-[0.1em] uppercase text-[#CC0000] mb-2">Bank Transfer Details</h4>
                                    <div className="text-sm text-[#111827] font-medium whitespace-pre-line font-mono mb-6">
                                      {config.details}
                                    </div>
                                    {/* File Upload for Bank Transfer */}
                                    <div className="border-t border-gray-200 pt-5">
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
                                        className={`block w-full text-sm text-[#111827] font-medium border ${paymentErrors.bankTransferFile ? 'border-[#CC0000]' : 'border-gray-200'} cursor-pointer bg-white focus:outline-none focus:border-[#CC0000] transition-colors p-3`}
                                      />
                                      {paymentErrors.bankTransferFile && (
                                        <p className="mt-2 text-xs text-[#CC0000] font-bold">{paymentErrors.bankTransferFile}</p>
                                      )}
                                      {bankTransferFile && (
                                        <p className="mt-2 text-xs text-green-600 font-bold">✓ {bankTransferFile.name} selected</p>
                                      )}
                                      <p className="mt-2 text-[10px] tracking-wide text-gray-500 font-bold uppercase">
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
                          <h3 className="text-sm font-black tracking-[0.1em] uppercase text-[#111827] mb-4">WhatsApp Details</h3>
                          <div>
                            <label htmlFor="whatsapp-number" className={labelClass}>WhatsApp Number *</label>
                            <input
                              id="whatsapp-number"
                              type="tel"
                              value={whatsappNumber}
                              onChange={handleWhatsAppNumberChange}
                              placeholder="+1234567890"
                              className={inputClass(!!paymentErrors.whatsappNumber)}
                            />
                            {paymentErrors.whatsappNumber && (
                              <p className="mt-1 text-xs text-[#CC0000] font-bold">{paymentErrors.whatsappNumber}</p>
                            )}
                            <p className="mt-2 text-xs font-bold text-gray-500">
                              Enter your WhatsApp number with country code (e.g., +1234567890)
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row justify-between gap-4 pt-8 border-t border-gray-200">
                        <button
                          type="button"
                          onClick={() => setCurrentStep('review')}
                          className="border border-[#111827] text-[#111827] px-6 py-4 font-bold text-xs tracking-[0.1em] uppercase hover:bg-[#111827] hover:text-white transition-colors rounded-none w-full sm:w-auto text-center"
                        >
                          Back to Review
                        </button>
                        <button
                          type="button"
                          onClick={handlePlaceOrder}
                          className="bg-[#CC0000] hover:bg-[#A30000] text-white px-8 py-4 font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none w-full sm:w-auto text-center flex items-center justify-center gap-2"
                        >
                          <Lock className="w-4 h-4" />
                          Complete Order
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Summary Sidebar */}
              <div className="w-full lg:w-[35%] xl:w-[30%]">
                <div className="bg-[#F4F5F7] border border-gray-200 p-6 lg:p-8 sticky top-8">
                  <div className="flex items-center gap-3 mb-6">
                    <Settings className="h-5 w-5 text-[#CC0000]" />
                    <h2 className="text-base font-black tracking-[0.1em] uppercase text-[#111827]">Order Summary</h2>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-4 mb-8">
                    {cartItems.map((item) => {
                      const itemPrice = parseFloat(String(item.sale_price || item.price));

                      return (
                        <div key={item.id} className="flex items-start gap-3">
                          <div className="h-14 w-14 shrink-0 border border-gray-200 bg-white flex items-center justify-center">
                            <img
                              src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/400x400/f5f5f5/666666?text=${encodeURIComponent(item.name)}`}
                              alt={item.name}
                              className="h-full w-full object-cover mix-blend-multiply"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-black text-[#111827] uppercase tracking-tight truncate">{item.name}</p>
                            {item.variants && Object.keys(typeof item.variants === 'string' ? JSON.parse(item.variants) : item.variants).length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {Object.entries(typeof item.variants === 'string' ? JSON.parse(item.variants) : item.variants).map(([key, value]: [string, any]) => (
                                  <span key={key} className="bg-white border border-gray-200 text-[#111827] px-1.5 py-0.5 text-[9px] font-bold tracking-[0.1em] uppercase">
                                    {key}: {value}
                                  </span>
                                ))}
                              </div>
                            )}
                            <p className="text-[10px] font-bold text-gray-500 mt-1 uppercase tracking-wide">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-black text-[#111827] shrink-0">
                            {formatCurrency((itemPrice * item.quantity) as any, storeSettings as any, currencies as any)}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* General Payment Errors */}
                  {paymentErrors.general && (
                    <div className="mb-6">
                      <div className="p-4 text-xs font-bold text-[#CC0000] bg-red-50 border border-[#CC0000] uppercase">
                        {paymentErrors.general}
                      </div>
                    </div>
                  )}

                  {/* Coupon Code - Styled like Cart */}
                  <div className="mb-8 pb-6 border-b border-gray-300">
                    <label className="block text-[10px] font-bold tracking-[0.1em] text-[#111827] uppercase mb-2">
                      PROMO CODE
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="ENTER CODE"
                        disabled={couponApplied}
                        className="flex-1 px-4 py-3 bg-white border border-[#111827] text-[#111827] font-bold text-xs tracking-[0.1em] uppercase placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-[#CC0000] rounded-none disabled:bg-gray-100 disabled:text-gray-500"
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
                        className={`px-6 py-3 font-bold text-xs tracking-[0.1em] uppercase transition-colors rounded-none whitespace-nowrap text-white ${
                          couponApplied
                            ? '!bg-[#111827] hover:!bg-black'
                            : '!bg-[#CC0000] hover:!bg-[#A30000]'
                        } !border-none`}
                      >
                        {couponApplied ? 'REMOVE' : 'APPLY'}
                      </button>
                    </div>
                    {couponApplied && (
                      <div className="mt-2 text-[10px] font-bold tracking-[0.1em] uppercase text-green-600 flex items-center gap-1">
                        <Zap className="w-3 h-3" /> APPLIED SUCCESSFULLY
                      </div>
                    )}
                  </div>

                  {/* Price Summary */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <p className="font-bold tracking-[0.1em] uppercase text-gray-500">Subtotal</p>
                      <p className="font-black text-[#111827]">{formatCurrency(parseFloat(String(updatedCartSummary.subtotal)) as any, storeSettings, currencies)}</p>
                    </div>

                    {updatedCartSummary.discount > 0 && (
                      <div className="flex justify-between items-center text-sm text-[#CC0000]">
                        <p className="font-bold tracking-[0.1em] uppercase">Discount</p>
                        <p className="font-black">-{formatCurrency(parseFloat(String(updatedCartSummary.discount)) as any, storeSettings, currencies)}</p>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-sm">
                      <p className="font-bold tracking-[0.1em] uppercase text-gray-500">Shipping</p>
                      <p className="font-black text-[#111827]">{selectedShippingId ? (parseFloat(String(updatedCartSummary.shipping)) === 0 ? 'FREE' : formatCurrency(parseFloat(String(updatedCartSummary.shipping)) as any, storeSettings, currencies)) : 'Select method'}</p>
                    </div>

                    <div className="flex justify-between items-center text-sm">
                      <p className="font-bold tracking-[0.1em] uppercase text-gray-500">Tax</p>
                      <p className="font-black text-[#111827]">{formatCurrency(parseFloat(String(updatedCartSummary.tax)) as any, storeSettings, currencies)}</p>
                    </div>

                    <div className="flex justify-between items-center text-base pt-4 border-t border-gray-200">
                      <p className="font-black tracking-[0.1em] uppercase text-[#111827]">Total</p>
                      <p className="font-black text-[#CC0000] text-xl">{formatCurrency(parseFloat(String(updatedCartSummary.total)) as any, storeSettings, currencies)}</p>
                    </div>
                  </div>

                  {/* Secure Checkout */}
                  <div className="mt-8 pt-6 border-t border-gray-200 flex items-center justify-center gap-2">
                    <Lock className="h-3 w-3 text-[#CC0000]" />
                    <p className="text-[10px] font-bold text-gray-400 tracking-[0.1em] uppercase">Secure & Protected Checkout</p>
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

export default CarsCheckout;