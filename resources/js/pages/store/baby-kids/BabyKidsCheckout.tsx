import React, { useState, useEffect } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import StoreLayout from '@/layouts/StoreLayout';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { ChevronRight, User, Mail, Phone, MapPin, Check, Lock, ShoppingCart, Package, CreditCard, Heart, Star } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { handleOrderPlacement as handleCashfreeOrderPlacement } from '@/utils/cashfree-payment';
import { handleOrderPlacement as handleRazorpayOrderPlacement } from '@/utils/razorpay-payment';
import { handleOrderPlacement as handleFlutterwaveOrderPlacement } from '@/utils/flutterwave-payment';

interface BabyKidsCheckoutProps {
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
  userName?: string;
  countries?: any[];
  customPages?: any[];
}

export default function BabyKidsCheckout({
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
}: BabyKidsCheckoutProps) {
  const { props } = usePage();
  const storeSettings = (props as any).storeSettings || {};
  const currencies = ((props as any).currencies as any) || [];
  const storeSlug = store.slug || 'demo';
  const primaryColor = storeContent?.theme_colors?.primary || '#917EAD';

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
    { id: 'shipping', name: 'Shipping', icon: Package },
    { id: 'review', name: 'Review', icon: ShoppingCart },
    { id: 'payment', name: 'Payment', icon: CreditCard },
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
  const [selectedShippingId, setSelectedShippingId] = useState<number | null>(null);
  const [shippingErrors, setShippingErrors] = useState<Record<string, string>>({});
  const [selectedCountryName, setSelectedCountryName] = useState('');
  const [selectedStateName, setSelectedStateName] = useState('');
  const [selectedCityName, setSelectedCityName] = useState('');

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
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [bankTransferFile, setBankTransferFile] = useState<File | null>(null);
  const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});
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

    return parseFloat(selectedShipping.cost) + parseFloat(selectedShipping.handling_fee || 0);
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

  // Payment method display names
  const methodNames: Record<string, string> = {
    stripe: 'Credit Card (Stripe)', paypal: 'PayPal', razorpay: 'Razorpay',
    paystack: 'Paystack', flutterwave: 'Flutterwave', bank: 'Bank Transfer',
    mercadopago: 'MercadoPago', paytabs: 'PayTabs', skrill: 'Skrill',
    midtrans: 'Midtrans', coingate: 'CoinGate', payfast: 'PayFast',
    tap: 'Tap', xendit: 'Xendit', paytr: 'PayTR', mollie: 'Mollie',
    toyyibpay: 'toyyibPay', cashfree: 'Cashfree', iyzipay: 'Iyzipay',
    benefit: 'Benefit', yookassa: 'YooKassa', ozow: 'Ozow',
    easebuzz: 'Easebuzz', khalti: 'Khalti', authorizenet: 'Authorize.Net',
    fedapay: 'FedaPay', payhere: 'PayHere', cinetpay: 'CinetPay',
  };

  const inputCls = (err?: string) =>
    `w-full px-4 py-3 rounded-2xl border text-[#342A45] text-sm font-medium placeholder:text-[#A99CB8] bg-white outline-none transition-all focus:ring-2 focus:ring-[#917EAD]/30 ${err ? 'border-red-400' : 'border-[#EAE4F2] focus:border-[#917EAD]'}`;

  const labelCls = 'block text-sm font-bold text-[#837398] mb-1.5';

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
        theme="baby-kids"
      >
        <div style={{ '--primary': primaryColor } as React.CSSProperties}>
        {/* Breadcrumb Section */}
        <section className="bg-[#EFECF3] border-b border-[#EAE4F2]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-3">
            <nav className="flex items-center gap-2.5 text-sm" aria-label="Breadcrumb">
              <Link href={generateStoreUrl('store.home', store)} className="text-[#837398] hover:text-[#917EAD] transition-colors font-medium">Home</Link>
              <svg className="w-4 h-4 text-[#917EAD]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
              <span className="text-[#342A45] font-bold">Checkout</span>
            </nav>
          </div>
        </section>

        {/* Banner Section */}
        <section className="bg-[var(--primary)] py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-[1.1] tracking-tight">
                Checkout
              </h1>
            </div>
          </div>
        </section>

        {/* Step Indicator */}
        <div className="bg-white border-b border-[#EAE4F2]">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-5">
            <div className="flex items-center justify-center gap-2 sm:gap-4">
              {steps.map((step, idx) => {
                const isActive = currentStep === step.id;
                const isCompleted = steps.findIndex(s => s.id === currentStep) > idx;
                const Icon = step.icon;
                return (
                  <div key={step.id} className="flex items-center">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 ${isCompleted ? 'bg-[#917EAD] text-white' : isActive ? 'bg-[#EAE4F2] text-[#917EAD] ring-2 ring-[#917EAD]' : 'bg-[#EFECF3] text-[#A99CB8]'}`}>
                        {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                      </div>
                      <span className={`text-xs font-bold hidden sm:block ${isActive ? 'text-[#342A45]' : isCompleted ? 'text-[#917EAD]' : 'text-[#A99CB8]'}`}>{step.name}</span>
                    </div>
                    {idx < steps.length - 1 && <div className={`w-8 sm:w-16 h-0.5 mx-2 sm:mx-3 rounded-full ${isCompleted ? 'bg-[#917EAD]' : 'bg-[#EAE4F2]'}`} />}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Layout */}
        <div className="bg-[#EFECF3] min-h-screen">
          <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left: Form Panel */}
              <div className="lg:col-span-2 space-y-6">
                {currentStep === 'shipping' && (
                  <div className="bg-white rounded-3xl border border-[#EAE4F2] p-6 sm:p-8">
                      <div className="flex items-center gap-3 mb-7 pb-5 border-b border-[#EAE4F2]">
                        <div className="w-10 h-10 rounded-2xl bg-[#EAE4F2] flex items-center justify-center"><Package className="w-5 h-5 text-[#917EAD]" /></div>
                        <div><p className="text-xs font-bold text-[#837398] ">Step 1</p><h2 className="text-xl font-extrabold text-[#342A45]">Shipping Information</h2></div>
                      </div>

                      <form onSubmit={handleShippingSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div>
                            <label className={labelCls}>First Name *</label>
                            <input type="text" value={shippingFirstName} onChange={e => setShippingFirstName(e.target.value)} className={inputCls(shippingErrors.shippingFirstName)} placeholder="John" />
                            {shippingErrors.shippingFirstName && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingFirstName}</p>}
                          </div>
                          <div>
                            <label className={labelCls}>Last Name *</label>
                            <input type="text" value={shippingLastName} onChange={e => setShippingLastName(e.target.value)} className={inputCls(shippingErrors.shippingLastName)} placeholder="Doe" />
                            {shippingErrors.shippingLastName && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingLastName}</p>}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div>
                            <label className={labelCls}>Email *</label>
                            <input type="email" value={shippingEmail} onChange={e => setShippingEmail(e.target.value)} className={inputCls(shippingErrors.shippingEmail)} placeholder="john@email.com" />
                            {shippingErrors.shippingEmail && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingEmail}</p>}
                          </div>
                          <div>
                            <label className={labelCls}>Phone *</label>
                            <input type="tel" value={shippingPhone} onChange={e => setShippingPhone(e.target.value)} className={inputCls(shippingErrors.shippingPhone)} placeholder="+1 234 567 8900" />
                            {shippingErrors.shippingPhone && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingPhone}</p>}
                          </div>
                        </div>

                        <div>
                          <label className={labelCls}>Street Address *</label>
                          <input type="text" value={shippingStreet} onChange={e => setShippingStreet(e.target.value)} className={inputCls(shippingErrors.shippingStreet)} placeholder="123 Main Street, Apt 4B" />
                          {shippingErrors.shippingStreet && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingStreet}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div>
                            <label className={labelCls}>Country *</label>
                            <select value={shippingCountry} onChange={e => handleShippingCountryChange(e.target.value)} className={inputCls()}>
                              <option value="">Select Country</option>
                              {countries?.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className={labelCls}>State *</label>
                            <select value={shippingState} onChange={e => handleShippingStateChange(e.target.value)} disabled={!shippingCountry || loadingStates} className={inputCls(shippingErrors.shippingState)}>
                              <option value="">{loadingStates ? 'Loading...' : 'Select State'}</option>
                              {states.map((s: any) => <option key={s.id} value={s.id.toString()}>{s.name}</option>)}
                            </select>
                            {shippingErrors.shippingState && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingState}</p>}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div>
                            <label className={labelCls}>City *</label>
                            <select value={shippingCity} onChange={e => { const c = cities.find((c: any) => c.id.toString() === e.target.value); setSelectedCityName(c?.name || ''); setShippingCity(e.target.value); }} disabled={!shippingState || loadingCities} className={inputCls(shippingErrors.shippingCity)}>
                              <option value="">{loadingCities ? 'Loading...' : 'Select City'}</option>
                              {cities.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                            </select>
                            {shippingErrors.shippingCity && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingCity}</p>}
                          </div>
                          <div>
                            <label className={labelCls}>ZIP Code *</label>
                            <input type="text" value={shippingZip} onChange={e => setShippingZip(e.target.value)} className={inputCls(shippingErrors.shippingZip)} placeholder="10001" />
                            {shippingErrors.shippingZip && <p className="mt-1 text-xs text-red-500">{shippingErrors.shippingZip}</p>}
                          </div>
                        </div>

                        {/* Shipping Methods */}
                        <div className="pt-5 border-t border-[#EAE4F2]">
                          <p className={labelCls}>Shipping Method</p>
                          <div className="space-y-3 mt-3">
                            {shippingMethods.length > 0 ? shippingMethods.map(method => {
                              const sc = method.type === 'free_shipping' && cartSummary.subtotal >= (method.min_order_amount || 0) ? 0 : method.cost + (method.handling_fee || 0);
                              return (
                                <label key={method.id} htmlFor={`ship-${method.id}`} className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${selectedShippingId === method.id ? 'border-[#917EAD] bg-[#EAE4F2]' : 'border-[#EAE4F2] hover:border-[#CDC4D9] bg-[#EFECF3]'}`}>
                                  <div className="flex items-center gap-3">
                                    <input id={`ship-${method.id}`} type="radio" name="shipping-method" checked={selectedShippingId === method.id} onChange={() => setSelectedShippingId(method.id)} className="accent-[#917EAD]" />
                                    <div><p className="text-sm font-bold text-[#342A45]">{method.name}</p><p className="text-xs text-[#837398]">{method.description || (method.delivery_time ? `Est. ${method.delivery_time}` : 'Standard delivery')}</p></div>
                                  </div>
                                  <span className="text-sm font-extrabold text-[#917EAD]">{sc === 0 ? 'Free' : formatCurrency(sc, storeSettings, currencies)}</span>
                                </label>
                              );
                            }) : <p className="text-sm text-[#A99CB8] py-4 text-center">No shipping methods available</p>}
                          </div>
                        </div>

                        {/* Order Notes */}
                        <div>
                          <label className={labelCls}>Order Notes (Optional)</label>
                          <textarea rows={3} value={orderNotes} onChange={e => setOrderNotes(e.target.value)} placeholder="Special instructions, gift messages, etc." className={inputCls()} />
                        </div>

                        <div className="flex justify-end pt-2">
                          <button type="submit" className="text-white bg-[var(--primary)] px-8 py-3.5 rounded-2xl font-extrabold text-sm transition-all duration-300 flex items-center gap-2 shadow-md hover:shadow-[0_4px_14px_rgba(90,139,156,0.25)]">
                            Continue to Review <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </form>
                  </div>
                )}

                {currentStep === 'review' && (
                  <div className="bg-white rounded-3xl border border-[#EAE4F2] p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-7 pb-5 border-b border-[#EAE4F2]">
                      <div className="w-10 h-10 rounded-2xl bg-[#EAE4F2] flex items-center justify-center"><ShoppingCart className="w-5 h-5 text-[#917EAD]" /></div>
                      <div><p className="text-xs font-bold text-[#837398] ">Step 2</p><h2 className="text-xl font-extrabold text-[#342A45]">Review Your Order</h2></div>
                    </div>

                      <div className="space-y-8">
                        {/* Order Items */}
                        <div>
                          <h3 className="text-sm font-bold text-[#342A45] mb-4 border-b border-[#EAE4F2] pb-2">Order Items</h3>
                          <div className="space-y-4">
                            {cartItems.map(item => {
                              const itemPrice = parseFloat(String(item.sale_price || item.price));
                              return (
                                <div key={item.id} className="flex items-center gap-4 p-4 bg-[#EFECF3] rounded-2xl border border-[#EAE4F2]">
                                  <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-[#EAE4F2] bg-white">
                                    <img src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/80x80/fef7f7/5a8b9c?text=${encodeURIComponent(item.name)}`} alt={item.name} className="h-full w-full object-cover" />
                                  </div>
                                  <div className="flex-1">
                                    <h3 className="text-sm font-extrabold text-[#342A45] line-clamp-1">{item.name}</h3>
                                    {item.variants && Object.keys(typeof item.variants === 'string' ? JSON.parse(item.variants) : item.variants).length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-1 mb-1">
                                        {Object.entries(typeof item.variants === 'string' ? JSON.parse(item.variants) : item.variants).map(([k, v]: [string, any]) => (
                                          <span key={k} className="text-[10px] bg-white text-[#837398] px-2 py-0.5 rounded-full border border-[#EAE4F2] font-bold">{k}: {v}</span>
                                        ))}
                                      </div>
                                    )}
                                    <p className="text-xs font-bold text-[#837398]">Qty: {item.quantity}</p>
                                  </div>
                                  <div className="text-base font-extrabold text-[#917EAD]">{formatCurrency((itemPrice * item.quantity) as any, storeSettings, currencies)}</div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Shipping Information */}
                        <div>
                          <h3 className="text-sm font-bold text-[#342A45] mb-4 border-b border-[#EAE4F2] pb-2">Shipping Information</h3>
                          <div className="bg-[#EFECF3] p-5 rounded-2xl border border-[#EAE4F2]">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <p className="text-xs font-bold text-[#837398] mb-2">Contact Details</p>
                                <p className="text-sm font-medium text-[#342A45]">{shippingFirstName} {shippingLastName}</p>
                                <p className="text-sm text-[#837398] mt-0.5">{shippingEmail}</p>
                                <p className="text-sm text-[#837398] mt-0.5">{shippingPhone}</p>
                              </div>
                              <div>
                                <p className="text-xs font-bold text-[#837398] mb-2">Shipping Address</p>
                                <p className="text-sm font-medium text-[#342A45]">{shippingStreet}</p>
                                <p className="text-sm text-[#837398] mt-0.5">{selectedCityName}, {selectedStateName} {shippingZip}</p>
                                <p className="text-sm text-[#837398] mt-0.5">{selectedCountryName}</p>
                              </div>
                            </div>
                            <div className="mt-5 pt-5 border-t border-[#EAE4F2]">
                              <p className="text-xs font-bold text-[#837398] mb-2">Shipping Method</p>
                              <p className="text-sm font-medium text-[#342A45]">{selectedShipping ? `${selectedShipping.name} (${selectedShipping.delivery_time || 'Standard delivery'})` : 'No shipping method selected'}</p>
                            </div>
                          </div>
                        </div>

                        {orderNotes && (
                          <div>
                            <h3 className="text-sm font-bold text-[#342A45] mb-4 border-b border-[#EAE4F2] pb-2">Order Notes</h3>
                            <div className="bg-[#EFECF3] p-5 rounded-2xl border border-[#EAE4F2]">
                              <p className="text-sm font-medium text-[#342A45]">{orderNotes}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center mt-8 pt-5 border-t border-[#EAE4F2]">
                        <button type="button" onClick={() => setCurrentStep('shipping')} className="text-[#837398] hover:text-[#917EAD] text-sm font-extrabold transition-colors">
                          &larr; Back to Shipping
                        </button>
                        <button type="button" onClick={() => setCurrentStep('payment')} className="text-white bg-[var(--primary)] px-8 py-3.5 rounded-2xl font-extrabold text-sm transition-all duration-300 flex items-center gap-2 shadow-md hover:shadow-[0_4px_14px_rgba(90,139,156,0.25)]">
                          Continue to Payment <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                  </div>
                )}

                {currentStep === 'payment' && (
                  <div className="bg-white rounded-3xl border border-[#EAE4F2] p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-7 pb-5 border-b border-[#EAE4F2]">
                      <div className="w-10 h-10 rounded-2xl bg-[#EAE4F2] flex items-center justify-center"><CreditCard className="w-5 h-5 text-[#917EAD]" /></div>
                      <div><p className="text-xs font-bold text-[#837398] ">Step 3</p><h2 className="text-xl font-extrabold text-[#342A45]">Payment Method</h2></div>
                    </div>

                      <div className="space-y-8">
                        <div>
                          <h3 className="text-sm font-bold text-[#342A45] mb-4 border-b border-[#EAE4F2] pb-2">Billing Address</h3>
                          <label className="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" checked={sameAsShipping} onChange={e => setSameAsShipping(e.target.checked)} className="accent-[#917EAD] w-4 h-4" />
                            <span className="text-sm font-medium text-[#342A45]">Same as shipping address</span>
                          </label>
                          {!sameAsShipping && (
                            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-5">
                              <div>
                                <label className={labelCls}>First Name *</label>
                                <input type="text" value={billingFirstName} onChange={e => setBillingFirstName(e.target.value)} className={inputCls()} />
                              </div>
                              <div>
                                <label className={labelCls}>Last Name *</label>
                                <input type="text" value={billingLastName} onChange={e => setBillingLastName(e.target.value)} className={inputCls()} />
                              </div>
                              <div>
                                <label className={labelCls}>Email *</label>
                                <input type="email" value={billingEmail} onChange={e => setBillingEmail(e.target.value)} className={inputCls()} />
                              </div>
                              <div>
                                <label className={labelCls}>Phone *</label>
                                <input type="tel" value={billingPhone} onChange={e => setBillingPhone(e.target.value)} className={inputCls()} />
                              </div>
                              <div className="md:col-span-2">
                                <label className={labelCls}>Street Address *</label>
                                <input type="text" value={billingStreet} onChange={e => setBillingStreet(e.target.value)} className={inputCls()} />
                              </div>
                              <div>
                                <label className={labelCls}>Country *</label>
                                <select value={billingCountry} onChange={e => { const c = countries?.find((x: any) => x.id.toString() === e.target.value); setSelectedBillingCountryName(c?.name || ''); setBillingCountry(e.target.value); setBillingState(''); setBillingCity(''); setBillingStates([]); setBillingCities([]); if (e.target.value) { setLoadingBillingStates(true); fetch(route('api.locations.states', e.target.value)).then(r => r.json()).then(d => setBillingStates(d.states || [])).catch(() => {}).finally(() => setLoadingBillingStates(false)); } }} className={inputCls()}>
                                  <option value="">Select Country</option>
                                  {countries?.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className={labelCls}>State *</label>
                                <select value={billingState} onChange={e => { const s = billingStates.find((x: any) => x.id.toString() === e.target.value); setSelectedBillingStateName(s?.name || ''); setBillingState(e.target.value); setBillingCity(''); setBillingCities([]); if (e.target.value) { setLoadingBillingCities(true); fetch(route('api.locations.cities', e.target.value)).then(r => r.json()).then(d => setBillingCities(d.cities || [])).catch(() => {}).finally(() => setLoadingBillingCities(false)); } }} disabled={!billingCountry || loadingBillingStates} className={inputCls()}>
                                  <option value="">{loadingBillingStates ? 'Loading...' : 'Select State'}</option>
                                  {billingStates.map((s: any) => <option key={s.id} value={s.id.toString()}>{s.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className={labelCls}>City *</label>
                                <select value={billingCity} onChange={e => { const c = billingCities.find((x: any) => x.id.toString() === e.target.value); setSelectedBillingCityName(c?.name || ''); setBillingCity(e.target.value); }} disabled={!billingState || loadingBillingCities} className={inputCls()}>
                                  <option value="">{loadingBillingCities ? 'Loading...' : 'Select City'}</option>
                                  {billingCities.map((c: any) => <option key={c.id} value={c.id.toString()}>{c.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className={labelCls}>ZIP Code *</label>
                                <input type="text" value={billingZip} onChange={e => setBillingZip(e.target.value)} className={inputCls()} />
                              </div>
                            </div>
                          )}
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-[#342A45] mb-4 border-b border-[#EAE4F2] pb-2">Payment Method</h3>
                          <div className="space-y-3">
                            {enabledPaymentMethods.cod && (
                              <label htmlFor="payment-cod" className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-[#917EAD] bg-[#EAE4F2]' : 'border-[#EAE4F2] hover:border-[#CDC4D9] bg-white'}`}>
                                <div className="flex items-center gap-3">
                                  <input id="payment-cod" type="radio" name="payment-method" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="accent-[#917EAD] w-4 h-4" />
                                  <div><span className="block text-sm font-bold text-[#342A45]">Cash on Delivery</span><span className="block text-xs text-[#837398]">Pay upon delivery</span></div>
                                </div>
                              </label>
                            )}

                            {enabledPaymentMethods.whatsapp && (
                              <label htmlFor="payment-whatsapp" className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${paymentMethod === 'whatsapp' ? 'border-[#917EAD] bg-[#EAE4F2]' : 'border-[#EAE4F2] hover:border-[#CDC4D9] bg-white'}`}>
                                <div className="flex items-center gap-3">
                                  <input id="payment-whatsapp" type="radio" name="payment-method" checked={paymentMethod === 'whatsapp'} onChange={() => setPaymentMethod('whatsapp')} className="accent-[#917EAD] w-4 h-4" />
                                  <div><span className="block text-sm font-bold text-[#342A45]">WhatsApp</span><span className="block text-xs text-[#837398]">Order via WhatsApp</span></div>
                                </div>
                              </label>
                            )}

                            {enabledPaymentMethods.telegram && (
                              <label htmlFor="payment-telegram" className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer transition-all ${paymentMethod === 'telegram' ? 'border-[#917EAD] bg-[#EAE4F2]' : 'border-[#EAE4F2] hover:border-[#CDC4D9] bg-white'}`}>
                                <div className="flex items-center gap-3">
                                  <input id="payment-telegram" type="radio" name="payment-method" checked={paymentMethod === 'telegram'} onChange={() => setPaymentMethod('telegram')} className="accent-[#917EAD] w-4 h-4" />
                                  <div><span className="block text-sm font-bold text-[#342A45]">Telegram</span><span className="block text-xs text-[#837398]">Order via Telegram</span></div>
                                </div>
                              </label>
                            )}

                            {Object.entries(enabledPaymentMethods).filter(([m]) => !['whatsapp', 'telegram', 'cod'].includes(m)).map(([method, config]: [string, any]) => (
                              <div key={method} className={`relative rounded-2xl border transition-all ${paymentMethod === method ? 'border-[#917EAD] bg-[#EAE4F2]' : 'border-[#EAE4F2] hover:border-[#CDC4D9] bg-white'}`}>
                                <label htmlFor={`payment-${method}`} className="flex items-center gap-3 p-4 cursor-pointer">
                                  <input id={`payment-${method}`} type="radio" name="payment-method" checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} className="accent-[#917EAD] w-4 h-4" />
                                  <div>
                                    <span className="block text-sm font-bold text-[#342A45]">{methodNames[method] || method.charAt(0).toUpperCase() + method.slice(1)}</span>
                                    <span className="block text-xs text-[#837398]">{method === 'bank' ? 'Transfer directly to our account' : `Pay securely with ${methodNames[method] || method}`}</span>
                                  </div>
                                </label>

                                {method === 'bank' && paymentMethod === 'bank' && config.details && (
                                  <div className="px-4 pb-4">
                                    <div className="bg-white p-4 rounded-xl border border-[#EAE4F2]">
                                      <p className="text-xs font-bold text-[#917EAD] mb-2">Transfer Details</p>
                                      <div className="text-sm text-[#342A45] whitespace-pre-line font-medium">{config.details}</div>
                                      <div className="mt-4 pt-4 border-t border-[#EAE4F2]">
                                        <label htmlFor="bank-transfer-file" className="block text-xs font-bold text-[#917EAD] mb-2">Upload Receipt *</label>
                                        <input type="file" id="bank-transfer-file" accept="image/*,application/pdf" onChange={e => { const f = e.target.files?.[0]; if (f) { setBankTransferFile(f); if (paymentErrors.bankTransferFile) setPaymentErrors(p => ({ ...p, bankTransferFile: '' })); } }} className={`block w-full text-sm text-[#342A45] border ${paymentErrors.bankTransferFile ? 'border-red-400' : 'border-[#EAE4F2]'} rounded-xl cursor-pointer bg-[#EFECF3] focus:outline-none p-2.5`} />
                                        {paymentErrors.bankTransferFile && <p className="mt-1 text-xs text-red-500 font-bold">{paymentErrors.bankTransferFile}</p>}
                                        {bankTransferFile && <p className="mt-1 text-xs text-[#917EAD] font-bold">✓ {bankTransferFile.name}</p>}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                        {paymentMethod === 'whatsapp' && (
                          <div>
                            <h3 className="text-sm font-bold text-[#342A45] mb-4 border-b border-[#EAE4F2] pb-2">WhatsApp Details</h3>
                            <label className={labelCls}>WhatsApp Number *</label>
                            <input type="tel" value={whatsappNumber} onChange={handleWhatsAppNumberChange} placeholder="+1234567890" className={inputCls(paymentErrors.whatsappNumber)} />
                            {paymentErrors.whatsappNumber && <p className="mt-1 text-xs text-red-500">{paymentErrors.whatsappNumber}</p>}
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-center mt-8 pt-5 border-t border-[#EAE4F2]">
                        <button type="button" onClick={() => setCurrentStep('review')} className="text-[#837398] hover:text-[#917EAD] text-sm font-extrabold transition-colors">
                          &larr; Back to Review
                        </button>
                        <button type="button" onClick={handlePlaceOrder} className="text-white bg-[var(--primary)] px-8 py-3.5 rounded-2xl font-extrabold text-sm transition-all duration-300 flex items-center gap-2 shadow-md hover:shadow-[0_4px_14px_rgba(90,139,156,0.25)]">
                          <Lock className="w-4 h-4" /> Place Order
                        </button>
                      </div>
                  </div>
                )}
              </div>

              {/* Order Summary Sidebar */}
              <div className="relative">
                <div className="bg-white rounded-3xl border border-[#EAE4F2] p-6 sm:p-8 sticky top-8">
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#EAE4F2]">
                    <Heart className="w-5 h-5 text-[#917EAD]" />
                    <h2 className="text-lg font-extrabold text-[#342A45]">Order Summary</h2>
                  </div>

                  {/* Summary Items */}
                  <div className="space-y-4 mb-6">
                    {cartItems.map(item => {
                      const hasSalePrice = item.sale_price && parseFloat(String(item.sale_price)) < parseFloat(String(item.price));
                      const itemPrice = hasSalePrice ? parseFloat(String(item.sale_price)) : parseFloat(String(item.price));
                      
                      return (
                        <div key={item.id} className="flex items-start gap-3">
                          <div className="h-14 w-14 flex-shrink-0 rounded-xl overflow-hidden border border-[#EAE4F2] bg-white">
                            <img src={item.cover_image ? getImageUrl(item.cover_image) : `https://placehold.co/80x80/fef7f7/5a8b9c?text=${encodeURIComponent(item.name)}`} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-[#342A45] line-clamp-2 leading-snug">{item.name}</p>
                            
                            {/* Variants & Options */}
                            {item.variant_name && item.variant_name !== 'default' && (
                              <p className="text-xs font-bold text-[#917EAD] mt-0.5">{item.variant_name}</p>
                            )}
                            
                            {(item.options || item.variants) && (
                              <div className="text-xs text-[#837398] font-medium mt-0.5 space-y-0.5">
                                {Object.entries(item.options || item.variants || {}).map(([key, value]) => (
                                  <div key={key} className="flex gap-1.5">
                                    <span className="font-bold text-[#342A45]">{key}:</span>
                                    <span>{String(value)}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            <p className="text-xs text-[#837398] font-medium mt-1">Qty: {item.quantity}</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-sm font-extrabold text-[#917EAD]">{formatCurrency((itemPrice * item.quantity) as any, storeSettings, currencies)}</p>
                            {hasSalePrice && (
                              <p className="text-[10px] text-[#A99CB8] line-through font-medium mt-0.5">
                                {formatCurrency((parseFloat(String(item.price)) * item.quantity) as any, storeSettings, currencies)}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {paymentErrors.general && (
                    <div className="mb-6 p-4 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl">
                      {paymentErrors.general}
                    </div>
                  )}

                  {/* Coupon Code */}
                  <div className="mb-6 pb-6 border-b border-[#EAE4F2]">
                    <label className="block text-sm font-bold text-[#342A45] mb-3">
                      Coupon Code
                    </label>
                    <div className="flex flex-col sm:flex-row rounded-2xl border-2 border-[#EAE4F2] overflow-hidden bg-white focus-within:border-[#917EAD] transition-colors duration-300">
                      <input 
                        type="text" 
                        value={couponCode} 
                        onChange={e => setCouponCode(e.target.value)} 
                        placeholder="Enter code" 
                        disabled={couponApplied} 
                        className="flex-1 px-4 py-3 border-0 bg-transparent text-[#342A45] placeholder:text-[#A99CB8] focus:ring-0 font-medium text-sm disabled:bg-gray-50 disabled:cursor-not-allowed" 
                      />
                      <button 
                        type="button" 
                        onClick={async () => {
                          if (couponApplied) { setCouponApplied(false); setCouponCode(''); setCouponDiscount(0); }
                          else if (couponCode) {
                            try {
                              const res = await fetch(route('api.coupon.validate'), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '' }, body: JSON.stringify({ store_id: store.id, coupon_code: couponCode, shipping_method_id: selectedShippingId || null }) });
                              const data = await res.json();
                              if (data.valid) { setCouponApplied(true); setCouponDiscount(data.discount); alert(data.message); } else { alert(data.message); }
                            } catch (error) { alert('Error validating coupon.'); }
                          }
                        }} 
                        className="w-full sm:w-auto sm:min-w-[96px] px-5 py-3 font-bold text-sm tracking-wide transition-all duration-300 !bg-[#917EAD] !hover:bg-[#7A6894] text-white shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {couponApplied ? 'Remove' : 'Apply'}
                      </button>
                    </div>
                    {couponApplied && (
                      <div className="flex items-center gap-2 text-sm text-[#917EAD] font-bold bg-[#EFECF3] px-4 py-2 rounded-2xl border border-[#EAE4F2] mt-3">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Coupon applied!
                      </div>
                    )}
                  </div>

                  {/* Summary Totals */}
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-sm text-[#837398] font-medium"><p>Subtotal</p><p className="text-[#342A45] font-bold">{formatCurrency(updatedCartSummary.subtotal, storeSettings, currencies)}</p></div>
                    {updatedCartSummary.discount > 0 && <div className="flex justify-between text-sm text-green-600 font-medium"><p>Discount</p><p className="font-bold">-{formatCurrency(updatedCartSummary.discount, storeSettings, currencies)}</p></div>}
                    <div className="flex justify-between text-sm text-[#837398] font-medium"><p>Shipping</p><p className="text-[#342A45] font-bold">{selectedShippingId ? (updatedCartSummary.shipping === 0 ? 'FREE' : formatCurrency(updatedCartSummary.shipping, storeSettings, currencies)) : 'Select method'}</p></div>
                    <div className="flex justify-between text-sm text-[#837398] font-medium"><p>Tax</p><p className="text-[#342A45] font-bold">{formatCurrency(updatedCartSummary.tax, storeSettings, currencies)}</p></div>
                    <div className="flex justify-between items-center pt-4 mt-4 border-t border-[#EAE4F2]">
                      <p className="text-[#342A45] font-bold text-sm">Total</p>
                      <p className="text-xl font-black text-[#917EAD]">{formatCurrency(updatedCartSummary.total, storeSettings, currencies)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2 pt-4 border-t border-[#EAE4F2]">
                    <Lock className="w-3.5 h-3.5 text-[#A99CB8]" />
                    <p className="text-xs font-bold text-[#A99CB8]">Secure Checkout</p>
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
