import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { toast } from '@/components/custom-toast';
import { PageTemplate } from '@/components/page-template';
import { Permission } from '@/components/Permission';
import { PlanSubscriptionModal } from '@/components/plan-subscription-modal';
import BadgeUI from '@/components/badge-ui';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePermissions } from '@/hooks/usePermissions';
import { formatSuperadminCurrency } from '@/utils/helpers';
import { cn } from '@/lib/utils';
import { router, useForm, usePage } from '@inertiajs/react';
import {
    Banknote,
    BarChart2,
    Bot,
    Box,
    CheckCircle2,
    Clock,
    Coins,
    CreditCard,
    FileText,
    Globe,
    HardDrive,
    IndianRupee,
    Mail,
    Pencil,
    Plus,
    Sparkles,
    Store,
    Trash2,
    Users,
    Wallet,
    X,
    Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Plan {
    id: number;
    name: string;
    price: string | number;
    formatted_price?: string;
    formattedPrice?: string;
    duration: string;
    description: string;
    trial_days: number;
    features: string[];
    stats: {
        stores?: number | string;
        users_per_store?: number | string;
        products_per_store?: number | string;
        storage: string;
        templates: number | string;
        businesses?: number | string;
        users?: number | string;
    };
    status: boolean;
    recommended?: boolean;
    is_default?: boolean;
    is_current?: boolean;
    is_trial_available?: boolean;
    paymentMethods?: any[];
}

interface Props {
    plans: Plan[];
    billingCycle: 'monthly' | 'yearly';
    hasDefaultPlan?: boolean;
    isAdmin?: boolean;
    currentPlan?: any;
    userTrialUsed?: boolean;
    paymentMethods?: any[];
    activePlansCount?: number;
}

export default function Plans({
    plans: initialPlans,
    billingCycle: initialBillingCycle = 'monthly',
    hasDefaultPlan,
    isAdmin = false,
    currentPlan,
    userTrialUsed,
    paymentMethods = [],
    activePlansCount = 0,
}: Props) {
    const { t } = useTranslation();
    const { auth, flash, globalSettings } = usePage().props as any;
    const [plans, setPlans] = useState<Plan[]>(initialPlans);
    const { hasPermission } = usePermissions();

    // Use currentPlan's duration if available, otherwise use initialBillingCycle
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>(currentPlan?.duration === 'yearly' ? 'yearly' : initialBillingCycle);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [planToDelete, setPlanToDelete] = useState<Plan | null>(null);
    const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

    const { post, processing } = useForm();

    useEffect(() => {
        if (initialBillingCycle) {
            setBillingCycle(initialBillingCycle as 'monthly' | 'yearly');
        }
    }, [initialBillingCycle]);

    // Helper function to safely format currency using superadmin settings
    const formatCurrency = (amount: string | number) => {
        const numericAmount = typeof amount === 'number' ? amount : parseFloat(amount);
        return formatSuperadminCurrency(numericAmount);
    };

    // Update plans when initialPlans changes
    useEffect(() => {
        setPlans(initialPlans);
    }, [initialPlans]);

    // Handle flash messages from controller
    useEffect(() => {
        if (flash?.success) {
            toast.success(t(flash.success));
        }
        if (flash?.error) {
            toast.error(t(flash.error));
        }
    }, [flash, t]);

    // Function to handle billing cycle change
    const handleBillingCycleChange = (value: 'monthly' | 'yearly') => {
        setBillingCycle(value);
        router.get(route('plans.index'), { billing_cycle: value }, { preserveState: true });
    };

    // Company plan actions
    const handlePlanRequest = (planId: number) => {
        if (!globalSettings?.is_demo) {
            toast.loading(t('Submitting plan request...'));
        }

        router.post(
            route('plans.request'),
            {
                plan_id: planId,
                billing_cycle: billingCycle,
            },
            {
                onSuccess: () => {
                    toast.dismiss();
                },
                onError: (errors) => {
                    toast.dismiss();
                    if (typeof errors === 'string') {
                        toast.error(t(errors));
                    } else {
                        toast.error(t('Failed to submit plan request: {{errors}}', { errors: Object.values(errors).join(', ') }));
                    }
                },
            },
        );
    };

    const handleStartTrial = (planId: number) => {
        if (!globalSettings?.is_demo) {
            toast.loading(t('Starting trial...'));
        }

        router.post(
            route('plans.trial'),
            {
                plan_id: planId,
            },
            {
                onSuccess: () => {
                    toast.dismiss();
                },
                onError: (errors) => {
                    toast.dismiss();
                    if (typeof errors === 'string') {
                        toast.error(t(errors));
                    } else {
                        toast.error(t('Failed to start trial: {{errors}}', { errors: Object.values(errors).join(', ') }));
                    }
                },
            },
        );
    };

    const handleSubscribe = async (planId: number) => {
        const plan = plans.find((p) => p.id === planId);
        if (plan) {
            try {
                const response = await fetch(route('payment.methods'));
                if (!response.ok) {
                    try {
                        const errorData = await response.json();
                        if (errorData.demo_mode) {
                            toast.error(errorData.message);
                            return;
                        }
                    } catch (e) {
                        // If JSON parsing fails, fall through to generic error
                    }
                    toast.error(t('Failed to load payment methods'));
                    return;
                }
                const paymentMethods = await response.json();
                setSelectedPlan({ ...plan, paymentMethods });
                setIsSubscriptionModalOpen(true);
            } catch (error) {
                toast.error(t('Failed to load payment methods'));
            }
        }
    };

    const formatPaymentMethods = (paymentSettings: any) => {
        const methods = [];

        if (paymentSettings?.is_bank_enabled === true || paymentSettings?.is_bank_enabled === '1') {
            methods.push({
                id: 'bank',
                name: t('Bank Transfer'),
                icon: <Banknote className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_stripe_enabled === true || paymentSettings?.is_stripe_enabled === '1') {
            methods.push({
                id: 'stripe',
                name: t('Stripe'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_paypal_enabled === true || paymentSettings?.is_paypal_enabled === '1') {
            methods.push({
                id: 'paypal',
                name: t('PayPal'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_razorpay_enabled === true || paymentSettings?.is_razorpay_enabled === '1') {
            methods.push({
                id: 'razorpay',
                name: t('Razorpay'),
                icon: <IndianRupee className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (
            (paymentSettings?.is_mercadopago_enabled === true || paymentSettings?.is_mercadopago_enabled === '1') &&
            paymentSettings?.mercadopago_access_token
        ) {
            methods.push({
                id: 'mercadopago',
                name: t('MercadoPago'),
                icon: <Wallet className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_paystack_enabled === true || paymentSettings?.is_paystack_enabled === '1') {
            methods.push({
                id: 'paystack',
                name: t('Paystack'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_flutterwave_enabled === true || paymentSettings?.is_flutterwave_enabled === '1') {
            methods.push({
                id: 'flutterwave',
                name: t('Flutterwave'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_paytabs_enabled === true || paymentSettings?.is_paytabs_enabled === '1') {
            methods.push({
                id: 'paytabs',
                name: t('PayTabs'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_skrill_enabled === true || paymentSettings?.is_skrill_enabled === '1') {
            methods.push({
                id: 'skrill',
                name: t('Skrill'),
                icon: <Wallet className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_coingate_enabled === true || paymentSettings?.is_coingate_enabled === '1') {
            methods.push({
                id: 'coingate',
                name: t('CoinGate'),
                icon: <Coins className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_payfast_enabled === true || paymentSettings?.is_payfast_enabled === '1') {
            methods.push({
                id: 'payfast',
                name: t('Payfast'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_tap_enabled === true || paymentSettings?.is_tap_enabled === '1') {
            methods.push({
                id: 'tap',
                name: t('Tap'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_xendit_enabled === true || paymentSettings?.is_xendit_enabled === '1') {
            methods.push({
                id: 'xendit',
                name: t('Xendit'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_paytr_enabled === true || paymentSettings?.is_paytr_enabled === '1') {
            methods.push({
                id: 'paytr',
                name: t('PayTR'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_mollie_enabled === true || paymentSettings?.is_mollie_enabled === '1') {
            methods.push({
                id: 'mollie',
                name: t('Mollie'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_toyyibpay_enabled === true || paymentSettings?.is_toyyibpay_enabled === '1') {
            methods.push({
                id: 'toyyibpay',
                name: t('toyyibPay'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_cashfree_enabled === true || paymentSettings?.is_cashfree_enabled === '1') {
            methods.push({
                id: 'cashfree',
                name: t('Cashfree'),
                icon: <IndianRupee className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_khalti_enabled === true || paymentSettings?.is_khalti_enabled === '1') {
            methods.push({
                id: 'khalti',
                name: t('Khalti'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_iyzipay_enabled === true || paymentSettings?.is_iyzipay_enabled === '1') {
            methods.push({
                id: 'iyzipay',
                name: t('Iyzipay'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_benefit_enabled === true || paymentSettings?.is_benefit_enabled === '1') {
            methods.push({
                id: 'benefit',
                name: t('Benefit'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_ozow_enabled === true || paymentSettings?.is_ozow_enabled === '1') {
            methods.push({
                id: 'ozow',
                name: t('Ozow'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_easebuzz_enabled === true || paymentSettings?.is_easebuzz_enabled === '1') {
            methods.push({
                id: 'easebuzz',
                name: t('Easebuzz'),
                icon: <IndianRupee className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_authorizenet_enabled === true || paymentSettings?.is_authorizenet_enabled === '1') {
            methods.push({
                id: 'authorizenet',
                name: t('AuthorizeNet'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_fedapay_enabled === true || paymentSettings?.is_fedapay_enabled === '1') {
            methods.push({
                id: 'fedapay',
                name: t('FedaPay'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_payhere_enabled === true || paymentSettings?.is_payhere_enabled === '1') {
            methods.push({
                id: 'payhere',
                name: t('PayHere'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_cinetpay_enabled === true || paymentSettings?.is_cinetpay_enabled === '1') {
            methods.push({
                id: 'cinetpay',
                name: t('CinetPay'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_paiement_enabled === true || paymentSettings?.is_paiement_enabled === '1') {
            methods.push({
                id: 'paiement',
                name: t('Paiement Pro'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_nepalste_enabled === true || paymentSettings?.is_nepalste_enabled === '1') {
            methods.push({
                id: 'nepalste',
                name: t('Nepalste'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_yookassa_enabled === true || paymentSettings?.is_yookassa_enabled === '1') {
            methods.push({
                id: 'yookassa',
                name: t('YooKassa'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_aamarpay_enabled === true || paymentSettings?.is_aamarpay_enabled === '1') {
            methods.push({
                id: 'aamarpay',
                name: t('Aamarpay'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        if (paymentSettings?.is_midtrans_enabled === true || paymentSettings?.is_midtrans_enabled === '1') {
            methods.push({
                id: 'midtrans',
                name: t('Midtrans'),
                icon: <CreditCard className="h-5 w-5" />,
                enabled: true,
            });
        }

        return methods;
    };

    // Check if plan is currently active for the DISPLAYED billing cycle (AccountGo logic)
    const isPlanCurrentForCycle = (plan: Plan) => {
        if (!plan.is_current) return false;
        const userDuration = (currentPlan?.duration || auth?.user?.plan_duration || '').toLowerCase();
        const isTrial = Boolean(
            auth?.user?.is_trial == 1 ||
            auth?.user?.is_trial === true ||
            currentPlan?.is_trial == 1 ||
            currentPlan?.is_trial === true ||
            userDuration === 'trial'
        );
        // Lifetime or trial: show on any tab
        if (isTrial || ['trial', 'lifetime'].includes(userDuration)) return true;
        const displayCycle = billingCycle.toLowerCase();
        return userDuration === displayCycle;
    };

    const getActionButton = (plan: Plan) => {
        // If currently subscribed and on matching billing cycle tab — show expiry info (AccountGo style)
        if (isPlanCurrentForCycle(plan)) {
            const isTrial = Boolean(
                auth?.user?.is_trial == 1 ||
                auth?.user?.is_trial === true ||
                currentPlan?.is_trial == 1 ||
                currentPlan?.is_trial === true ||
                currentPlan?.duration === 'trial' ||
                (auth?.user?.trial_expire_date && !auth?.user?.plan_expire_date) ||
                (currentPlan?.trial_expire_date && !currentPlan?.expires_at)
            );
            const userExpireDate = isTrial ? auth?.user?.trial_expire_date : auth?.user?.plan_expire_date;
            const expireDate = isTrial
                ? (auth?.user?.trial_expire_date || currentPlan?.trial_expire_date)
                : (currentPlan?.expires_at || currentPlan?.plan_expire_date || userExpireDate);

            let formattedExpire = '';
            if (expireDate) {
                if (typeof window !== 'undefined' && (window as any).appSettings?.formatDateTime) {
                    formattedExpire = (window as any).appSettings.formatDateTime(expireDate, false) || '';
                } else if (typeof window !== 'undefined' && (window as any).appSettings?.formatDate) {
                    formattedExpire = (window as any).appSettings.formatDate(expireDate) || '';
                }
                if (!formattedExpire) {
                    try {
                        formattedExpire = new Date(expireDate).toLocaleDateString([], { dateStyle: 'medium' });
                    } catch (e) {
                        formattedExpire = String(expireDate);
                    }
                }
            }

            return (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-50/60 dark:bg-emerald-950/20 p-2.5 text-center">
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {expireDate
                            ? `${isTrial ? t('Trial Expires on') : t('Expires on')} ${formattedExpire}`
                            : t('Lifetime')}
                    </p>
                </div>
            );
        }

        const canTrial = hasPermission('trial-plans');
        const canSubscribe = hasPermission('subscribe-plans');
        const canRequest = hasPermission('request-plans');
        const isTrialUsed = Boolean(userTrialUsed || (auth?.user?.is_trial !== null && auth?.user?.is_trial !== undefined));

        if (plan.is_trial_available && !isTrialUsed && canTrial) {
            return (
                <div className="space-y-2">
                    <Button onClick={() => handleStartTrial(plan.id)} disabled={processing} variant="outline" className="w-full">
                        <Zap className="mr-2 h-4 w-4" />
                        {t('Start {{days}} Day Trial', { days: plan.trial_days })}
                    </Button>
                    {canSubscribe && (
                        <Button onClick={() => handleSubscribe(plan.id)} disabled={processing} className="w-full">
                            {t('Subscribe Now')}
                        </Button>
                    )}
                </div>
            );
        }

        return (
            <div className="space-y-2">
                {canRequest && (
                    <Button onClick={() => handlePlanRequest(plan.id)} disabled={processing} variant="outline" className="w-full">
                        <Clock className="mr-2 h-4 w-4" />
                        {t('Request Plan')}
                    </Button>
                )}
                {canSubscribe && (
                    <Button onClick={() => handleSubscribe(plan.id)} disabled={processing} className="w-full">
                        {t('Subscribe Now')}
                    </Button>
                )}
                {!canRequest && !canSubscribe && (
                    <div className="text-muted-foreground py-4 text-center text-sm">{t('Contact administrator for plan access')}</div>
                )}
            </div>
        );
    };

    // Function to get the appropriate icon for a feature
    const getFeatureIcon = (feature: string) => {
        switch (feature) {
            case 'Custom Domain':
                return <Globe className="h-4 w-4" />;
            case 'Subdomain':
                return <Globe className="h-4 w-4" />;
            case 'PWA':
                return <FileText className="h-4 w-4" />;
            case 'Blog Module':
                return <FileText className="h-4 w-4" />;
            case 'AI Integration':
                return <Bot className="h-4 w-4" />;
            case 'Analytics':
                return <BarChart2 className="h-4 w-4" />;
            case 'Email Support':
                return <Mail className="h-4 w-4" />;
            case 'API Access':
                return <Box className="h-4 w-4" />;
            case 'Priority Support':
                return <Users className="h-4 w-4" />;
            case 'Storage':
                return <HardDrive className="h-4 w-4" />;
            default:
                return <CheckCircle2 className="h-4 w-4" />;
        }
    };

    // Function to check if a feature is included in the plan
    const isFeatureIncluded = (plan: Plan, feature: string) => {
        return plan.features.includes(feature);
    };

    // Function to toggle plan status
    const togglePlanStatus = (planId: number) => {
        const plan = plans.find((p) => p.id === planId);
        const newStatus = !plan?.status;
        if (!globalSettings?.is_demo) {
            toast.loading(`${newStatus ? t('Activating') : t('Deactivating')} plan...`);
        }

        router.post(
            route('plans.toggle-status', planId),
            {},
            {
                preserveState: true,
                onSuccess: () => {
                    if (!globalSettings?.is_demo) {
                        toast.dismiss();
                    }
                    setPlans(plans.map((p) => (p.id === planId ? { ...p, status: !p.status } : p)));
                },
                onError: (errors) => {
                    if (!globalSettings?.is_demo) {
                        toast.dismiss();
                    }
                    if (typeof errors === 'string') {
                        toast.error(t(errors));
                    } else {
                        toast.error(t('Failed to update plan status: {{errors}}', { errors: Object.values(errors).join(', ') }));
                    }
                },
            },
        );
    };

    // Function to handle delete
    const handleDelete = (plan: Plan) => {
        setPlanToDelete(plan);
        setIsDeleteModalOpen(true);
    };

    // Function to handle delete confirmation
    const handleDeleteConfirm = () => {
        if (planToDelete) {
            if (!globalSettings?.is_demo) {
                toast.loading(t('Deleting plan...'));
            }

            router.delete(route('plans.destroy', planToDelete.id), {
                onSuccess: () => {
                    setIsDeleteModalOpen(false);
                    setPlanToDelete(null);
                    toast.dismiss();
                },
                onError: (errors) => {
                    toast.dismiss();
                    if (typeof errors === 'string') {
                        toast.error(t(errors));
                    } else {
                        toast.error(t('Failed to delete plan: {{errors}}', { errors: Object.values(errors).join(', ') }));
                    }
                },
            });
        }
    };

    // Common features to display for all plans
    const commonFeatures = ['Custom Domain', 'Subdomain', 'PWA', 'AI Integration', 'Custom Pages', 'Blog', 'Shipping Method'];

    // Define stat icons
    const statIcons = {
        stores: <Store className="h-4 w-4 sm:h-5 sm:w-5" />,
        users_per_store: <Users className="h-4 w-4 sm:h-5 sm:w-5" />,
        products_per_store: <Box className="h-4 w-4 sm:h-5 sm:w-5" />,
        storage: <HardDrive className="h-4 w-4 sm:h-5 sm:w-5" />,
        templates: <FileText className="h-4 w-4 sm:h-5 sm:w-5" />,
    };

    return (
        <PageTemplate
            title={t('Plans')}
            description={isAdmin ? t('Manage subscription plans for your customers') : t('Select the perfect plan for your business needs')}
            url="/plans"
            breadcrumbs={[{ title: t('Dashboard'), href: route('dashboard') }, { title: t('Plans') }]}
        >
            <div className="space-y-8">
                {/* Header with controls */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-foreground sm:text-lg">
                            {isAdmin ? t('Subscription Plans') : t('Choose Your Plan')}
                        </h2>
                        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                            {isAdmin
                                ? t('Create and manage subscription plans to offer different service tiers to your customers.')
                                : t('Select the perfect plan for your business needs')}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <Tabs
                            value={billingCycle}
                            onValueChange={(v) => handleBillingCycleChange(v as 'monthly' | 'yearly')}
                            className="w-full sm:w-auto"
                        >
                            <TabsList className="grid w-full grid-cols-2 h-8 sm:min-w-[240px] items-center justify-center rounded-lg bg-muted/80 p-0.5 text-muted-foreground shadow-xs">
                                <TabsTrigger
                                    value="monthly"
                                    className="h-7 rounded-md px-3 text-xs font-medium transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
                                >
                                    {t('Monthly')}
                                </TabsTrigger>
                                <TabsTrigger
                                    value="yearly"
                                    className="flex h-7 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition-all data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-xs"
                                >
                                    <span>{t('Yearly')}</span>
                                    <BadgeUI
                                        className="bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35 text-[10px] font-medium px-1.5 py-0.5 rounded"
                                    >
                                        {t('Save 20%')}
                                    </BadgeUI>
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>
                        <Permission permission="create-plans">
                            <Button size="sm" onClick={() => router.get(route('plans.create'))}>
                                <Plus className="h-4 w-4 mr-2" />
                                {t('Add Plan')}
                            </Button>
                        </Permission>
                    </div>
                </div>

                {/* Plans grid */}
                {plans.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 p-12 text-center bg-card">
                        <div className="rounded-full bg-muted p-4 text-muted-foreground mb-4">
                            <Store className="h-8 w-8" />
                        </div>
                        <h3 className="text-base font-semibold text-foreground">{t('No Plans Found')}</h3>
                        <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-sm">
                            {isAdmin
                                ? t('Get started by creating your first subscription plan.')
                                : t('There are currently no active plans available for subscription.')}
                        </p>
                        {isAdmin && (
                            <Permission permission="create-plans">
                                <Button size="sm" className="mt-4" onClick={() => router.get(route('plans.create'))}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    {t('Add Plan')}
                                </Button>
                            </Permission>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:gap-7 md:grid-cols-2 lg:grid-cols-3">
                        {plans.map((plan) => (
                            <div
                                key={plan.id}
                                className={cn(
                                    "group relative flex h-full flex-col rounded-2xl border bg-card text-card-foreground transition-all duration-300",
                                    plan.recommended
                                        ? "border-primary shadow-lg ring-1 ring-primary/25 scale-[1.02] z-10"
                                        : "border-border/70 shadow-xs hover:border-primary/40 hover:shadow-md",
                                    isAdmin && !plan.status && !globalSettings?.is_demo && "opacity-60"
                                )}
                            >
                                {/* Recommended indicator */}
                                {plan.recommended && (
                                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20">
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1 text-xs font-semibold text-primary-foreground shadow-md ring-2 ring-background whitespace-nowrap">
                                            <Sparkles className="h-3.5 w-3.5" />
                                            {t('Recommended')}
                                        </span>
                                    </div>
                                )}

                                {/* Status & Trial indicators - Admin only */}
                                {isAdmin && (
                                    <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 flex-wrap justify-end">
                                        {plan.is_default && (
                                            <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/35">
                                                {t('Default')}
                                            </BadgeUI>
                                        )}
                                        {plan.trial_days > 0 && (
                                            <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-500/15 dark:text-purple-400 dark:ring-purple-500/35">
                                                {t('{{days}} Days Trial', { days: plan.trial_days })}
                                            </BadgeUI>
                                        )}
                                        <BadgeUI
                                            className={
                                                plan.status
                                                    ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35'
                                                    : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/35'
                                            }
                                        >
                                            {plan.status ? t('Active') : t('Inactive')}
                                        </BadgeUI>
                                    </div>
                                )}

                                {/* Trial indicator - Company only */}
                                {!isAdmin && plan.trial_days > 0 && !isPlanCurrentForCycle(plan) && (
                                    <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
                                        <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-500/15 dark:text-purple-400 dark:ring-purple-500/35">
                                            {t('{{days}} Days Trial', { days: plan.trial_days })}
                                        </BadgeUI>
                                    </div>
                                )}

                                {/* Active ribbon - Company only, on matching billing cycle tab */}
                                {!isAdmin && isPlanCurrentForCycle(plan) && (
                                    <div className="pointer-events-none absolute -top-px -right-px z-10 h-[90px] w-[90px] overflow-hidden rounded-tr-2xl">
                                        <div className="bg-primary text-primary-foreground absolute top-[18px] -right-[30px] w-[120px] rotate-45 transform py-1 text-center text-xs font-semibold capitalize shadow-sm">
                                            {t('Active')}
                                        </div>
                                    </div>
                                )}

                                {/* Card Body */}
                                <div className="flex h-full flex-col p-5 sm:p-6">
                                    {/* Plan header */}
                                    <div>
                                        <h3
                                            className="text-xl font-bold text-foreground truncate pr-44"
                                            title={plan.name}
                                        >
                                            {plan.name}
                                        </h3>
                                        <div className="mt-1.5 mb-2 flex items-baseline gap-1.5">
                                            <span className="text-3xl font-bold text-foreground">
                                                {plan.formatted_price || (plan as any).formattedPrice || formatCurrency(plan.price)}
                                            </span>
                                            <span className="text-muted-foreground text-xs font-medium">
                                                /{t(plan.duration.toLowerCase())}
                                            </span>
                                        </div>
                                        <p className="text-muted-foreground text-xs leading-relaxed line-clamp-2">
                                            {plan.description || t('No description provided')}
                                        </p>
                                    </div>

                                    {/* Clean Divider */}
                                    <div className="my-3.5 border-t border-border/60" />

                                    {/* Features */}
                                    <div className="mb-5 flex-1">
                                        <h4 className="text-muted-foreground mb-3 text-xs font-semibold capitalize">
                                            {t('Features')}
                                        </h4>
                                        <ul className="space-y-2.5">
                                            {commonFeatures.map((feature, index) => {
                                                const included = isFeatureIncluded(plan, feature);
                                                return (
                                                    <li key={index} className="flex items-center gap-2.5">
                                                        {included ? (
                                                            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                            </div>
                                                        ) : (
                                                            <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground/40">
                                                                <X className="h-3 w-3" />
                                                            </div>
                                                        )}
                                                        <span
                                                            className={cn(
                                                                "text-xs sm:text-sm",
                                                                included ? "text-foreground font-medium" : "text-muted-foreground/60"
                                                            )}
                                                        >
                                                            {t(feature)}
                                                        </span>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>

                                    {/* Usage limits */}
                                    <div className="mb-5">
                                        <h4 className="text-muted-foreground mb-3 text-xs font-semibold capitalize">
                                            {t('Usage Limits')}
                                        </h4>
                                        <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                                            {/* Stores */}
                                            <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/20 p-2.5 transition-colors hover:border-border">
                                                <div className="shrink-0 rounded-lg bg-blue-500/10 p-2 text-blue-600 dark:text-blue-400">
                                                    <Store className="h-4 w-4" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="truncate text-base font-bold text-foreground">
                                                        {plan.stats.stores ?? (plan.stats as any).businesses ?? 0}
                                                    </div>
                                                    <div className="truncate text-xs font-medium text-muted-foreground capitalize" title={t('Stores')}>
                                                        {t('Stores')}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Users / Store */}
                                            <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/20 p-2.5 transition-colors hover:border-border">
                                                <div className="shrink-0 rounded-lg bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400">
                                                    <Users className="h-4 w-4" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="truncate text-base font-bold text-foreground">
                                                        {plan.stats.users_per_store ?? (plan.stats as any).users ?? 0}
                                                    </div>
                                                    <div className="truncate text-xs font-medium text-muted-foreground capitalize" title={t('Users/Store')}>
                                                        {t('Users/Store')}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Products / Store */}
                                            <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/20 p-2.5 transition-colors hover:border-border">
                                                <div className="shrink-0 rounded-lg bg-orange-500/10 p-2 text-orange-600 dark:text-orange-400">
                                                    <Box className="h-4 w-4" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="truncate text-base font-bold text-foreground">
                                                        {plan.stats.products_per_store ?? 0}
                                                    </div>
                                                    <div className="truncate text-xs font-medium text-muted-foreground capitalize" title={t('Products/Store')}>
                                                        {t('Products/Store')}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Storage */}
                                            <div className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-muted/20 p-2.5 transition-colors hover:border-border">
                                                <div className="shrink-0 rounded-lg bg-amber-500/10 p-2 text-amber-600 dark:text-amber-400">
                                                    <HardDrive className="h-4 w-4" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="truncate text-base font-bold text-foreground">
                                                        {plan.stats.storage}
                                                    </div>
                                                    <div className="truncate text-xs font-medium text-muted-foreground capitalize" title={t('Storage')}>
                                                        {t('Storage')}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Store Themes (Full width col-span-2) */}
                                            <div className="col-span-2 flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 px-3 py-2 transition-colors hover:border-border">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="shrink-0 rounded-lg bg-purple-500/10 p-1.5 text-purple-600 dark:text-purple-400">
                                                        <FileText className="h-4 w-4" />
                                                    </div>
                                                    <span className="text-xs font-medium text-muted-foreground capitalize">
                                                        {t('Store Themes')}
                                                    </span>
                                                </div>
                                                <span className="text-base font-bold text-foreground">
                                                    {plan.stats.templates}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="mt-auto pt-4">
                                        <Permission permission="manage-plans" fallback={getActionButton(plan)}>
                                            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/20 px-3 py-2">
                                                <div className="flex items-center gap-2">
                                                    <Switch
                                                        checked={plan.status}
                                                        onCheckedChange={() => togglePlanStatus(plan.id)}
                                                        className={plan.status ? 'data-[state=checked]:bg-primary' : ''}
                                                    />
                                                    <span className="text-xs font-medium text-muted-foreground">
                                                        {plan.status ? t('Active') : t('Inactive')}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Permission permission="edit-plans">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/80 rounded-lg transition-colors"
                                                            title={t('Edit')}
                                                            onClick={() => router.get(route('plans.edit', plan.id))}
                                                        >
                                                            <Pencil className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </Permission>

                                                    {!plan.is_default && (
                                                        <Permission permission="delete-plans">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted/80 rounded-lg transition-colors"
                                                                title={t('Delete')}
                                                                onClick={() => handleDelete(plan)}
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </Button>
                                                        </Permission>
                                                    )}
                                                </div>
                                            </div>
                                        </Permission>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Delete Modal - Admin only */}
                {isAdmin && (
                    <CrudDeleteModal
                        isOpen={isDeleteModalOpen}
                        onClose={() => setIsDeleteModalOpen(false)}
                        onConfirm={handleDeleteConfirm}
                        itemName={planToDelete?.name || ''}
                        entityName="plan"
                    />
                )}

                {/* Subscription Modal - Company only */}
                {!isAdmin && selectedPlan && (
                    <PlanSubscriptionModal
                        isOpen={isSubscriptionModalOpen}
                        onClose={() => {
                            setIsSubscriptionModalOpen(false);
                            setSelectedPlan(null);
                        }}
                        onSuccess={() => {
                            router.reload({ only: ['plans', 'currentPlan'] });
                        }}
                        plan={selectedPlan}
                        billingCycle={billingCycle}
                        paymentMethods={formatPaymentMethods(selectedPlan.paymentMethods)}
                    />
                )}
            </div>
        </PageTemplate>
    );
}
