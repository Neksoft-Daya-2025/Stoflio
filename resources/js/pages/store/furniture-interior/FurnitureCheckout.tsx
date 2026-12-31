import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ChevronRight, User, Mail, Phone, MapPin, Check, Lock, ShoppingCart, Package, CreditCard } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { handleOrderPlacement as handleCashfreeOrderPlacement } from '@/utils/cashfree-payment';
import { handleOrderPlacement as handleRazorpayOrderPlacement } from '@/utils/razorpay-payment';
import { handleOrderPlacement as handleFlutterwaveOrderPlacement } from '@/utils/flutterwave-payment';
import { toast } from '@/components/custom-toast';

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

interface FurnitureCheckoutProps {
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

function FurnitureCheckout({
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
}: FurnitureCheckoutProps) {
  const { props } = usePage();
  const storeSettings = (props.storeSettings || {}) as any;
  const currencies = (props.currencies || []) as any[];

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

  const renderVariants = (item: any) => {
    let variants = null;
    if (item.variants) {
      if (typeof item.variants === 'object' && item.variants !== null) {
        variants = item.variants;
      } else if (typeof item.variants === 'string') {
        try {
          variants = JSON.parse(item.variants);
        } catch (e) {
          variants = null;
        }
      }
    }

    if (!variants || typeof variants !== 'object' || Object.keys(variants).length === 0) return null;

    return (
      <div className="flex flex-wrap gap-2 mt-1">
        {Object.entries(variants).map(([key, value]: [string, any]) => (
          <span key={key} className="text-xs text-amber-800 bg-amber-100 px-2 py-1 rounded font-medium">
            {key}: {value}
          </span>
        ))}
      </div>
    );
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
  const [selectedBillingCountryName, setSelectedBillingCountryName] = useState('');
  const [selectedBillingStateName, setSelectedBillingStateName] = useState('');
  const [selectedBillingCityName, setSelectedBillingCityName] = useState('');
  const [selectedShippingId, setSelectedShippingId] = useState<number | null>(null);
  const [shippingErrors, setShippingErrors] = useState<Record<string, string>>({});

  // Initialize country/state/city names on component load
  React.useEffect(() => {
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
  const [billingStates, setBillingStates] = useState<any[]>([]);
  const [billingCities, setBillingCities] = useState<any[]>([]);
  const [loadingBillingStates, setLoadingBillingStates] = useState(false);
  const [loadingBillingCities, setLoadingBillingCities] = useState(false);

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

  // Load states when states array is populated and we have a selected state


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
        theme="furniture-interior"
      >
        {/* Breadcrumb Navigation */}
        <section className="border-b border-[#2C2A28]/5 bg-[#F5F2EC]/50 py-4">
          <div className="container mx-auto px-6 lg:px-12">
            <nav className="flex items-center text-sm font-light overflow-x-auto no-scrollbar">
              <Link href={generateStoreUrl('store.home', store)} className="text-[#2C2A28]/60 hover:text-[#9A7E64] transition-colors whitespace-nowrap">
                Home
              </Link>
              <span className="mx-3 text-[#2C2A28]/30 font-light shrink-0">/</span>
              <span className="text-[#2C2A28] font-light shrink min-w-0">
                Checkout
              </span>
            </nav>
          </div>
        </section>

        {/* Banner Section */}
        <section className="bg-[#2C2A28] py-12 lg:py-16">
          <div className="container mx-auto px-6 lg:px-12 text-center">
            <h1 className="text-2xl sm:text-3xl lg:text-5xl font-serif text-[#F5F2EC] max-w-4xl mx-auto mb-4">
              Secure Checkout
            </h1>
          </div>
        </section>

        {/* Checkout Steps - Furniture Style */}
        <div className="bg-[#F5F2EC]/50 py-12 border-b border-[#2C2A28]/5">
          <div className="container mx-auto px-6 lg:px-12">
            <div className="max-w-3xl mx-auto">
              <div className="flex justify-between items-center">
                {steps.map((step, stepIdx) => {
                  const isActive = currentStep === step.id;
                  const isCompleted = steps.findIndex(s => s.id === currentStep) > stepIdx;
                  const Icon = step.icon;

                  return (
                    <div key={step.id} className="flex items-center w-full">
                      <div className="flex flex-col items-center flex-shrink-0 z-10 relative">
                        <div
                          className={`
                            w-14 h-14 rounded-full flex items-center justify-center border transition-all duration-500
                            ${isCompleted ? 'bg-[#2C2A28] border-[#2C2A28]' : isActive ? 'border-[#9A7E64] bg-white' : 'border-[#E8E4DE] bg-white'}
                          `}
                        >
                          {isCompleted ? (
                            <Check className="h-6 w-6 text-white" />
                          ) : (
                            <Icon className={`h-6 w-6 transition-colors duration-500 ${isActive ? 'text-[#9A7E64]' : 'text-[#2C2A28]/30'}`} />
                          )}
                        </div>
                        <span
                          className={`
                            absolute -bottom-8 whitespace-nowrap text-xs font-serif tracking-wider
                            ${isActive ? 'text-[#9A7E64]' : isCompleted ? 'text-[#2C2A28]' : 'text-[#2C2A28]/40'}
                          `}
                        >
                          {step.name}
                        </span>
                      </div>
                      {stepIdx < steps.length - 1 && (
                        <div className={`flex-1 h-[1px] -ml-2 -mr-2 z-0 ${isCompleted ? 'bg-[#2C2A28]' : 'bg-[#E8E4DE]'} transition-colors duration-500`}></div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white py-16 lg:py-24">
          <div className="container mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
              {/* Main Content */}
              <div className="lg:col-span-2">
                {/* Shipping Step */}
                {currentStep === 'shipping' && (
                  <div className="bg-[#F5F2EC]/30 rounded-[2rem] border border-[#2C2A28]/5 p-5 sm:p-8 lg:p-12">
                    <div className="mb-10 text-center">
                      <h2 className="text-2xl sm:text-3xl font-serif text-[#2C2A28] mb-3">Delivery Information</h2>
                      <p className="text-[#2C2A28]/60 font-light text-lg">
                        Where should we deliver your order?
                      </p>
                    </div>

                    <form onSubmit={handleShippingSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* First Name */}
                        <div>
                          <label htmlFor="shipping-first-name" className="block text-sm font-serif text-[#2C2A28] mb-2">
                            First Name *
                          </label>
                          <input
                            id="shipping-first-name"
                            type="text"
                            value={shippingFirstName}
                            onChange={(e) => setShippingFirstName(e.target.value)}
                            className={`block w-full px-5 py-3 border rounded-full bg-white ${shippingErrors.shippingFirstName ? 'border-red-500' : 'border-[#E8E4DE]'
                              } focus:outline-none focus:border-[#9A7E64] transition-colors`}
                          />
                          {shippingErrors.shippingFirstName && (
                            <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingFirstName}</p>
                          )}
                        </div>

                        {/* Last Name */}
                        <div>
                          <label htmlFor="shipping-last-name" className="block text-sm font-serif text-[#2C2A28] mb-2">
                            Last Name *
                          </label>
                          <input
                            id="shipping-last-name"
                            type="text"
                            value={shippingLastName}
                            onChange={(e) => setShippingLastName(e.target.value)}
                            className={`block w-full px-5 py-3 border rounded-full bg-white ${shippingErrors.shippingLastName ? 'border-red-500' : 'border-[#E8E4DE]'
                              } focus:outline-none focus:border-[#9A7E64] transition-colors`}
                          />
                          {shippingErrors.shippingLastName && (
                            <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingLastName}</p>
                          )}
                        </div>

                        {/* Email */}
                        <div>
                          <label htmlFor="shipping-email" className="block text-sm font-serif text-[#2C2A28] mb-2">
                            Email Address *
                          </label>
                          <input
                            id="shipping-email"
                            type="email"
                            value={shippingEmail}
                            onChange={(e) => setShippingEmail(e.target.value)}
                            className={`block w-full px-5 py-3 border rounded-full bg-white ${shippingErrors.shippingEmail ? 'border-red-500' : 'border-[#E8E4DE]'
                              } focus:outline-none focus:border-[#9A7E64] transition-colors`}
                          />
                          {shippingErrors.shippingEmail && (
                            <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingEmail}</p>
                          )}
                        </div>

                        {/* Phone */}
                        <div>
                          <label htmlFor="shipping-phone" className="block text-sm font-serif text-[#2C2A28] mb-2">
                            Phone Number *
                          </label>
                          <input
                            id="shipping-phone"
                            type="tel"
                            value={shippingPhone}
                            onChange={(e) => setShippingPhone(e.target.value)}
                            className={`block w-full px-5 py-3 border rounded-full bg-white ${shippingErrors.shippingPhone ? 'border-red-500' : 'border-[#E8E4DE]'
                              } focus:outline-none focus:border-[#9A7E64] transition-colors`}
                          />
                          {shippingErrors.shippingPhone && (
                            <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingPhone}</p>
                          )}
                        </div>

                        {/* Street Address */}
                        <div className="md:col-span-2">
                          <label htmlFor="shipping-street" className="block text-sm font-serif text-[#2C2A28] mb-2">
                            Street Address *
                          </label>
                          <input
                            id="shipping-street"
                            type="text"
                            value={shippingStreet}
                            onChange={(e) => setShippingStreet(e.target.value)}
                            className={`block w-full px-5 py-3 border rounded-full bg-white ${shippingErrors.shippingStreet ? 'border-red-500' : 'border-[#E8E4DE]'
                              } focus:outline-none focus:border-[#9A7E64] transition-colors`}
                          />
                          {shippingErrors.shippingStreet && (
                            <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingStreet}</p>
                          )}
                        </div>

                        {/* Country */}
                        <div>
                          <label htmlFor="shipping-country" className="block text-sm font-serif text-[#2C2A28] mb-2">
                            Country *
                          </label>
                          <select
                            id="shipping-country"
                            value={shippingCountry}
                            onChange={(e) => handleShippingCountryChange(e.target.value)}
                            className="block w-full px-5 py-3 border border-[#E8E4DE] bg-white rounded-full focus:outline-none focus:border-[#9A7E64] transition-colors"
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
                          <label htmlFor="shipping-state" className="block text-sm font-serif text-[#2C2A28] mb-2">
                            State / Province *
                          </label>
                          <select
                            id="shipping-state"
                            value={shippingState}
                            onChange={(e) => handleShippingStateChange(e.target.value)}
                            disabled={!shippingCountry || loadingStates}
                            className={`block w-full px-5 py-3 border bg-white rounded-full ${shippingErrors.shippingState ? 'border-red-500' : 'border-[#E8E4DE]'
                              } focus:outline-none focus:border-[#9A7E64] transition-colors`}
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
                          <label htmlFor="shipping-city" className="block text-sm font-serif text-[#2C2A28] mb-2">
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
                            className={`block w-full px-5 py-3 border bg-white rounded-full ${shippingErrors.shippingCity ? 'border-red-500' : 'border-[#E8E4DE]'
                              } focus:outline-none focus:border-[#9A7E64] transition-colors`}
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
                          <label htmlFor="shipping-zip" className="block text-sm font-serif text-[#2C2A28] mb-2">
                            ZIP / Postal Code *
                          </label>
                          <input
                            id="shipping-zip"
                            type="text"
                            value={shippingZip}
                            onChange={(e) => setShippingZip(e.target.value)}
                            className={`block w-full px-5 py-3 border bg-white rounded-full ${shippingErrors.shippingZip ? 'border-red-500' : 'border-[#E8E4DE]'
                              } focus:outline-none focus:border-[#9A7E64] transition-colors`}
                          />
                          {shippingErrors.shippingZip && (
                            <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingZip}</p>
                          )}
                        </div>
                      </div>

                      {/* Shipping Methods */}
                      <div className="mt-10">
                        <h3 className="text-lg sm:text-xl font-serif text-[#2C2A28] mb-5">Delivery Method</h3>

                        <div className="space-y-3">
                          {shippingMethods.length > 0 ? (
                            shippingMethods.map((method) => {
                              const shippingCost = method.type === 'free_shipping' && cartSummary.subtotal >= (method.min_order_amount || 0)
                                ? 0
                                : method.cost + (method.handling_fee || 0);

                              return (
                                <div key={method.id} className={`relative border rounded-[2rem] p-5 cursor-pointer transition-colors duration-500 ${selectedShippingId === method.id ? 'border-[#9A7E64] bg-white' : 'border-[#E8E4DE] bg-white hover:border-[#9A7E64]/50'
                                  }`}>
                                  <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                                    <input
                                      id={`shipping-${method.id}`}
                                      name="shipping-method"
                                      type="radio"
                                      checked={selectedShippingId === method.id}
                                      onChange={() => setSelectedShippingId(method.id)}
                                      className="h-4 w-4 text-[#9A7E64] focus:ring-[#9A7E64] border-[#E8E4DE]"
                                    />
                                    <label htmlFor={`shipping-${method.id}`} className="flex-1 cursor-pointer min-w-0">
                                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                        <div className="min-w-0">
                                          <span className="block text-base font-serif text-[#2C2A28] break-words">{method.name}</span>
                                          <span className="block text-sm font-light text-[#2C2A28]/60 mt-0.5">
                                            {method.description || (method.delivery_time ? `Delivery in ${method.delivery_time}` : 'Standard delivery')}
                                          </span>
                                        </div>
                                        <span className="text-lg font-serif text-[#2C2A28]">
                                          {shippingCost === 0 ? 'Free' : formatCurrency(shippingCost as any, storeSettings, currencies)}
                                        </span>
                                      </div>
                                    </label>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <div className="text-center py-8 text-[#2C2A28]/60 font-light border border-[#E8E4DE] rounded-[2rem]">
                              No delivery methods available
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Order Notes */}
                      <div className="mt-10">
                        <label htmlFor="order-notes" className="block text-sm font-serif text-[#2C2A28] mb-2">
                          Special Instructions (Optional)
                        </label>
                        <textarea
                          id="order-notes"
                          rows={4}
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          placeholder="Any special delivery instructions or assembly requests"
                          className="block w-full px-5 py-4 border border-[#E8E4DE] bg-white rounded-3xl focus:outline-none focus:border-[#9A7E64] transition-colors"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row justify-end items-stretch sm:items-center pt-8 gap-4">
                        <button
                          type="submit"
                          className="w-full sm:w-auto !bg-[#2C2A28] text-white px-8 py-4 rounded-full font-light tracking-wide hover:!bg-[#9A7E64] transition-colors duration-500 shadow-sm"
                        >
                          Review Order
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Review Step */}
                {currentStep === 'review' && (
                  <div className="bg-[#F5F2EC]/30 rounded-[2rem] border border-[#2C2A28]/5 p-5 sm:p-8 lg:p-12">
                    <div className="mb-10 text-center">
                      <h2 className="text-2xl sm:text-3xl font-serif text-[#2C2A28] mb-3">Review Your Order</h2>
                      <p className="text-[#2C2A28]/60 font-light text-lg">
                        Please review your order before proceeding to payment.
                      </p>
                    </div>

                    <div className="space-y-10">
                      {/* Order Items */}
                      <div>
                        <h3 className="text-lg sm:text-xl font-serif text-[#2C2A28] mb-5">Your Furniture</h3>

                        <div className="space-y-4">
                          {cartItems.map((item) => {
                            const itemPrice = item.sale_price || item.price;
                            const itemTotal = itemPrice * item.quantity;

                            return (
                              <div key={item.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-4 sm:p-5 bg-white rounded-[2rem] border border-[#E8E4DE]">
                                <div className="h-20 w-20 sm:h-24 sm:w-24 flex-shrink-0 overflow-hidden rounded-full border border-[#E8E4DE]">
                                  <img
                                    className="h-full w-full object-cover"
                                    src={item.cover_image ? getImageUrl(item.cover_image) : `/storage/products/furniture-${item.id || 'default'}.jpg`}
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = `https://placehold.co/600x600/F5F2EC/2C2A28?text=${encodeURIComponent(item.name)}`;
                                    }}
                                    alt={item.name}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="text-base sm:text-lg font-serif text-[#2C2A28] break-words">{item.name}</div>
                                  {renderVariants(item)}
                                  <div className="text-sm font-light text-[#2C2A28]/60 mt-1">Quantity: {item.quantity}</div>
                                </div>
                                <div className="text-base sm:text-lg font-serif text-[#2C2A28] w-full sm:w-auto text-left sm:text-right">
                                  {formatCurrency(itemTotal, storeSettings as any, currencies as any[])}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Delivery Information */}
                      <div>
                        <h3 className="text-lg sm:text-xl font-serif text-[#2C2A28] mb-5">Delivery Information</h3>

                        <div className="bg-white rounded-[2rem] p-5 sm:p-8 border border-[#E8E4DE]">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                              <p className="text-sm font-serif text-[#9A7E64] mb-3">Contact Details</p>
                              <div className="space-y-1 font-light text-[#2C2A28]">
                                <p>{shippingFirstName} {shippingLastName}</p>
                                <p>{shippingEmail}</p>
                                <p>{shippingPhone}</p>
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-serif text-[#9A7E64] mb-3">Delivery Address</p>
                              <div className="space-y-1 font-light text-[#2C2A28]">
                                <p>{shippingStreet}</p>
                                <p>{selectedCityName}, {selectedStateName} {shippingZip}</p>
                                <p>{selectedCountryName}</p>
                              </div>
                            </div>
                          </div>
                          <div className="mt-8 pt-8 border-t border-[#E8E4DE]">
                            <p className="text-sm font-serif text-[#9A7E64] mb-3">Delivery Method</p>
                            <p className="font-light text-[#2C2A28]">
                              {selectedShipping ? `${selectedShipping.name} (${selectedShipping.delivery_time || 'Standard delivery'})` : 'No delivery method selected'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Order Notes */}
                      {orderNotes && (
                        <div>
                          <h3 className="text-lg sm:text-xl font-serif text-[#2C2A28] mb-5">Special Instructions</h3>

                          <div className="bg-white rounded-[2rem] p-5 sm:p-8 border border-[#E8E4DE]">
                            <p className="font-light text-[#2C2A28]">{orderNotes}</p>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center pt-8 border-t border-[#E8E4DE] gap-4">
                        <button
                          type="button"
                          onClick={() => setCurrentStep('shipping')}
                          className="w-full sm:w-auto border border-[#2C2A28] text-[#2C2A28] px-8 py-4 rounded-full font-light tracking-wide hover:bg-[#F5F2EC] transition-colors duration-500"
                        >
                          Back to Delivery
                        </button>
                        <button
                          type="button"
                          onClick={() => setCurrentStep('payment')}
                          className="w-full sm:w-auto !bg-[#2C2A28] text-white px-8 py-4 rounded-full font-light tracking-wide hover:!bg-[#9A7E64] transition-colors duration-500 shadow-sm"
                        >
                          Continue to Payment
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Payment Step */}
                {currentStep === 'payment' && (
                  <div className="bg-[#F5F2EC]/30 rounded-[2rem] border border-[#2C2A28]/5 p-5 sm:p-8 lg:p-12">
                    <div className="mb-10 text-center">
                      <h2 className="text-2xl sm:text-3xl font-serif text-[#2C2A28] mb-3">Payment Details</h2>
                      <p className="text-[#2C2A28]/60 font-light text-lg">
                        Choose your preferred payment method to complete your order.
                      </p>
                    </div>

                    <div className="space-y-10">
                      {/* Billing Address */}
                      <div>
                        <h3 className="text-lg sm:text-xl font-serif text-[#2C2A28] mb-5">Billing Address</h3>

                        <div className="flex items-center mb-6">
                          <input
                            id="same-as-shipping"
                            type="checkbox"
                            checked={sameAsShipping}
                            onChange={(e) => setSameAsShipping(e.target.checked)}
                            className="h-4 w-4 text-[#9A7E64] focus:ring-[#9A7E64] border-[#E8E4DE] rounded"
                          />
                          <label htmlFor="same-as-shipping" className="ml-3 block text-sm font-light text-[#2C2A28]">
                            Same as delivery address
                          </label>
                        </div>

                        {!sameAsShipping && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 sm:p-8 bg-white rounded-[2rem] border border-[#E8E4DE]">
                            {/* Billing First Name */}
                            <div>
                              <label htmlFor="billing-first-name" className="block text-sm font-serif text-[#2C2A28] mb-2">
                                First Name *
                              </label>
                              <input
                                id="billing-first-name"
                                type="text"
                                value={billingFirstName}
                                onChange={(e) => setBillingFirstName(e.target.value)}
                                className={`block w-full px-5 py-3 border rounded-full bg-white ${!billingFirstName ? 'border-[#E8E4DE]' : 'border-[#E8E4DE]'} focus:outline-none focus:border-[#9A7E64] transition-colors`}
                              />
                            </div>

                            {/* Billing Last Name */}
                            <div>
                              <label htmlFor="billing-last-name" className="block text-sm font-serif text-[#2C2A28] mb-2">
                                Last Name *
                              </label>
                              <input
                                id="billing-last-name"
                                type="text"
                                value={billingLastName}
                                onChange={(e) => setBillingLastName(e.target.value)}
                                className={`block w-full px-5 py-3 border rounded-full bg-white ${!billingLastName ? 'border-[#E8E4DE]' : 'border-[#E8E4DE]'} focus:outline-none focus:border-[#9A7E64] transition-colors`}
                              />
                            </div>

                            {/* Billing Email */}
                            <div>
                              <label htmlFor="billing-email" className="block text-sm font-serif text-[#2C2A28] mb-2">
                                Email Address *
                              </label>
                              <input
                                id="billing-email"
                                type="email"
                                value={billingEmail}
                                onChange={(e) => setBillingEmail(e.target.value)}
                                className={`block w-full px-5 py-3 border rounded-full bg-white ${!billingEmail ? 'border-[#E8E4DE]' : 'border-[#E8E4DE]'} focus:outline-none focus:border-[#9A7E64] transition-colors`}
                              />
                            </div>

                            {/* Billing Phone */}
                            <div>
                              <label htmlFor="billing-phone" className="block text-sm font-serif text-[#2C2A28] mb-2">
                                Phone Number *
                              </label>
                              <input
                                id="billing-phone"
                                type="tel"
                                value={billingPhone}
                                onChange={(e) => setBillingPhone(e.target.value)}
                                className={`block w-full px-5 py-3 border rounded-full bg-white ${!billingPhone ? 'border-[#E8E4DE]' : 'border-[#E8E4DE]'} focus:outline-none focus:border-[#9A7E64] transition-colors`}
                              />
                            </div>

                            {/* Billing Street */}
                            <div className="md:col-span-2">
                              <label htmlFor="billing-street" className="block text-sm font-serif text-[#2C2A28] mb-2">
                                Street Address *
                              </label>
                              <input
                                id="billing-street"
                                type="text"
                                value={billingStreet}
                                onChange={(e) => setBillingStreet(e.target.value)}
                                className={`block w-full px-5 py-3 border rounded-full bg-white ${!billingStreet ? 'border-[#E8E4DE]' : 'border-[#E8E4DE]'} focus:outline-none focus:border-[#9A7E64] transition-colors`}
                              />
                            </div>

                            {/* Billing Country */}
                            <div>
                              <label htmlFor="billing-country" className="block text-sm font-serif text-[#2C2A28] mb-2">
                                Country *
                              </label>
                              <select
                                id="billing-country"
                                value={billingCountry}
                                onChange={(e) => handleBillingCountryChange(e.target.value)}
                                className="block w-full px-5 py-3 border border-[#E8E4DE] bg-white rounded-full focus:outline-none focus:border-[#9A7E64] transition-colors"
                              >
                                <option value="">Select Country</option>
                                {countries?.map((country: any) => (
                                  <option key={country.id} value={country.id.toString()}>
                                    {country.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Billing State */}
                            <div>
                              <label htmlFor="billing-state" className="block text-sm font-serif text-[#2C2A28] mb-2">
                                State / Province *
                              </label>
                              <select
                                id="billing-state"
                                value={billingState}
                                onChange={(e) => handleBillingStateChange(e.target.value)}
                                disabled={!billingCountry || loadingBillingStates}
                                className="block w-full px-5 py-3 border border-[#E8E4DE] bg-white rounded-full focus:outline-none focus:border-[#9A7E64] transition-colors"
                              >
                                <option value="">{loadingBillingStates ? 'Loading...' : 'Select State'}</option>
                                {billingStates.map((state: any) => (
                                  <option key={state.id} value={state.id.toString()}>
                                    {state.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Billing City */}
                            <div>
                              <label htmlFor="billing-city" className="block text-sm font-serif text-[#2C2A28] mb-2">
                                City *
                              </label>
                              <select
                                id="billing-city"
                                value={billingCity}
                                onChange={(e) => {
                                  const selectedCity = billingCities.find((c: any) => c.id.toString() === e.target.value);
                                  setSelectedBillingCityName(selectedCity?.name || '');
                                  setBillingCity(e.target.value);
                                }}
                                disabled={!billingState || loadingBillingCities}
                                className="block w-full px-5 py-3 border border-[#E8E4DE] bg-white rounded-full focus:outline-none focus:border-[#9A7E64] transition-colors"
                              >
                                <option value="">{loadingBillingCities ? 'Loading...' : 'Select City'}</option>
                                {billingCities.map((city: any) => (
                                  <option key={city.id} value={city.id.toString()}>
                                    {city.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Billing ZIP */}
                            <div>
                              <label htmlFor="billing-zip" className="block text-sm font-serif text-[#2C2A28] mb-2">
                                ZIP / Postal Code *
                              </label>
                              <input
                                id="billing-zip"
                                type="text"
                                value={billingZip}
                                onChange={(e) => setBillingZip(e.target.value)}
                                className={`block w-full px-5 py-3 border rounded-full bg-white ${!billingZip ? 'border-[#E8E4DE]' : 'border-[#E8E4DE]'} focus:outline-none focus:border-[#9A7E64] transition-colors`}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Payment Methods */}
                      <div>
                        <h3 className="text-lg sm:text-xl font-serif text-[#2C2A28] mb-5">Payment Method</h3>

                        <div className="space-y-3">
                          {/* Cash on Delivery - Only show if enabled */}
                          {enabledPaymentMethods.cod && (
                            <div className={`relative border rounded-[2rem] p-5 cursor-pointer transition-colors duration-500 ${paymentMethod === 'cod' ? 'border-[#9A7E64] bg-white' : 'border-[#E8E4DE] bg-white hover:border-[#9A7E64]/50'
                              }`}>
                              <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                                <input
                                  id="payment-cod"
                                  name="payment-method"
                                  type="radio"
                                  checked={paymentMethod === 'cod'}
                                  onChange={() => setPaymentMethod('cod')}
                                  className="h-4 w-4 text-[#9A7E64] focus:ring-[#9A7E64] border-[#E8E4DE]"
                                />
                                <label htmlFor="payment-cod" className="flex-1 cursor-pointer min-w-0">
                                  <span className="block text-base font-serif text-[#2C2A28]">Cash on Delivery</span>
                                  <span className="block text-sm font-light text-[#2C2A28]/60 mt-0.5">Pay when your furniture is delivered</span>
                                </label>
                              </div>
                            </div>
                          )}

                          {/* WhatsApp Payment Option */}
                          {enabledPaymentMethods.whatsapp && (
                            <div className={`relative border rounded-[2rem] p-5 cursor-pointer transition-colors duration-500 ${paymentMethod === 'whatsapp' ? 'border-[#9A7E64] bg-white' : 'border-[#E8E4DE] bg-white hover:border-[#9A7E64]/50'
                              }`}>
                              <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                                <input
                                  id="payment-whatsapp"
                                  name="payment-method"
                                  type="radio"
                                  checked={paymentMethod === 'whatsapp'}
                                  onChange={() => setPaymentMethod('whatsapp')}
                                  className="h-4 w-4 text-[#9A7E64] focus:ring-[#9A7E64] border-[#E8E4DE]"
                                />
                                <label htmlFor="payment-whatsapp" className="flex-1 cursor-pointer min-w-0">
                                  <span className="block text-base font-serif text-[#2C2A28]">WhatsApp</span>
                                  <span className="block text-sm font-light text-[#2C2A28]/60 mt-0.5">Complete payment via WhatsApp</span>
                                </label>
                              </div>
                            </div>
                          )}

                          {/* Telegram Payment Option - Only show if enabled */}
                          {enabledPaymentMethods.telegram && (
                            <div className={`relative border rounded-[2rem] p-5 cursor-pointer transition-colors duration-500 ${paymentMethod === 'telegram' ? 'border-[#9A7E64] bg-white' : 'border-[#E8E4DE] bg-white hover:border-[#9A7E64]/50'
                              }`}>
                              <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                                <input
                                  id="payment-telegram"
                                  name="payment-method"
                                  type="radio"
                                  checked={paymentMethod === 'telegram'}
                                  onChange={() => setPaymentMethod('telegram')}
                                  className="h-4 w-4 text-[#9A7E64] focus:ring-[#9A7E64] border-[#E8E4DE]"
                                />
                                <label htmlFor="payment-telegram" className="flex-1 cursor-pointer min-w-0">
                                  <span className="block text-base font-serif text-[#2C2A28]">Telegram</span>
                                  <span className="block text-sm font-light text-[#2C2A28]/60 mt-0.5">Complete payment via Telegram</span>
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
                              <div key={method} className={`relative border rounded-[2rem] p-5 cursor-pointer transition-colors duration-500 ${paymentMethod === method ? 'border-[#9A7E64] bg-white' : 'border-[#E8E4DE] bg-white hover:border-[#9A7E64]/50'
                                }`}>
                                <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                                  <input
                                    id={`payment-${method}`}
                                    name="payment-method"
                                    type="radio"
                                    checked={paymentMethod === method}
                                    onChange={() => setPaymentMethod(method)}
                                    className="h-4 w-4 text-[#9A7E64] focus:ring-[#9A7E64] border-[#E8E4DE]"
                                  />
                                  <label htmlFor={`payment-${method}`} className="flex-1 cursor-pointer min-w-0">
                                    <span className="block text-base font-serif text-[#2C2A28]">
                                      {methodNames[method] || method.charAt(0).toUpperCase() + method.slice(1)}
                                    </span>
                                    <span className="block text-sm font-light text-[#2C2A28]/60 mt-0.5">
                                      {method === 'bank' ? 'Transfer payment to our bank account' : `Pay securely with ${methodNames[method] || method}`}
                                    </span>
                                  </label>
                                </div>

                                {/* Bank Transfer Details */}
                                {method === 'bank' && paymentMethod === 'bank' && config.details && (
                                  <div className="mt-5 p-4 sm:p-6 bg-[#F5F2EC]/50 border border-[#2C2A28]/5 rounded-[2rem]">
                                    <h4 className="text-base font-serif text-[#2C2A28] mb-3">Bank Transfer Details</h4>
                                    <div className="text-sm font-light text-[#2C2A28]/80 whitespace-pre-line mb-6">
                                      {config.details}
                                    </div>
                                    {/* File Upload for Bank Transfer */}
                                    <div className="mt-6 border-t border-[#E8E4DE] pt-6">
                                      <label htmlFor="bank-transfer-file" className="block text-sm font-serif text-[#2C2A28] mb-3">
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
                                        className={`block w-full text-sm font-light text-[#2C2A28] border ${paymentErrors.bankTransferFile ? 'border-red-500' : 'border-[#E8E4DE]'} rounded-full cursor-pointer bg-white focus:outline-none p-3`}
                                      />
                                      {paymentErrors.bankTransferFile && (
                                        <p className="mt-2 text-sm text-red-600">{paymentErrors.bankTransferFile}</p>
                                      )}
                                      {bankTransferFile && (
                                        <p className="mt-2 text-sm text-[#9A7E64]">✓ {bankTransferFile.name} selected</p>
                                      )}
                                      <p className="mt-2 text-xs font-light text-[#2C2A28]/60">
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
                          <h3 className="text-lg sm:text-xl font-serif text-[#2C2A28] mb-5">WhatsApp Details</h3>

                          <div>
                            <label htmlFor="whatsapp-number" className="block text-sm font-serif text-[#2C2A28] mb-2">
                              WhatsApp Number *
                            </label>
                            <input
                              id="whatsapp-number"
                              type="tel"
                              value={whatsappNumber}
                              onChange={handleWhatsAppNumberChange}
                              placeholder="+1234567890"
                              className={`block w-full px-5 py-3 border rounded-full bg-white ${paymentErrors.whatsappNumber ? 'border-red-500' : 'border-[#E8E4DE]'
                                } focus:outline-none focus:border-[#9A7E64] transition-colors`}
                            />
                            {paymentErrors.whatsappNumber && (
                              <p className="mt-2 text-sm text-red-600">{paymentErrors.whatsappNumber}</p>
                            )}
                            <p className="mt-2 text-sm font-light text-[#2C2A28]/60">
                              Enter your WhatsApp number with country code (e.g., +1234567890)
                            </p>
                          </div>
                        </div>
                      )}

                      {/* General Payment Errors */}
                      {paymentErrors.general && (
                        <div>
                          <div className="p-5 text-sm text-red-600 bg-red-50 border border-red-200 rounded-[2rem]">
                            {paymentErrors.general}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center pt-8 border-t border-[#E8E4DE] gap-4">
                        <button
                          type="button"
                          onClick={() => setCurrentStep('review')}
                          className="w-full sm:w-auto border border-[#2C2A28] text-[#2C2A28] px-8 py-4 rounded-full font-light tracking-wide hover:bg-[#F5F2EC] transition-colors duration-500"
                        >
                          Back to Review
                        </button>
                        <button
                          type="button"
                          onClick={handlePlaceOrder}
                          className="w-full sm:w-auto !bg-[#2C2A28] text-white px-8 py-4 rounded-full font-light tracking-wide hover:!bg-[#9A7E64] transition-colors duration-500 shadow-sm flex items-center justify-center gap-3"
                        >
                          <Lock className="w-5 h-5" />
                          Complete Order
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="bg-[#F5F2EC]/30 rounded-[2rem] border border-[#2C2A28]/5 p-5 sm:p-8 sticky top-8">
                  <div className="text-center mb-8">
                    <h2 className="text-xl sm:text-2xl font-serif text-[#2C2A28]">Order Summary</h2>
                    <p className="text-[#2C2A28]/60 font-light text-sm mt-1">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart</p>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-5 mb-8">
                    {cartItems.map((item) => {
                      const itemPrice = item.sale_price || item.price;

                      return (
                        <div key={item.id} className="flex items-start sm:items-center gap-4">
                          <div className="h-14 w-14 sm:h-16 sm:w-16 flex-shrink-0 overflow-hidden rounded-full border border-[#E8E4DE]">
                            <img
                              src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/600x600/F5F2EC/2C2A28?text=${encodeURIComponent(item.name)}`}
                              alt={item.name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = `https://placehold.co/600x600/F5F2EC/2C2A28?text=${encodeURIComponent(item.name)}`;
                              }}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm sm:text-base font-serif text-[#2C2A28] break-words">{item.name}</p>
                            {renderVariants(item)}
                            <p className="text-sm font-light text-[#2C2A28]/60 mt-0.5">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm sm:text-base font-serif text-[#2C2A28] text-right">
                            {formatCurrency(parseFloat(String(itemPrice)) * item.quantity, storeSettings as any, currencies as any[])}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Coupon Code */}
                  <div className="mb-8 pb-8 border-b border-[#E8E4DE]">
                    <div className="flex flex-col space-y-3">
                      <label htmlFor="coupon" className="text-sm font-serif text-[#2C2A28]">Coupon Code</label>
                      <div className="flex bg-white rounded-full border border-[#E8E4DE] overflow-hidden">
                        <input
                          type="text"
                          id="coupon"
                          name="coupon"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          placeholder="Enter code"
                          className="flex-grow min-w-0 px-5 py-3 border-none bg-transparent focus:outline-none font-light"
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
                                  toast.success(data.message);
                                } else {
                                  toast.error(data.message);
                                }
                              } catch (error) {
                                toast.error('Error validating coupon. Please try again.');
                              }
                            } else {
                              toast.error('Please enter a coupon code');
                            }
                          }}
                          className={`flex-shrink-0 px-6 py-3 text-sm font-light tracking-wide transition-colors duration-500 ${couponApplied
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : 'bg-[#2C2A28] text-white hover:bg-[#9A7E64]'
                            }`}
                        >
                          {couponApplied ? 'Remove' : 'Apply'}
                        </button>
                      </div>
                      {couponApplied && (
                        <p className="text-sm text-green-600 font-light mt-2">Coupon applied successfully!</p>
                      )}
                    </div>
                  </div>

                  {/* Price Summary */}
                  <div className="space-y-4 font-light">
                    <div className="flex justify-between text-[#2C2A28]/80">
                      <p>Subtotal</p>
                      <p>{formatCurrency(updatedCartSummary.subtotal as any, storeSettings, currencies)}</p>
                    </div>

                    {updatedCartSummary.discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <p>Discount</p>
                        <p>-{formatCurrency(updatedCartSummary.discount as any, storeSettings, currencies)}</p>
                      </div>
                    )}

                    <div className="flex justify-between text-[#2C2A28]/80">
                      <p>Shipping</p>
                      <p>{selectedShippingId ? formatCurrency(updatedCartSummary.shipping as any, storeSettings, currencies) : 'Select method'}</p>
                    </div>

                    <div className="flex justify-between text-[#2C2A28]/80">
                      <p>Tax</p>
                      <p>{formatCurrency(updatedCartSummary.tax as any, storeSettings, currencies)}</p>
                    </div>

                    <div className="flex justify-between text-lg sm:text-xl font-serif text-[#2C2A28] pt-6 border-t border-[#E8E4DE]">
                      <p>Total</p>
                      <p>{formatCurrency(updatedCartSummary.total as any, storeSettings, currencies)}</p>
                    </div>
                  </div>

                  {/* Secure Checkout */}
                  <div className="mt-8 flex flex-wrap items-center justify-center">
                    <Lock className="h-4 w-4 text-[#9A7E64] mr-2" />
                    <p className="text-xs text-[#2C2A28]/60 font-light tracking-wider">Secure & Protected Checkout</p>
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

export default FurnitureCheckout;