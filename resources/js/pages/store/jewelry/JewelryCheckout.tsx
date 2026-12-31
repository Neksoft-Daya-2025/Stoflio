import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ChevronRight, MapPin, Check, Lock, Shield, Star, CreditCard, Truck, Clock, ArrowLeft } from 'lucide-react';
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

interface JewelryCheckoutProps {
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

function JewelryCheckout({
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
}: JewelryCheckoutProps) {
  const { props } = usePage() as any;
  const storeSettings = props.storeSettings || {};
  const currencies = props.currencies || [];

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
    { id: 'shipping', name: 'Delivery', icon: MapPin },
    { id: 'review', name: 'Review', icon: Check },
    { id: 'payment', name: 'Payment', icon: Shield },
  ];

  const [currentStep, setCurrentStep] = useState('shipping');

  // Form states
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
            className={`border px-2 py-0.5 font-semibold text-[11px]  ${isSidebar
              ? 'border-[#EAE0CB]/20 bg-[#EAE0CB]/10 text-[#EAE0CB]/65'
              : 'border-[#0D3830]/15 bg-[#EAE0CB]/55 text-[#0D3830]/70'
              }`}
          >
            {key}: {String(value)}
          </span>
        ))}
      </div>
    );
  };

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

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setShippingErrors({});
    const newErrors: Record<string, string> = {};

    if (!shippingFirstName) newErrors.shippingFirstName = 'First name is required';
    if (!shippingLastName) newErrors.shippingLastName = 'Last name is required';
    if (!shippingEmail) newErrors.shippingEmail = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(shippingEmail)) newErrors.shippingEmail = 'Email is invalid';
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
        storeId={store.id}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
        isLoggedIn={isLoggedIn}
        userName={userName}
        customPages={customPages}
        storeContent={storeContent}
        theme={store.theme}
      >
        <div className="jewelry-checkout-page bg-white">
          <style>{`
            .jewelry-checkout-page .text-yellow-600,
            .jewelry-checkout-page .text-yellow-700,
            .jewelry-checkout-page .text-yellow-500 { color: #0D3830 !important; }
            .jewelry-checkout-page .text-yellow-200,
            .jewelry-checkout-page .text-yellow-100 { color: rgba(234, 224, 203, 0.78) !important; }
            .jewelry-checkout-page .bg-yellow-600,
            .jewelry-checkout-page .bg-yellow-700 { background-color: #0D3830 !important; }
            .jewelry-checkout-page .hover\\:bg-yellow-700:hover { background-color: #082A25 !important; }
            .jewelry-checkout-page .bg-yellow-50,
            .jewelry-checkout-page .bg-yellow-100,
            .jewelry-checkout-page .bg-yellow-50\\/50,
            .jewelry-checkout-page .bg-green-50,
            .jewelry-checkout-page .bg-green-100,
            .jewelry-checkout-page .bg-blue-50 { background-color: rgba(234, 224, 203, 0.36) !important; }
            .jewelry-checkout-page .border-yellow-200,
            .jewelry-checkout-page .border-yellow-300,
            .jewelry-checkout-page .border-yellow-400,
            .jewelry-checkout-page .border-yellow-500,
            .jewelry-checkout-page .border-green-200,
            .jewelry-checkout-page .border-blue-200 { border-color: rgba(13, 56, 48, 0.16) !important; }
            .jewelry-checkout-page .text-green-600,
            .jewelry-checkout-page .text-green-700,
            .jewelry-checkout-page .text-blue-700,
            .jewelry-checkout-page .text-blue-800,
            .jewelry-checkout-page .text-blue-900 { color: #0D3830 !important; }
            .jewelry-checkout-page .hover\\:border-yellow-300:hover,
            .jewelry-checkout-page .hover\\:border-yellow-400:hover,
            .jewelry-checkout-page .hover\\:border-yellow-500:hover,
            .jewelry-checkout-page .focus\\:border-yellow-500:focus { border-color: #0D3830 !important; }
            .jewelry-checkout-page .focus\\:ring-yellow-500:focus { --tw-ring-color: #0D3830 !important; }
            .jewelry-checkout-page .rounded-lg,
            .jewelry-checkout-page .rounded-xl,
            .jewelry-checkout-page .rounded-2xl,
            .jewelry-checkout-page .rounded-full { border-radius: 0 !important; }
            .jewelry-checkout-page .shadow-2xl,
            .jewelry-checkout-page .shadow-xl,
            .jewelry-checkout-page .shadow-lg { box-shadow: none !important; }
            .jewelry-checkout-page input[type="radio"],
            .jewelry-checkout-page input[type="checkbox"] { accent-color: #0D3830; }
          `}</style>

          <div className="border-b border-[#0D3830]/10 bg-[#EAE0CB] py-4">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[#0D3830]/60">
                <Link href={generateStoreUrl('store.home', store)} className="font-semibold transition-colors hover:text-[#0D3830]">Home</Link>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                <Link href={generateStoreUrl('store.cart', store)} className="font-semibold transition-colors hover:text-[#0D3830]">Cart</Link>
                <span className="h-px w-5 bg-[#0D3830]/25" />
                <span className="font-semibold text-[#0D3830]">Checkout</span>
              </div>
            </div>
          </div>

          <section className="border-b border-[#0D3830]/10 bg-[#0D3830] py-10 lg:py-14">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="mx-auto max-w-4xl text-center">
                <h1 className="font-serif text-4xl leading-tight text-[#EAE0CB] md:text-5xl">Checkout</h1>
              </div>
            </div>
          </section>

          <div className="border-b border-[#0D3830]/10 bg-white py-8">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="mx-auto grid max-w-5xl gap-3 md:grid-cols-3">
                {steps.map((step, stepIdx) => {
                  const isActive = currentStep === step.id;
                  const isCompleted = steps.findIndex(s => s.id === currentStep) > stepIdx;
                  const IconComponent = step.icon;

                  return (
                    <div
                      key={step.id}
                      className={`border p-4 transition-colors ${isActive
                        ? 'border-[#0D3830] bg-[#0D3830] text-[#EAE0CB]'
                        : isCompleted
                          ? 'border-[#0D3830] bg-[#EAE0CB] text-[#0D3830]'
                          : 'border-[#0D3830]/15 bg-white text-[#0D3830]/55'
                        }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center border ${isActive ? 'border-[#EAE0CB]/35' : 'border-[#0D3830]/15'}`}>
                          {isCompleted ? (
                            <Check className={`h-5 w-5 ${isActive ? 'text-[#EAE0CB]' : 'text-[#0D3830]'}`} />
                          ) : (
                            <IconComponent className={`h-5 w-5 ${isActive ? 'text-[#EAE0CB]' : 'text-[#0D3830]'}`} />
                          )}
                        </div>
                        <div>
                          <span className="block text-sm font-semibold">{step.name}</span>
                          <span className={`mt-1 block text-xs font-light ${isActive ? 'text-[#EAE0CB]/70' : 'text-[#0D3830]/45'}`}>
                            {isCompleted ? 'Completed' : isActive ? 'Current Step' : 'Pending'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="bg-white py-14 lg:py-20">
            <div className="container mx-auto px-4 lg:px-12">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
              {/* Main Form */}
              <div className="lg:col-span-3">
                <div className="overflow-hidden border border-[#0D3830]/15 bg-white">
                  <div className="p-8 lg:p-10">

                    {/* Shipping Step */}
                    {currentStep === 'shipping' && (
                      <div>
                        <div className="mb-8">
                          <div className="flex items-center mb-4">
                            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                              <MapPin className="w-5 h-5 text-yellow-600" />
                            </div>
                            <div>
                              <h2 className="text-2xl font-light text-gray-800 tracking-wide">Delivery Information</h2>
                              <p className="text-gray-600 font-light text-sm mt-1">
                                Where shall we deliver your exquisite pieces?
                              </p>
                            </div>
                          </div>

                          {/* Progress Indicator */}
                          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                            <div className="flex items-center text-sm text-yellow-700">
                              <Clock className="w-4 h-4 mr-2" />
                              <span>Step 1 of 3 - This should take about 2 minutes</span>
                            </div>
                          </div>
                        </div>

                        <form onSubmit={handleShippingSubmit} className="space-y-8">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="block text-sm font-light text-gray-700 mb-3 tracking-wide">
                                First Name *
                              </label>
                              <input
                                type="text"
                                value={shippingFirstName}
                                onChange={(e) => setShippingFirstName(e.target.value)}
                                className={`w-full px-4 py-3 rounded-lg border-2 ${shippingErrors.shippingFirstName ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-yellow-500'
                                  } focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300`}
                                placeholder="Enter your first name"
                              />
                              {shippingErrors.shippingFirstName && (
                                <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingFirstName}</p>
                              )}
                            </div>

                            <div>
                              <label className="block text-sm font-light text-gray-700 mb-3 tracking-wide">
                                Last Name *
                              </label>
                              <input
                                type="text"
                                value={shippingLastName}
                                onChange={(e) => setShippingLastName(e.target.value)}
                                className={`w-full px-4 py-3 rounded-lg border-2 ${shippingErrors.shippingLastName ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-yellow-500'
                                  } focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300`}
                                placeholder="Enter your last name"
                              />
                              {shippingErrors.shippingLastName && (
                                <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingLastName}</p>
                              )}
                            </div>

                            <div>
                              <label className="block text-sm font-light text-gray-700 mb-3 tracking-wide">
                                Email Address *
                              </label>
                              <input
                                type="email"
                                value={shippingEmail}
                                onChange={(e) => setShippingEmail(e.target.value)}
                                className={`w-full px-4 py-3 rounded-lg border-2 ${shippingErrors.shippingEmail ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-yellow-500'
                                  } focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300`}
                                placeholder="your.email@example.com"
                              />
                              {shippingErrors.shippingEmail && (
                                <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingEmail}</p>
                              )}
                            </div>

                            <div>
                              <label className="block text-sm font-light text-gray-700 mb-3 tracking-wide">
                                Phone Number *
                              </label>
                              <input
                                type="tel"
                                value={shippingPhone}
                                onChange={(e) => setShippingPhone(e.target.value)}
                                className={`w-full px-4 py-3 rounded-lg border-2 ${shippingErrors.shippingPhone ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-yellow-500'
                                  } focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300`}
                                placeholder="(555) 123-4567"
                              />
                              {shippingErrors.shippingPhone && (
                                <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingPhone}</p>
                              )}
                            </div>

                            <div className="md:col-span-2">
                              <label className="block text-sm font-light text-gray-700 mb-3 tracking-wide">
                                Street Address *
                              </label>
                              <input
                                type="text"
                                value={shippingStreet}
                                onChange={(e) => setShippingStreet(e.target.value)}
                                className={`w-full px-4 py-3 rounded-lg border-2 ${shippingErrors.shippingStreet ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-yellow-500'
                                  } focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300`}
                                placeholder="123 Main Street, Apt 4B"
                              />
                              {shippingErrors.shippingStreet && (
                                <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingStreet}</p>
                              )}
                            </div>

                            <div>
                              <label className="block text-sm font-light text-gray-700 mb-3 tracking-wide">
                                Country *
                              </label>
                              <select
                                value={shippingCountry}
                                onChange={(e) => handleCountryChange(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-yellow-500 focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300"
                              >
                                <option value="">Select Country</option>
                                {countries?.map((country: any) => (
                                  <option key={country.id} value={country.id.toString()}>
                                    {country.name}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-light text-gray-700 mb-3 tracking-wide">
                                State / Province *
                              </label>
                              <select
                                value={shippingState}
                                onChange={(e) => handleStateChange(e.target.value)}
                                disabled={!shippingCountry || loadingStates}
                                className={`w-full px-4 py-3 rounded-lg border-2 ${shippingErrors.shippingState ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-yellow-500'
                                  } focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300`}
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

                            <div>
                              <label className="block text-sm font-light text-gray-700 mb-3 tracking-wide">
                                City *
                              </label>
                              <select
                                value={shippingCity}
                                onChange={(e) => {
                                  const selectedCity = cities.find((c: any) => c.id.toString() === e.target.value);
                                  setSelectedCityName(selectedCity?.name || '');
                                  setShippingCity(e.target.value);
                                }}
                                disabled={!shippingState || loadingCities}
                                className={`w-full px-4 py-3 rounded-lg border-2 ${shippingErrors.shippingCity ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-yellow-500'
                                  } focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300`}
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

                            <div>
                              <label className="block text-sm font-light text-gray-700 mb-3 tracking-wide">
                                ZIP / Postal Code *
                              </label>
                              <input
                                type="text"
                                value={shippingZip}
                                onChange={(e) => setShippingZip(e.target.value)}
                                className={`w-full px-4 py-3 rounded-lg border-2 ${shippingErrors.shippingZip ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-yellow-500'
                                  } focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300`}
                                placeholder="10001"
                              />
                              {shippingErrors.shippingZip && (
                                <p className="mt-2 text-sm text-red-600">{shippingErrors.shippingZip}</p>
                              )}
                            </div>
                          </div>

                          {/* Shipping Methods */}
                          <div className="pt-8 border-t border-gray-200">
                            <div className="flex items-center mb-6">
                              <Truck className="w-5 h-5 text-yellow-600 mr-3" />
                              <h3 className="text-xl font-light text-gray-800 tracking-wide">Delivery Options</h3>
                            </div>

                            <div className="space-y-4">
                              {shippingMethods.length > 0 ? (
                                shippingMethods.map((method) => {
                                  const shippingCost = method.type === 'free_shipping' && cartSummary.subtotal >= (method.min_order_amount || 0)
                                    ? 0
                                    : method.cost + (method.handling_fee || 0);

                                  return (
                                    <div key={method.id} className={`relative border-2 rounded-lg p-5 cursor-pointer transition-all duration-200 ${selectedShippingId === method.id
                                      ? 'border-yellow-500 bg-yellow-50 shadow-md'
                                      : 'border-gray-200 bg-white hover:border-yellow-300 hover:shadow-sm'
                                      }`}>
                                      <div className="flex items-start">
                                        <input
                                          id={`shipping-${method.id}`}
                                          name="shipping-method"
                                          type="radio"
                                          checked={selectedShippingId === method.id}
                                          onChange={() => setSelectedShippingId(method.id)}
                                          className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 mt-1"
                                        />
                                        <label htmlFor={`shipping-${method.id}`} className="ml-4 flex-1 cursor-pointer">
                                          <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                              <div className="flex items-center">
                                                <span className="text-base font-medium text-gray-800">{method.name}</span>
                                                {shippingCost === 0 && (
                                                  <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                                                    FREE
                                                  </span>
                                                )}
                                              </div>
                                              <span className="block text-sm text-gray-600 mt-1">
                                                {method.description || (method.delivery_time ? `Delivery in ${method.delivery_time}` : 'Standard delivery')}
                                              </span>
                                              {method.min_order_amount > 0 && (
                                                <span className="block text-xs text-gray-500 mt-2 bg-gray-50 px-2 py-1 rounded">
                                                  {method.type === 'free_shipping'
                                                    ? `Free shipping on orders over $${method.min_order_amount}`
                                                    : `Minimum order: $${method.min_order_amount}`}
                                                </span>
                                              )}
                                            </div>
                                            <div className="text-right ml-4">
                                              <span className="text-lg font-semibold text-gray-800">
                                                {shippingCost === 0 ? 'FREE' : formatCurrency(shippingCost, storeSettings as any, currencies as any)}
                                              </span>
                                            </div>
                                          </div>
                                        </label>
                                      </div>
                                    </div>
                                  );
                                })
                              ) : (
                                <div className="text-center py-12 text-gray-500">
                                  <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                                  <p className="font-light">No delivery options available</p>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Order Notes */}
                          <div className="pt-8 border-t border-gray-200">
                            <label className="block text-sm font-medium text-gray-700 mb-3">
                              Special Instructions (Optional)
                            </label>
                            <textarea
                              rows={3}
                              value={orderNotes}
                              onChange={(e) => setOrderNotes(e.target.value)}
                              placeholder="Gift message, special delivery instructions, or any other notes..."
                              className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-yellow-500 focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300 resize-none"
                            />
                            <p className="text-xs text-gray-500 mt-2">This information will be shared with our delivery team</p>
                          </div>

                          <div className="flex justify-between items-center pt-8">
                            <Link
                              href={generateStoreUrl('store.cart', store)}
                              className="text-gray-600 hover:text-gray-800 font-medium flex items-center transition-colors"
                            >
                              <ArrowLeft className="w-4 h-4 mr-2" />
                              Back to Cart
                            </Link>
                            <button
                              type="submit"
                              disabled={!selectedShippingId}
                              className={`flex items-center border px-8 py-3 font-semibold transition-colors duration-200 ${selectedShippingId
                                ? '!border-[#0D3830] !bg-[#0D3830] !text-[#EAE0CB] !hover:bg-[#082A25]'
                                : 'cursor-not-allowed !border-[#0D3830] !bg-[#0D3830] !text-[#EAE0CB]'
                                }`}
                            >
                              Review Order
                              <ChevronRight className="w-4 h-4 ml-2" />
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* Review Step */}
                    {currentStep === 'review' && (
                      <div>
                        <div className="mb-8">
                          <div className="flex items-center mb-4">
                            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                              <Check className="w-5 h-5 text-yellow-600" />
                            </div>
                            <div>
                              <h2 className="text-2xl font-light text-gray-800 tracking-wide">Review Your Order</h2>
                              <p className="text-gray-600 font-light text-sm mt-1">
                                Please review your luxury selection before finalizing
                              </p>
                            </div>
                          </div>

                          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                            <div className="flex items-center text-sm text-green-700">
                              <Check className="w-4 h-4 mr-2" />
                              <span>Delivery information completed - Almost there!</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-8">
                          {/* Order Items */}
                          <div>
                            <h3 className="text-xl font-light text-gray-800 mb-6 tracking-wide">Your Selection</h3>

                            <div className="space-y-4">
                              {cartItems.map((item) => {
                                const itemPrice = item.sale_price || item.price;
                                const itemTotal = itemPrice * item.quantity;

                                return (
                                  <div key={item.id} className="flex items-center space-x-6 p-6 bg-white/70 rounded-xl border border-yellow-200">
                                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-yellow-300">
                                      <img
                                        className="h-full w-full object-cover"
                                        src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/600x600/EAE0CB/0D3830?text=${encodeURIComponent(item.name)}`}
                                        alt={item.name}
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src = `https://placehold.co/600x600/EAE0CB/0D3830?text=${encodeURIComponent(item.name)}`;
                                        }}
                                      />
                                    </div>
                                    <div className="flex-1">
                                      <div className="text-lg font-light text-gray-800">{item.name}</div>
                                      {renderVariants(item.variants)}
                                      <div className="text-sm text-gray-600 mt-1">Quantity: {item.quantity}</div>
                                    </div>
                                    <div className="text-lg font-light text-gray-800">
                                      {formatCurrency(itemTotal, storeSettings as any, currencies as any)}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Shipping Information */}
                          <div className="pt-8 border-t border-yellow-200">
                            <h3 className="text-xl font-light text-gray-800 mb-6 tracking-wide">Delivery Details</h3>

                            <div className="bg-yellow-50/50 rounded-xl p-6 border border-yellow-200">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                  <p className="text-sm font-light text-gray-600 mb-2 tracking-wide uppercase">Contact</p>
                                  <p className="text-gray-800 font-light">{shippingFirstName} {shippingLastName}</p>
                                  <p className="text-gray-800 font-light">{shippingEmail}</p>
                                  <p className="text-gray-800 font-light">{shippingPhone}</p>
                                </div>
                                <div>
                                  <p className="text-sm font-light text-gray-600 mb-2 tracking-wide uppercase">Address</p>
                                  <p className="text-gray-800 font-light">{shippingStreet}</p>
                                  <p className="text-gray-800 font-light">{selectedCityName}, {selectedStateName} {shippingZip}</p>
                                  <p className="text-gray-800 font-light">{selectedCountryName}</p>
                                </div>
                              </div>
                              <div className="mt-6 pt-6 border-t border-yellow-300">
                                <p className="text-sm font-light text-gray-600 mb-2 tracking-wide uppercase">Delivery Method</p>
                                <p className="text-gray-800 font-light">
                                  {selectedShipping ? `${selectedShipping.name} (${selectedShipping.delivery_time || 'Standard delivery'})` : 'No delivery method selected'}
                                </p>
                              </div>
                            </div>
                          </div>

                          {orderNotes && (
                            <div className="pt-8 border-t border-yellow-200">
                              <h3 className="text-xl font-light text-gray-800 mb-6 tracking-wide">Special Instructions</h3>
                              <div className="bg-yellow-50/50 rounded-xl p-6 border border-yellow-200">
                                <p className="text-gray-800 font-light">{orderNotes}</p>
                              </div>
                            </div>
                          )}

                          <div className="flex justify-between pt-8">
                            <button
                              type="button"
                              onClick={() => setCurrentStep('shipping')}
                              className="border border-[#0D3830]/25 px-8 py-4 font-semibold text-[#0D3830] transition-colors hover:border-[#0D3830] hover:bg-[#EAE0CB]/45"
                            >
                              Back to Delivery
                            </button>
                            <button
                              type="button"
                              onClick={() => setCurrentStep('payment')}
                              className="border border-[#0D3830] bg-[#0D3830] px-10 py-4 font-semibold text-[#EAE0CB] transition-colors hover:bg-[#082A25]"
                            >
                              Continue to Payment
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Payment Step */}
                    {currentStep === 'payment' && (
                      <div>
                        <div className="mb-8">
                          <div className="flex items-center mb-4">
                            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                              <CreditCard className="w-5 h-5 text-yellow-600" />
                            </div>
                            <div>
                              <h2 className="text-2xl font-light text-gray-800 tracking-wide">Secure Payment</h2>
                              <p className="text-gray-600 font-light text-sm mt-1">
                                Complete your purchase with confidence
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-8">
                          {/* Billing Address */}
                          <div>
                            <h3 className="text-xl font-light text-gray-800 mb-6 tracking-wide">Billing Address</h3>

                            <div className="flex items-center mb-6">
                              <input
                                id="same-as-shipping"
                                type="checkbox"
                                checked={sameAsShipping}
                                onChange={(e) => setSameAsShipping(e.target.checked)}
                                className="h-5 w-5 text-yellow-600 focus:ring-yellow-500 border-yellow-300 rounded"
                              />
                              <label htmlFor="same-as-shipping" className="ml-3 text-gray-800 font-light">
                                Same as delivery address
                              </label>
                            </div>

                            {!sameAsShipping && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                  <label className="block text-sm font-light text-gray-700 mb-2">First Name *</label>
                                  <input type="text" value={billingFirstName} onChange={(e) => setBillingFirstName(e.target.value)} className="w-full border border-yellow-200 bg-white/70 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-400" />
                                </div>
                                <div>
                                  <label className="block text-sm font-light text-gray-700 mb-2">Last Name *</label>
                                  <input type="text" value={billingLastName} onChange={(e) => setBillingLastName(e.target.value)} className="w-full border border-yellow-200 bg-white/70 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-400" />
                                </div>
                                <div>
                                  <label className="block text-sm font-light text-gray-700 mb-2">Email *</label>
                                  <input type="email" value={billingEmail} onChange={(e) => setBillingEmail(e.target.value)} className="w-full border border-yellow-200 bg-white/70 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-400" />
                                </div>
                                <div>
                                  <label className="block text-sm font-light text-gray-700 mb-2">Phone *</label>
                                  <input type="tel" value={billingPhone} onChange={(e) => setBillingPhone(e.target.value)} className="w-full border border-yellow-200 bg-white/70 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-400" />
                                </div>
                                <div className="md:col-span-2">
                                  <label className="block text-sm font-light text-gray-700 mb-2">Street Address *</label>
                                  <input type="text" value={billingStreet} onChange={(e) => setBillingStreet(e.target.value)} className="w-full border border-yellow-200 bg-white/70 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-400" />
                                </div>
                                <div>
                                  <label className="block text-sm font-light text-gray-700 mb-2">Country *</label>
                                  <select value={billingCountry} onChange={(e) => handleBillingCountryChange(e.target.value)} className="w-full border border-yellow-200 bg-white/70 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-400">
                                    <option value="">Select Country</option>
                                    {countries?.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-sm font-light text-gray-700 mb-2">State *</label>
                                  <select value={billingState} onChange={(e) => handleBillingStateChange(e.target.value)} disabled={!billingCountry || loadingBillingStates} className="w-full border border-yellow-200 bg-white/70 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-400">
                                    <option value="">{loadingBillingStates ? 'Loading...' : 'Select State'}</option>
                                    {billingStates.map((s: any) => <option key={s.id} value={s.id.toString()}>{s.name}</option>)}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-sm font-light text-gray-700 mb-2">City *</label>
                                  <select value={billingCity} onChange={(e) => { const c = billingCities.find((x: any) => x.id.toString() === e.target.value); setSelectedBillingCityName(c?.name || ''); setBillingCity(e.target.value); }} disabled={!billingState || loadingBillingCities} className="w-full border border-yellow-200 bg-white/70 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-400">
                                    <option value="">{loadingBillingCities ? 'Loading...' : 'Select City'}</option>
                                    {billingCities.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-sm font-light text-gray-700 mb-2">ZIP Code *</label>
                                  <input type="text" value={billingZip} onChange={(e) => setBillingZip(e.target.value)} className="w-full border border-yellow-200 bg-white/70 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:border-yellow-400" />
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Payment Methods */}
                          <div className="pt-8 border-t border-yellow-200">
                            <h3 className="text-xl font-light text-gray-800 mb-6 tracking-wide">Payment Method</h3>

                            <div className="space-y-4">
                              {/* Cash on Delivery - Only show if enabled */}
                              {enabledPaymentMethods.cod && (
                                <div className={`bg-white/70 border-2 rounded-xl p-6 hover:border-yellow-400 transition-colors cursor-pointer ${paymentMethod === 'cod' ? 'border-yellow-500 bg-yellow-50' : 'border-yellow-200'
                                  }`}>
                                  <div className="flex items-center">
                                    <input
                                      id="payment-cod"
                                      name="payment-method"
                                      type="radio"
                                      checked={paymentMethod === 'cod'}
                                      onChange={() => setPaymentMethod('cod')}
                                      className="h-5 w-5 text-yellow-600 focus:ring-yellow-500 border-yellow-300"
                                    />
                                    <label htmlFor="payment-cod" className="ml-4 flex-1 cursor-pointer">
                                      <span className="block text-lg font-light text-gray-800">Cash on Delivery</span>
                                      <span className="block text-sm text-gray-600 mt-1">Pay when your jewelry is delivered</span>
                                    </label>
                                  </div>
                                </div>
                              )}

                              {/* WhatsApp Payment Option */}
                              {enabledPaymentMethods.whatsapp && (
                                <div className={`bg-white/70 border-2 rounded-xl p-6 hover:border-yellow-400 transition-colors cursor-pointer ${paymentMethod === 'whatsapp' ? 'border-yellow-500 bg-yellow-50' : 'border-yellow-200'
                                  }`}>
                                  <div className="flex items-center">
                                    <input
                                      id="payment-whatsapp"
                                      name="payment-method"
                                      type="radio"
                                      checked={paymentMethod === 'whatsapp'}
                                      onChange={() => setPaymentMethod('whatsapp')}
                                      className="h-5 w-5 text-yellow-600 focus:ring-yellow-500 border-yellow-300"
                                    />
                                    <label htmlFor="payment-whatsapp" className="ml-4 flex-1 cursor-pointer">
                                      <span className="block text-lg font-light text-gray-800">WhatsApp</span>
                                      <span className="block text-sm text-gray-600 mt-1">Complete payment via WhatsApp</span>
                                    </label>
                                  </div>
                                </div>
                              )}

                              {/* Telegram Payment Option - Only show if enabled */}
                              {enabledPaymentMethods.telegram && (
                                <div className={`bg-white/70 border-2 rounded-xl p-6 hover:border-yellow-400 transition-colors cursor-pointer ${paymentMethod === 'telegram' ? 'border-yellow-500 bg-yellow-50' : 'border-yellow-200'
                                  }`}>
                                  <div className="flex items-center">
                                    <input
                                      id="payment-telegram"
                                      name="payment-method"
                                      type="radio"
                                      checked={paymentMethod === 'telegram'}
                                      onChange={() => setPaymentMethod('telegram')}
                                      className="h-5 w-5 text-yellow-600 focus:ring-yellow-500 border-yellow-300"
                                    />
                                    <label htmlFor="payment-telegram" className="ml-4 flex-1 cursor-pointer">
                                      <span className="block text-lg font-light text-gray-800">Telegram</span>
                                      <span className="block text-sm text-gray-600 mt-1">Complete payment via Telegram</span>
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
                                  <div key={method} className={`bg-white/70 border-2 rounded-xl hover:border-yellow-400 transition-colors cursor-pointer ${paymentMethod === method ? 'border-yellow-500 bg-yellow-50' : 'border-yellow-200'
                                    }`}>
                                    <div className="flex items-center p-6">
                                      <input
                                        id={`payment-${method}`}
                                        name="payment-method"
                                        type="radio"
                                        checked={paymentMethod === method}
                                        onChange={() => setPaymentMethod(method)}
                                        className="h-5 w-5 text-yellow-600 focus:ring-yellow-500 border-yellow-300"
                                      />
                                      <label htmlFor={`payment-${method}`} className="ml-4 flex-1 cursor-pointer">
                                        <span className="block text-lg font-light text-gray-800">
                                          {methodNames[method] || method.charAt(0).toUpperCase() + method.slice(1)}
                                        </span>
                                        <span className="block text-sm text-gray-600 mt-1">
                                          {method === 'bank' ? 'Transfer payment to our bank account' : `Pay securely with ${methodNames[method] || method}`}
                                        </span>
                                      </label>
                                    </div>

                                    {/* Bank Transfer Details */}
                                    {method === 'bank' && paymentMethod === 'bank' && config.details && (
                                      <div className="mx-6 mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                        <h4 className="text-sm font-medium text-blue-900 mb-2">Bank Transfer Details</h4>
                                        <div className="text-sm text-blue-800 whitespace-pre-line mb-4">
                                          {config.details}
                                        </div>
                                        {/* File Upload for Bank Transfer */}
                                        <div className="mt-4 border-t border-blue-200 pt-4">
                                          <label htmlFor="bank-transfer-file" className="block text-sm font-medium text-blue-900 mb-2">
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
                                            className={`block w-full text-sm text-gray-900 border ${paymentErrors.bankTransferFile ? 'border-red-500' : 'border-blue-200'} rounded-lg cursor-pointer bg-white focus:outline-none p-2.5`}
                                          />
                                          {paymentErrors.bankTransferFile && (
                                            <p className="mt-1 text-sm text-red-600">{paymentErrors.bankTransferFile}</p>
                                          )}
                                          {bankTransferFile && (
                                            <p className="mt-1 text-sm text-green-600">Selected: {bankTransferFile.name}</p>
                                          )}
                                          <p className="mt-1.5 text-xs text-blue-700">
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
                            <div className="pt-8 border-t border-yellow-200">
                              <h3 className="text-xl font-light text-gray-800 mb-6 tracking-wide">WhatsApp Details</h3>

                              <div>
                                <label className="block text-sm font-light text-gray-700 mb-3 tracking-wide">
                                  WhatsApp Number *
                                </label>
                                <input
                                  type="tel"
                                  value={whatsappNumber}
                                  onChange={handleWhatsAppNumberChange}
                                  placeholder="+1234567890"
                                  className={`w-full px-4 py-3 rounded-lg border-2 ${paymentErrors.whatsappNumber ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-yellow-500'
                                    } focus:outline-none transition-all duration-200 bg-white hover:border-yellow-300`}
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

                          <div className="flex justify-between pt-8">
                            <button
                              type="button"
                              onClick={() => setCurrentStep('review')}
                              className="border border-[#0D3830]/25 px-8 py-4 font-semibold text-[#0D3830] transition-colors hover:border-[#0D3830] hover:bg-[#EAE0CB]/45"
                            >
                              Back to Review
                            </button>
                            <button
                              type="button"
                              onClick={handlePlaceOrder}
                              className="flex items-center border border-[#0D3830] bg-[#0D3830] px-10 py-4 font-semibold text-[#EAE0CB] transition-colors hover:bg-[#082A25]"
                            >
                              Complete Order
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-2">
                <div className="sticky top-6 overflow-hidden border border-[#0D3830] bg-[#0D3830] text-[#EAE0CB]">
                  <div className="p-6 lg:p-8">
                    <div className="text-center mb-6">
                      <h2 className="font-serif text-2xl text-[#EAE0CB]">Order Summary</h2>
                      <p className="mt-1 text-sm text-[#EAE0CB]/65">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart</p>
                    </div>

                    {/* Order Items */}
                    <div className="space-y-3 mb-6">
                      {cartItems.map((item) => {
                        const itemPrice = item.sale_price || item.price;

                        return (
                          <div key={item.id} className="flex items-center space-x-3 border border-[#EAE0CB]/15 bg-[#EAE0CB]/10 p-3">
                            <div className="h-12 w-12 flex-shrink-0 overflow-hidden border border-[#EAE0CB]/15 bg-white">
                              <img
                                src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/600x600/EAE0CB/0D3830?text=${encodeURIComponent(item.name)}`}
                                alt={item.name}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = `https://placehold.co/600x600/EAE0CB/0D3830?text=${encodeURIComponent(item.name)}`;
                                }}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="truncate text-sm font-medium text-[#EAE0CB]">{item.name}</div>
                              {renderVariants(item.variants, true)}
                              <div className="text-xs text-[#EAE0CB]/65">Qty: {item.quantity}</div>
                            </div>
                            <div className="text-sm font-semibold text-[#EAE0CB]">
                              {formatCurrency(parseFloat(String(itemPrice)) * item.quantity, storeSettings as any, currencies as any)}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* General Payment Errors */}
                    {paymentErrors.general && (
                      <div className="mb-6">
                        <div className="border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                          {paymentErrors.general}
                        </div>
                      </div>
                    )}

                    {/* Coupon Code */}
                    <div className="mb-6 border-t border-[#EAE0CB]/20 pt-6">
                      <div className="space-y-3">
                        <label className="text-sm font-medium text-[#EAE0CB]">Promo Code</label>
                        <div className="flex">
                          <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            placeholder="Enter promo code"
                            className="flex-grow border border-[#EAE0CB]/25 bg-[#EAE0CB]/10 px-3 py-2 text-sm text-[#EAE0CB] placeholder:text-[#EAE0CB]/45 focus:border-[#EAE0CB] focus:outline-none"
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
                              }
                            }}
                            className={`border border-[#EAE0CB] px-4 py-2 text-sm font-semibold transition-colors ${couponApplied
                              ? 'bg-red-500 text-white hover:bg-red-600'
                              : 'bg-[#EAE0CB] text-[#0D3830] hover:bg-white'
                              }`}
                          >
                            {couponApplied ? 'Remove' : 'Apply'}
                          </button>
                        </div>
                        {couponApplied && (
                          <div className="flex items-center text-sm text-[#EAE0CB]/75">
                            <Check className="w-4 h-4 mr-1" />
                            <span>Promo code applied successfully!</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Price Summary */}
                    <div className="space-y-3 border-t border-[#EAE0CB]/20 pt-6">
                      <div className="flex justify-between text-sm text-[#EAE0CB]/75">
                        <span>Subtotal</span>
                        <span className="font-medium">{formatCurrency(updatedCartSummary.subtotal, storeSettings as any, currencies as any)}</span>
                      </div>

                      {updatedCartSummary.discount > 0 && (
                        <div className="flex justify-between text-sm text-[#EAE0CB]">
                          <span>Discount</span>
                          <span className="font-medium">-{formatCurrency(updatedCartSummary.discount, storeSettings as any, currencies as any)}</span>
                        </div>
                      )}

                      <div className="flex justify-between text-sm text-[#EAE0CB]/75">
                        <span>Shipping</span>
                        <span className="font-medium">
                          {selectedShippingId ? (updatedCartSummary.shipping === 0 ? 'FREE' : formatCurrency(updatedCartSummary.shipping, storeSettings as any, currencies as any)) : 'Select method'}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm text-[#EAE0CB]/75">
                        <span>Tax</span>
                        <span className="font-medium">{formatCurrency(updatedCartSummary.tax, storeSettings as any, currencies as any)}</span>
                      </div>

                      <div className="flex justify-between border-t border-[#EAE0CB]/20 pt-3 text-lg font-semibold text-[#EAE0CB]">
                        <span>Total</span>
                        <span>{formatCurrency(updatedCartSummary.total, storeSettings as any, currencies as any)}</span>
                      </div>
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

export default JewelryCheckout;
