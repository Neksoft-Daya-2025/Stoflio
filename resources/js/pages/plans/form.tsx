import React, { useState, useId } from 'react';
import { PageTemplate } from '@/components/page-template';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { router, usePage } from '@inertiajs/react';
import { getStoreThemes } from '@/data/storeThemes';
import InputError from '@/components/input-error';
import { toast } from '@/components/custom-toast';
import { formatSuperadminCurrency, getCurrencySymbol } from '@/utils/helpers';
import { cn } from '@/lib/utils';
import {
  Store,
  Users,
  Package,
  HardDrive,
  Globe,
  Link2,
  Smartphone,
  Sparkles,
  FileText,
  BookOpen,
  Truck,
  Clock,
  Palette,
  Check,
  CheckCheck,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Coins,
  Layers,
  Settings2,
  Percent,
} from 'lucide-react';

export interface Plan {
  id: number;
  name: string;
  price: number;
  yearly_price: number | null;
  duration: string;
  description: string | null;
  max_stores: number;
  max_users_per_store: number;
  max_products_per_store: number;
  storage_limit: number;
  enable_custdomain: string;
  enable_custsubdomain: string;
  pwa_business: string;
  enable_chatgpt: string;
  enable_custom_pages: string;
  enable_blog: string;
  enable_shipping_method: string;
  themes: string[] | null;
  is_trial: string | null;
  trial_day: number;
  is_plan_enable: string;
  is_default: boolean;
}

interface Props {
  plan?: Plan;
  hasDefaultPlan?: boolean;
  otherDefaultPlanExists?: boolean;
}

export default function PlanForm({ plan, hasDefaultPlan = false, otherDefaultPlanExists = false }: Props) {
  const { t } = useTranslation();
  const { errors } = usePage().props as any;
  const [processing, setProcessing] = useState(false);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const isEdit = !!plan;

  const currencySymbol = getCurrencySymbol();
  const allThemes = getStoreThemes();

  const [formData, setFormData] = useState({
    name: plan?.name || '',
    price: plan?.price !== undefined && plan?.price !== null ? plan.price : '',
    yearly_price: plan?.yearly_price !== undefined && plan?.yearly_price !== null ? plan.yearly_price : '',
    duration: plan?.duration || 'monthly',
    description: plan?.description || '',
    max_stores: plan?.max_stores !== undefined && plan?.max_stores !== null ? plan.max_stores : '',
    max_users_per_store: plan?.max_users_per_store !== undefined && plan?.max_users_per_store !== null ? plan.max_users_per_store : '',
    max_products_per_store: plan?.max_products_per_store !== undefined && plan?.max_products_per_store !== null ? plan.max_products_per_store : '',
    storage_limit: plan?.storage_limit !== undefined && plan?.storage_limit !== null ? plan.storage_limit : '',
    enable_custdomain: plan?.enable_custdomain || 'off',
    enable_custsubdomain: plan?.enable_custsubdomain || 'off',
    pwa_business: plan?.pwa_business || 'off',
    enable_chatgpt: plan?.enable_chatgpt || 'off',
    enable_custom_pages: plan?.enable_custom_pages || 'off',
    enable_blog: plan?.enable_blog || 'off',
    enable_shipping_method: plan?.enable_shipping_method || 'off',
    themes: Array.isArray(plan?.themes) ? plan.themes : [],
    is_trial: plan?.is_trial || null,
    trial_day: plan?.trial_day !== undefined && plan?.trial_day !== null ? plan.trial_day : '',
    is_plan_enable: plan?.is_plan_enable || 'on',
    is_default: plan?.is_default || false,
  });

  const formErrors = { ...errors, ...clientErrors };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (clientErrors[name]) {
      setClientErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => {
      const next = { ...prev, [name]: checked ? 'on' : 'off' };
      if (name === 'is_trial' && checked && (!prev.trial_day || Number(prev.trial_day) <= 0)) {
        next.trial_day = 14;
      }
      return next;
    });

    if (clientErrors[name]) {
      setClientErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleDefaultChange = (checked: boolean) => {
    setFormData(prev => ({ ...prev, is_default: checked }));
  };

  // Theme selection helpers
  const selectedThemes = Array.isArray(formData.themes) ? formData.themes : [];
  const isAllThemesSelected = selectedThemes.length === allThemes.length;
  const isNoThemesSelected = selectedThemes.length === 0;

  const handleSelectAllThemes = () => {
    setFormData(prev => ({
      ...prev,
      themes: allThemes.map(t => t.id)
    }));
  };

  const handleClearAllThemes = () => {
    setFormData(prev => ({
      ...prev,
      themes: []
    }));
  };

  const handleToggleTheme = (themeId: string) => {
    const currentThemes = Array.isArray(formData.themes) ? formData.themes : [];
    if (currentThemes.includes(themeId)) {
      setFormData(prev => ({
        ...prev,
        themes: currentThemes.filter(id => id !== themeId)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        themes: [...currentThemes, themeId]
      }));
    }
  };

  // Interactive pricing calculations
  const monthlyNum = Number(formData.price) || 0;
  const yearlyNum = formData.yearly_price !== '' && formData.yearly_price !== null && formData.yearly_price !== undefined
    ? Number(formData.yearly_price)
    : null;

  const recommendedYearly = monthlyNum > 0 ? (monthlyNum * 12 * 0.8).toFixed(2) : null;
  const fullYearlyCost = monthlyNum * 12;
  const actualDiscountPercent = yearlyNum !== null && fullYearlyCost > 0
    ? Math.max(0, Math.round(((fullYearlyCost - yearlyNum) / fullYearlyCost) * 100))
    : 20;

  const handleApplyRecommendedYearly = () => {
    if (recommendedYearly) {
      setFormData(prev => ({ ...prev, yearly_price: recommendedYearly }));
      if (clientErrors.yearly_price) {
        setClientErrors(prev => {
          const next = { ...prev };
          delete next.yearly_price;
          return next;
        });
      }
    }
  };

  // Validation logic
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Plan Name
    if (!formData.name || !formData.name.trim()) {
      newErrors.name = t('Plan name is required');
    } else if (formData.name.trim().length > 100) {
      newErrors.name = t('Plan name cannot exceed 100 characters');
    }

    // Monthly Price
    if (formData.price === '' || formData.price === null || formData.price === undefined) {
      newErrors.price = t('Monthly price is required');
    } else if (isNaN(Number(formData.price)) || Number(formData.price) < 0) {
      newErrors.price = t('Monthly price must be a valid number (0 or greater)');
    }

    // Yearly Price
    if (formData.yearly_price !== '' && formData.yearly_price !== null && formData.yearly_price !== undefined) {
      if (isNaN(Number(formData.yearly_price)) || Number(formData.yearly_price) < 0) {
        newErrors.yearly_price = t('Yearly price must be a valid number (0 or greater)');
      }
    }

    // Maximum Stores
    if (formData.max_stores === '' || formData.max_stores === null || formData.max_stores === undefined) {
      newErrors.max_stores = t('Maximum stores is required');
    } else if (isNaN(Number(formData.max_stores)) || Number(formData.max_stores) < 0 || !Number.isInteger(Number(formData.max_stores))) {
      newErrors.max_stores = t('Maximum stores must be a non-negative whole number');
    }

    // Maximum Users per Store
    if (formData.max_users_per_store === '' || formData.max_users_per_store === null || formData.max_users_per_store === undefined) {
      newErrors.max_users_per_store = t('Maximum users per store is required');
    } else if (isNaN(Number(formData.max_users_per_store)) || Number(formData.max_users_per_store) < 0 || !Number.isInteger(Number(formData.max_users_per_store))) {
      newErrors.max_users_per_store = t('Maximum users per store must be a non-negative whole number');
    }

    // Maximum Products per Store
    if (formData.max_products_per_store === '' || formData.max_products_per_store === null || formData.max_products_per_store === undefined) {
      newErrors.max_products_per_store = t('Maximum products per store is required');
    } else if (isNaN(Number(formData.max_products_per_store)) || Number(formData.max_products_per_store) < 0 || !Number.isInteger(Number(formData.max_products_per_store))) {
      newErrors.max_products_per_store = t('Maximum products per store must be a non-negative whole number');
    }

    // Storage Limit
    if (formData.storage_limit === '' || formData.storage_limit === null || formData.storage_limit === undefined) {
      newErrors.storage_limit = t('Storage limit is required');
    } else if (isNaN(Number(formData.storage_limit)) || Number(formData.storage_limit) < 0) {
      newErrors.storage_limit = t('Storage limit must be a valid number (0 or greater)');
    }

    // Trial Days (when is_trial === 'on')
    if (formData.is_trial === 'on') {
      if (formData.trial_day === '' || formData.trial_day === null || formData.trial_day === undefined) {
        newErrors.trial_day = t('Trial days is required when trial is enabled');
      } else if (isNaN(Number(formData.trial_day)) || Number(formData.trial_day) <= 0 || !Number.isInteger(Number(formData.trial_day))) {
        newErrors.trial_day = t('Trial days must be at least 1 day');
      }
    }

    setClientErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      const firstField = Object.keys(newErrors)[0];
      const firstMessage = newErrors[firstField];
      toast.error(firstMessage);

      const element = document.getElementById(firstField);
      if (element) {
        element.focus();
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return false;
    }

    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setProcessing(true);
    toast.loading(t(isEdit ? 'Updating plan...' : 'Creating plan...'));

    const submitData = {
      ...formData,
      name: formData.name.trim(),
      price: Number(formData.price),
      yearly_price: formData.yearly_price !== '' && formData.yearly_price !== null && formData.yearly_price !== undefined
        ? Number(formData.yearly_price)
        : null,
      max_stores: Number(formData.max_stores),
      max_users_per_store: Number(formData.max_users_per_store),
      max_products_per_store: Number(formData.max_products_per_store),
      storage_limit: Number(formData.storage_limit),
      trial_day: formData.is_trial === 'on' && formData.trial_day !== '' ? Number(formData.trial_day) : 0,
    };

    if (isEdit) {
      router.put(route('plans.update', plan.id), submitData, {
        onSuccess: () => {
          toast.dismiss();
        },
        onError: (errs) => {
          toast.dismiss();
          setProcessing(false);
          if (typeof errs === 'string') {
            toast.error(t(errs));
          } else if (errs && typeof errs === 'object') {
            const firstErr = Object.values(errs)[0];
            toast.error(typeof firstErr === 'string' ? t(firstErr) : t('Failed to update plan. Please review errors.'));
          } else {
            toast.error(t('Failed to update plan. Please try again.'));
          }
        },
        onFinish: () => setProcessing(false),
      });
    } else {
      router.post(route('plans.store'), submitData, {
        onSuccess: () => {
          toast.dismiss();
        },
        onError: (errs) => {
          toast.dismiss();
          setProcessing(false);
          if (typeof errs === 'string') {
            toast.error(t(errs));
          } else if (errs && typeof errs === 'object') {
            const firstErr = Object.values(errs)[0];
            toast.error(typeof firstErr === 'string' ? t(firstErr) : t('Failed to create plan. Please review errors.'));
          } else {
            toast.error(t('Failed to create plan. Please try again.'));
          }
        },
        onFinish: () => setProcessing(false),
      });
    }
  };

  const featureCards = [
    {
      id: 'enable_custdomain',
      title: t('Custom Domain'),
      description: t('Allow store merchants to connect their own unique branded domain name'),
      icon: Globe,
      color: 'text-blue-500 bg-blue-500/10 dark:bg-blue-500/20',
    },
    {
      id: 'enable_custsubdomain',
      title: t('Custom Subdomain'),
      description: t('Provide personalized store subdomains on your platform root domain'),
      icon: Link2,
      color: 'text-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/20',
    },
    {
      id: 'pwa_business',
      title: t('Progressive Web App (PWA)'),
      description: t('Allow shoppers to install the store as a mobile application on Android and iOS'),
      icon: Smartphone,
      color: 'text-violet-500 bg-violet-500/10 dark:bg-violet-500/20',
    },
    {
      id: 'enable_chatgpt',
      title: t('AI Integration'),
      description: t('Unlock AI tools for automatic product descriptions, copywriting, and titles'),
      icon: Sparkles,
      color: 'text-amber-500 bg-amber-500/10 dark:bg-amber-500/20',
    },
    {
      id: 'enable_custom_pages',
      title: t('Custom Pages'),
      description: t('Create unlimited content pages like About Us, FAQ, Privacy, and Policies'),
      icon: FileText,
      color: 'text-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20',
    },
    {
      id: 'enable_blog',
      title: t('Blog Module'),
      description: t('Publish articles and store updates to enhance SEO and customer engagement'),
      icon: BookOpen,
      color: 'text-rose-500 bg-rose-500/10 dark:bg-rose-500/20',
    },
    {
      id: 'enable_shipping_method',
      title: t('Shipping Methods'),
      description: t('Configure custom delivery options, flat rates, and specialized shipping rules'),
      icon: Truck,
      color: 'text-cyan-500 bg-cyan-500/10 dark:bg-cyan-500/20',
    },
    {
      id: 'is_trial',
      title: t('Free Trial Access'),
      description: t('Offer a risk-free trial period before subscription charges begin'),
      icon: Clock,
      color: 'text-orange-500 bg-orange-500/10 dark:bg-orange-500/20',
    },
  ];

  return (
    <PageTemplate
      title={t(isEdit ? "Edit Plan" : "Create Plan")}
      description={t(isEdit ? "Update and configure subscription tier details, pricing, and limits" : "Define a new subscription tier with custom pricing, resource limits, and store features")}
      url={isEdit ? route('plans.update', plan.id) : "/plans/create"}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Plans'), href: route('plans.index') },
        { title: t(isEdit ? 'Edit Plan' : 'Create Plan') }
      ]}
      backUrl={isEdit ? route('plans.index') : undefined}
    >
      <form onSubmit={handleSubmit} className="space-y-6 pb-2" noValidate>
        {/* Top Summary Card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border bg-card text-card-foreground shadow-xs">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold leading-tight">
                {formData.name.trim() || t('Untitled Subscription Plan')}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {monthlyNum > 0 ? (
                  <>
                    <span className="font-medium text-foreground">{formatSuperadminCurrency(monthlyNum)}</span> / {t('month')}
                    {yearlyNum !== null ? (
                      <span className="ml-2 text-muted-foreground">
                        • {formatSuperadminCurrency(yearlyNum)} / {t('year')} ({actualDiscountPercent}% {t('off')})
                      </span>
                    ) : (
                      <span className="ml-2 text-muted-foreground">• {t('20% discount on yearly billing')}</span>
                    )}
                  </>
                ) : (
                  <span>{t('Free / Complimentary Tier')}</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Badge
              variant={formData.is_plan_enable === 'on' ? 'success' : 'secondary'}
              className="text-xs px-2.5 py-1"
            >
              {formData.is_plan_enable === 'on' ? t('Active') : t('Inactive')}
            </Badge>
            {formData.is_default && (
              <Badge variant="outline" className="text-xs px-2.5 py-1 border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300">
                {t('Default Plan')}
              </Badge>
            )}
            {formData.is_trial === 'on' && (
              <Badge variant="outline" className="text-xs px-2.5 py-1 border-orange-300 text-orange-700 bg-orange-50 dark:bg-orange-950/40 dark:text-orange-300">
                {formData.trial_day || 14} {t('Days Trial')}
              </Badge>
            )}
          </div>
        </div>

        {/* Section 1: Basic Information & Pricing */}
        <Card className="shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg font-semibold">{t("Basic Information & Pricing")}</CardTitle>
            </div>
            <CardDescription>
              {t("Configure the plan identity, monthly and yearly rates, and overview description.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Plan Name */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="name" required>{t("Plan Name")}</Label>
                  <span className="text-xs text-muted-foreground">
                    {formData.name.length}/100
                  </span>
                </div>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t('e.g. Starter, Professional, Enterprise')}
                  aria-invalid={!!formErrors.name}
                  maxLength={100}
                />
                <InputError message={formErrors.name} />
              </div>

              {/* Monthly Price */}
              <div className="space-y-2">
                <Label htmlFor="price" required>{t("Monthly Price")}</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground select-none">
                    {currencySymbol}
                  </span>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder={t('e.g. 29.00')}
                    className="pl-8"
                    aria-invalid={!!formErrors.price}
                  />
                </div>
                <InputError message={formErrors.price} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Yearly Price */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="yearly_price">
                    {t("Yearly Price")} <span className="text-xs font-normal text-muted-foreground">({t("Optional")})</span>
                  </Label>
                  {monthlyNum > 0 && yearlyNum === null && (
                    <button
                      type="button"
                      onClick={handleApplyRecommendedYearly}
                      className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
                    >
                      <Percent className="h-3 w-3" />
                      {t("Apply 20% Off ({{amount}})", { amount: formatSuperadminCurrency(recommendedYearly || 0) })}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground select-none">
                    {currencySymbol}
                  </span>
                  <Input
                    id="yearly_price"
                    name="yearly_price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.yearly_price}
                    onChange={handleChange}
                    placeholder={recommendedYearly ? t('e.g. {{amount}} (Leave blank for 20% discount)', { amount: recommendedYearly }) : t('Leave empty for 20% discount')}
                    className="pl-8"
                    aria-invalid={!!formErrors.yearly_price}
                  />
                </div>
                <InputError message={formErrors.yearly_price} />
                <div className="text-xs text-muted-foreground flex items-start gap-1.5 pt-0.5">
                  <span className="font-semibold text-primary">💡</span>
                  <span>
                    {yearlyNum !== null && fullYearlyCost > 0 ? (
                      t("Subscribers save {{percent}}% compared to paying monthly ({{effectiveMonthly}}/month)", {
                        percent: actualDiscountPercent,
                        effectiveMonthly: formatSuperadminCurrency(yearlyNum / 12)
                      })
                    ) : (
                      t("If left empty, yearly price will automatically be calculated as 80% of monthly price × 12 ({{calc}})", {
                        calc: formatSuperadminCurrency(monthlyNum * 12 * 0.8)
                      })
                    )}
                  </span>
                </div>
              </div>

              {/* Plan Description */}
              <div className="space-y-2">
                <Label htmlFor="description">{t("Description")} <span className="text-xs font-normal text-muted-foreground">({t("Optional")})</span></Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder={t('Enter a brief overview of who this tier is designed for and key advantages...')}
                  aria-invalid={!!formErrors.description}
                />
                <InputError message={formErrors.description} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2: Resource & Usage Limits */}
        <Card className="shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg font-semibold">{t("Resource & Usage Limits")}</CardTitle>
            </div>
            <CardDescription>
              {t("Define capacity quotas and restrictions for merchants on this plan. Use 0 for strict zero, or enter the maximum allowed quota.")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Max Stores */}
              <div className="p-4 rounded-xl border bg-card hover:border-primary/40 transition-colors space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Store className="h-4 w-4" />
                  </div>
                  <div>
                    <Label htmlFor="max_stores" required className="font-medium text-xs uppercase tracking-wider text-muted-foreground block">
                      {t("Max Stores")}
                    </Label>
                    <span className="text-sm font-semibold">{t("Store Limit")}</span>
                  </div>
                </div>
                <Input
                  id="max_stores"
                  name="max_stores"
                  type="number"
                  min="0"
                  step="1"
                  value={formData.max_stores}
                  onChange={handleChange}
                  placeholder={t('e.g. 3')}
                  aria-invalid={!!formErrors.max_stores}
                />
                <InputError message={formErrors.max_stores} />
                <p className="text-xs text-muted-foreground">
                  {t("Total online stores allowed under one account.")}
                </p>
              </div>

              {/* Max Users per Store */}
              <div className="p-4 rounded-xl border bg-card hover:border-primary/40 transition-colors space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <Label htmlFor="max_users_per_store" required className="font-medium text-xs uppercase tracking-wider text-muted-foreground block">
                      {t("Users / Store")}
                    </Label>
                    <span className="text-sm font-semibold">{t("Team Members")}</span>
                  </div>
                </div>
                <Input
                  id="max_users_per_store"
                  name="max_users_per_store"
                  type="number"
                  min="0"
                  step="1"
                  value={formData.max_users_per_store}
                  onChange={handleChange}
                  placeholder={t('e.g. 5')}
                  aria-invalid={!!formErrors.max_users_per_store}
                />
                <InputError message={formErrors.max_users_per_store} />
                <p className="text-xs text-muted-foreground">
                  {t("Staff and collaborators allowed per store.")}
                </p>
              </div>

              {/* Max Products per Store */}
              <div className="p-4 rounded-xl border bg-card hover:border-primary/40 transition-colors space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Package className="h-4 w-4" />
                  </div>
                  <div>
                    <Label htmlFor="max_products_per_store" required className="font-medium text-xs uppercase tracking-wider text-muted-foreground block">
                      {t("Products / Store")}
                    </Label>
                    <span className="text-sm font-semibold">{t("Catalog Items")}</span>
                  </div>
                </div>
                <Input
                  id="max_products_per_store"
                  name="max_products_per_store"
                  type="number"
                  min="0"
                  step="1"
                  value={formData.max_products_per_store}
                  onChange={handleChange}
                  placeholder={t('e.g. 150')}
                  aria-invalid={!!formErrors.max_products_per_store}
                />
                <InputError message={formErrors.max_products_per_store} />
                <p className="text-xs text-muted-foreground">
                  {t("Maximum active product catalog size.")}
                </p>
              </div>

              {/* Storage Limit */}
              <div className="p-4 rounded-xl border bg-card hover:border-primary/40 transition-colors space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <HardDrive className="h-4 w-4" />
                  </div>
                  <div>
                    <Label htmlFor="storage_limit" required className="font-medium text-xs uppercase tracking-wider text-muted-foreground block">
                      {t("Storage (GB)")}
                    </Label>
                    <span className="text-sm font-semibold">{t("Disk Space")}</span>
                  </div>
                </div>
                <Input
                  id="storage_limit"
                  name="storage_limit"
                  type="number"
                  min="0"
                  step="0.1"
                  value={formData.storage_limit}
                  onChange={handleChange}
                  placeholder={t('e.g. 10')}
                  aria-invalid={!!formErrors.storage_limit}
                />
                <InputError message={formErrors.storage_limit} />
                <p className="text-xs text-muted-foreground">
                  {t("Cloud storage quota for media and assets in GB.")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 3: Feature Capabilities */}
        <Card className="shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg font-semibold">{t("Plan Features & Add-ons")}</CardTitle>
                </div>
                <CardDescription className="mt-1">
                  {t("Enable or restrict high-level store capabilities and growth tools for this subscription tier.")}
                </CardDescription>
              </div>
              <Badge variant="outline" className="hidden sm:inline-flex text-xs px-2.5 py-1">
                {Object.entries(formData).filter(([k, v]) => featureCards.some(f => f.id === k) && v === 'on').length} / {featureCards.length} {t('Enabled')}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featureCards.map((feat) => {
                const isChecked = (formData as any)[feat.id] === 'on';
                const IconComponent = feat.icon;
                return (
                  <div
                    key={feat.id}
                    onClick={() => handleSwitchChange(feat.id, !isChecked)}
                    className={cn(
                      "p-4 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col justify-between select-none",
                      isChecked
                        ? "border-primary/50 bg-primary/[0.03] shadow-xs"
                        : "border-border bg-card hover:border-zinc-300 dark:hover:border-zinc-700"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className={cn("h-9 w-9 rounded-lg flex items-center justify-center shrink-0 transition-colors", feat.color)}>
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <div className="space-y-0.5">
                          <Label
                            htmlFor={feat.id}
                            className="font-medium text-sm cursor-pointer block"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {feat.title}
                          </Label>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {feat.description}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 pt-0.5" onClick={(e) => e.stopPropagation()}>
                        <Switch
                          id={feat.id}
                          checked={isChecked}
                          onCheckedChange={(checked) => handleSwitchChange(feat.id, checked)}
                        />
                      </div>
                    </div>

                    {/* Interactive Trial Days inline config */}
                    {feat.id === 'is_trial' && isChecked && (
                      <div
                        className="mt-3.5 pt-3 border-t border-dashed border-border/80 space-y-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-between">
                          <Label htmlFor="trial_day" required className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                            {t("Trial Duration (Days)")}
                          </Label>
                          <div className="flex items-center gap-1.5">
                            {[7, 14, 30].map(days => (
                              <button
                                key={days}
                                type="button"
                                onClick={() => {
                                  setFormData(prev => ({ ...prev, trial_day: days }));
                                  if (clientErrors.trial_day) {
                                    setClientErrors(prev => {
                                      const next = { ...prev };
                                      delete next.trial_day;
                                      return next;
                                    });
                                  }
                                }}
                                className={cn(
                                  "text-xs px-2 py-0.5 rounded-md border transition-colors",
                                  Number(formData.trial_day) === days
                                    ? "bg-primary text-primary-foreground border-primary font-medium"
                                    : "bg-background text-muted-foreground border-border hover:bg-muted"
                                )}
                              >
                                {days} {t('Days')}
                              </button>
                            ))}
                          </div>
                        </div>

                        <Input
                          id="trial_day"
                          name="trial_day"
                          type="number"
                          min="1"
                          step="1"
                          value={formData.trial_day}
                          onChange={handleChange}
                          placeholder={t('e.g. 14')}
                          className="h-8 text-sm"
                          aria-invalid={!!formErrors.trial_day}
                        />
                        <InputError message={formErrors.trial_day} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Section 4: Store Themes Availability */}
        <Card className="shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Palette className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg font-semibold">{t("Available Store Themes")}</CardTitle>
                </div>
                <CardDescription className="mt-1">
                  {t("Control which storefront design themes merchants on this plan can preview and activate.")}
                </CardDescription>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSelectAllThemes}
                  disabled={isAllThemesSelected}
                  className="h-8 text-xs gap-1"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  {t("Select All")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClearAllThemes}
                  disabled={isNoThemesSelected}
                  className="h-8 text-xs gap-1"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t("Reset (Enable All)")}
                </Button>
              </div>
            </div>

            <div className="pt-2">
              <Badge
                variant="outline"
                className={cn(
                  "text-xs px-2.5 py-1",
                  isNoThemesSelected
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/50"
                    : "bg-primary/10 text-primary border-primary/20"
                )}
              >
                {isNoThemesSelected
                  ? t("All 10 Themes Enabled by Default")
                  : t("{{count}} of {{total}} Themes Selected", { count: selectedThemes.length, total: allThemes.length })}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
              {allThemes.map((theme) => {
                const isSelected = selectedThemes.includes(theme.id);
                return (
                  <div
                    key={theme.id}
                    onClick={() => handleToggleTheme(theme.id)}
                    className={cn(
                      "group cursor-pointer rounded-xl border-2 p-1.5 transition-all duration-200 bg-card select-none flex flex-col justify-between",
                      isSelected
                        ? "border-primary shadow-xs ring-1 ring-primary/20"
                        : "border-border hover:border-primary/40 hover:shadow-xs"
                    )}
                  >
                    <div>
                      {/* Thumbnail with hover scroll preview */}
                      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted theme-preview-container">
                        <img
                          src={theme.thumbnail}
                          alt={theme.name}
                          className="h-full w-full object-cover theme-preview-image transition-transform duration-700"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://placehold.co/300x180?text=${encodeURIComponent(theme.name)}`;
                          }}
                        />

                        {isSelected && (
                          <div className="absolute top-2 right-2 rounded-full bg-primary p-1 shadow-md text-primary-foreground">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </div>
                        )}
                      </div>

                      <div className="p-2 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-semibold text-xs text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                            {theme.name}
                          </h4>
                        </div>
                        <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                          {theme.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-2 pb-1.5 pt-1">
                      <div className={cn(
                        "w-full text-center py-1 rounded text-[11px] font-medium transition-colors",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                      )}>
                        {isSelected ? t("Selected") : t("Click to Enable")}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-3 rounded-lg bg-muted/40 text-xs text-muted-foreground border flex items-center gap-2">
              <span className="font-semibold text-primary">ℹ️</span>
              <span>
                {t("If no specific themes are selected, stores subscribed to this plan will automatically enjoy access to all storefront themes.")}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Section 5: Plan Visibility & Settings */}
        <Card className="shadow-xs">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg font-semibold">{t("Visibility & Platform Settings")}</CardTitle>
            </div>
            <CardDescription>
              {t("Control whether this tier is active for purchase and configure default assignment rules.")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Active Switch */}
              <div
                onClick={() => handleSwitchChange('is_plan_enable', formData.is_plan_enable !== 'on')}
                className={cn(
                  "p-4 rounded-xl border transition-all duration-200 cursor-pointer flex items-start justify-between gap-3",
                  formData.is_plan_enable === 'on'
                    ? "border-emerald-300/80 bg-emerald-500/[0.03] dark:border-emerald-800/80"
                    : "border-border bg-card"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div className="space-y-0.5">
                    <Label htmlFor="is_plan_enable" className="font-medium text-sm cursor-pointer block" onClick={(e) => e.stopPropagation()}>
                      {t("Plan Active Status")}
                    </Label>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {formData.is_plan_enable === 'on'
                        ? t("Visible on pricing pages and open for subscriptions.")
                        : t("Hidden from store owners and unavailable for new purchases.")}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 pt-0.5" onClick={(e) => e.stopPropagation()}>
                  <Switch
                    id="is_plan_enable"
                    checked={formData.is_plan_enable === 'on'}
                    onCheckedChange={(checked) => handleSwitchChange('is_plan_enable', checked)}
                  />
                </div>
              </div>

              {/* Default Plan Switch */}
              <div
                onClick={() => handleDefaultChange(!formData.is_default)}
                className={cn(
                  "p-4 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3",
                  formData.is_default
                    ? "border-amber-300/80 bg-amber-500/[0.03] dark:border-amber-800/80"
                    : "border-border bg-card"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div className="space-y-0.5">
                      <Label htmlFor="is_default" className="font-medium text-sm cursor-pointer block" onClick={(e) => e.stopPropagation()}>
                        {t("Default Platform Plan")}
                      </Label>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {t("Automatically assign this plan to new signups when no specific plan is chosen.")}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 pt-0.5" onClick={(e) => e.stopPropagation()}>
                    <Switch
                      id="is_default"
                      checked={formData.is_default}
                      onCheckedChange={handleDefaultChange}
                    />
                  </div>
                </div>

                {(isEdit ? !plan?.is_default : hasDefaultPlan) && formData.is_default && (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2 dark:bg-amber-950/40 dark:border-amber-900/50 dark:text-amber-300 animate-in fade-in">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      {t("Setting this plan as default will automatically remove default status from the existing default plan.")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={processing}
          >
            {processing ? t(isEdit ? "Updating..." : "Creating...") : t(isEdit ? "Update Plan" : "Create Plan")}
          </Button>
        </div>
      </form>
    </PageTemplate>
  );
}