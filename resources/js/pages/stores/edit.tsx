import MediaPicker from '@/components/MediaPicker';
import BadgeUI from '@/components/badge-ui';
import { toast } from '@/components/custom-toast';
import InputError from '@/components/input-error';
import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { getStoreThemes } from '@/data/storeThemes';
import { router, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Check, Save } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface EditStoreProps {
    store: any;
    availableThemes: string[] | null;
    planPermissions: any;
    serverIp: string;
}

export default function EditStore({ store, availableThemes, planPermissions, serverIp }: EditStoreProps) {
    const page = usePage();
    const { errors } = page.props as any;
    const { t } = useTranslation();
    const [formData, setFormData] = useState({
        name: store?.name || '',
        slug: store?.slug || '',
        description: store?.description || '',
        email: store?.email || '',
        theme: store?.theme || 'home-accessories',
        enable_custom_domain: Boolean(store?.enable_custom_domain),
        enable_custom_subdomain: Boolean(store?.enable_custom_subdomain),
        custom_domain: store?.custom_domain || '',
        custom_subdomain: store?.custom_subdomain || '',
        // PWA fields
        enable_pwa: Boolean(store?.enable_pwa),
        pwa_name: store?.pwa_name || '',
        pwa_short_name: store?.pwa_short_name || '',
        pwa_description: store?.pwa_description || '',
        pwa_theme_color: store?.pwa_theme_color || '#3B82F6',
        pwa_background_color: store?.pwa_background_color || '#ffffff',
        pwa_icon: store?.pwa_icon || '',
        pwa_display: store?.pwa_display || 'standalone',
        pwa_orientation: store?.pwa_orientation || 'portrait',
    });

    const [currentStep, setCurrentStep] = useState(() => new URLSearchParams(page.url.split('?')[1] || '').get('section') === 'theme' ? 1 : 0);
    const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

    const combinedErrors = { ...errors, ...localErrors };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        setFormData((prev) => ({ ...prev, [id]: value }));
        if (localErrors[id]) {
            setLocalErrors((prev) => {
                const next = { ...prev };
                delete next[id];
                return next;
            });
        }
    };

    const handleSwitchChange = (field: string, checked: boolean) => {
        setFormData((prev) => ({
            ...prev,
            [field]: checked,
            ...(field === 'enable_custom_domain' && checked ? { enable_custom_subdomain: false } : {}),
            ...(field === 'enable_custom_subdomain' && checked ? { enable_custom_domain: false } : {}),
        }));
        setLocalErrors((prev) => {
            const next = { ...prev };
            if (field === 'enable_custom_domain' || field === 'enable_custom_subdomain') {
                delete next.custom_domain;
                delete next.custom_subdomain;
            }
            if (field === 'enable_pwa') {
                delete next.pwa_name;
                delete next.pwa_short_name;
            }
            return next;
        });
    };

    const validateStep = (s: number): boolean => {
        const e: Record<string, string> = {};
        if (s === 0) {
            if (!formData.name) e.name = t('Store name is required');
            if (!formData.slug) e.slug = t('Store slug is required');
            if (!formData.email) e.email = t('Store email is required');
            if (formData.enable_custom_domain && !formData.custom_domain) {
                e.custom_domain = t('Custom domain is required');
            }
            if (formData.enable_custom_subdomain && !formData.custom_subdomain) {
                e.custom_subdomain = t('Custom subdomain is required');
            }
        }
        if (s === 2 && planPermissions?.pwa_business && formData.enable_pwa) {
            if (!formData.pwa_name) e.pwa_name = t('App name is required');
            if (!formData.pwa_short_name) e.pwa_short_name = t('Short name is required');
        }
        setLocalErrors(e);
        return Object.keys(e).length === 0;
    };

    const STEP_FIELDS: Record<number, string[]> = {
        0: ['name', 'slug', 'email', 'custom_domain', 'custom_subdomain'],
        1: ['theme'],
        2: ['pwa_name', 'pwa_short_name'],
    };

    const stepHasError = (i: number) => {
        const fields = STEP_FIELDS[i] || [];
        return fields.some((f) => combinedErrors[f]);
    };

    const STEPS = [
        { key: 'info', label: t('Store Information') },
        { key: 'theme', label: t('Store Theme') },
        ...(planPermissions?.pwa_business ? [{ key: 'pwa', label: t('PWA Settings') }] : []),
    ];

    const handleSubmit = () => {
        if (!validateStep(currentStep)) return;
        toast.loading(t('Updating store...'));
        router.put(route('stores.update', store.id), formData, {
            onSuccess: (page: any) => {
                toast.dismiss();
                if (page.props.flash?.success) {
                    toast.success(t(page.props.flash.success));
                } else if (page.props.flash?.error) {
                    toast.error(t(page.props.flash.error));
                }
            },
            onError: () => {
                toast.dismiss();
                toast.error(t('Please correct the errors in the form'));
            },
        });
    };

    const pageActions = [
        {
            label: t('Back'),
            icon: <ArrowLeft className="mr-2 h-4 w-4 rtl:mr-0 rtl:ml-2" />,
            variant: 'outline' as const,
            onClick: () => router.get(route('stores.index')),
        },
    ];

    return (
        <PageTemplate
            title={t('Edit Store')}
            description={t('Update store information, domain settings, theme design, and store preferences.')}
            url={`/stores/${store.id}/edit`}
            actions={pageActions}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Store Management'), href: route('stores.index') },
                { title: t('Edit Store') },
            ]}
        >
            <div className="space-y-6">
                {/* Store Context Summary Banner */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">{store.name}</h2>
                            <BadgeUI
                                className={
                                    (store.config_status ?? store.is_active ?? true)
                                        ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35'
                                        : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/35'
                                }
                            >
                                {(store.config_status ?? store.is_active ?? true) ? t('Active') : t('Inactive')}
                            </BadgeUI>
                            {store.maintenance_mode && (
                                <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/35">
                                    {t('Maintenance Mode')}
                                </BadgeUI>
                            )}
                        </div>
                        <p className="text-muted-foreground text-xs">{t('Editing store details, theme branding, and platform configurations.')}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <BadgeUI className="bg-zinc-100 font-medium text-zinc-700 ring-zinc-300/50 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700">
                            {t('Step {{current}} of {{total}}', { current: currentStep + 1, total: STEPS.length })}
                        </BadgeUI>
                    </div>
                </div>

                {/* Step Indicator */}
                <div className="flex w-full items-center">
                    {STEPS.map((s, i) => {
                        const done = i < currentStep;
                        const active = i === currentStep;
                        const hasErr = stepHasError(i);
                        return (
                            <div key={s.key} className="flex flex-1 items-center last:flex-none">
                                <div className="flex shrink-0 items-center gap-2">
                                    <div
                                        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors ${
                                            hasErr
                                                ? 'border-red-500 bg-red-50 text-red-600'
                                                : done
                                                  ? 'bg-primary border-primary text-white'
                                                  : active
                                                    ? 'border-primary text-primary bg-white dark:bg-zinc-900'
                                                    : 'border-gray-300 bg-white text-gray-400 dark:border-zinc-700 dark:bg-zinc-900'
                                        }`}
                                    >
                                        {done && !hasErr ? <Check className="h-4 w-4" /> : i + 1}
                                    </div>
                                    <span
                                        className={`hidden text-sm font-medium sm:block ${
                                            hasErr
                                                ? 'text-red-600'
                                                : active
                                                  ? 'text-primary'
                                                  : done
                                                    ? 'text-gray-700 dark:text-gray-300'
                                                    : 'text-gray-400 dark:text-zinc-500'
                                        }`}
                                    >
                                        {s.label}
                                    </span>
                                </div>
                                {i < STEPS.length - 1 && (
                                    <div
                                        className={`mx-3 h-px flex-1 transition-colors ${done && !hasErr ? 'bg-primary' : 'bg-gray-200 dark:bg-zinc-800'}`}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>

                <form noValidate onSubmit={(e) => e.preventDefault()} className="space-y-6">
                    {/* Step 0: Store Information */}
                    {currentStep === 0 && (
                        <div className="space-y-4">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between pb-3">
                                    <CardTitle>{t('Store Information')}</CardTitle>
                                    <BadgeUI className="bg-primary/10 text-primary ring-primary/20">{t('General')}</BadgeUI>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="grid gap-1">
                                            <Label htmlFor="name" required>
                                                {t('Store Name')}
                                            </Label>
                                            <Input
                                                id="name"
                                                placeholder={t('Enter store name')}
                                                value={formData.name}
                                                onChange={handleChange}
                                                className={combinedErrors.name ? 'border-red-500' : ''}
                                                aria-invalid={!!combinedErrors.name}
                                            />
                                            <InputError message={combinedErrors.name} />
                                        </div>
                                        <div className="grid gap-1">
                                            <Label htmlFor="slug" required>
                                                {t('Store Slug')}
                                            </Label>
                                            <Input
                                                id="slug"
                                                placeholder={t('store-slug')}
                                                value={formData.slug}
                                                onChange={handleChange}
                                                className={combinedErrors.slug ? 'border-red-500' : ''}
                                                aria-invalid={!!combinedErrors.slug}
                                            />
                                            <InputError message={combinedErrors.slug} />
                                            <p className="text-muted-foreground mt-1 text-xs">{t('URL slug for your store.')}</p>
                                        </div>
                                    </div>

                                    <div className="grid gap-1">
                                        <Label htmlFor="email" required>
                                            {t('Store Email')}
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder={t('store@example.com')}
                                            value={formData.email}
                                            onChange={handleChange}
                                            className={combinedErrors.email ? 'border-red-500' : ''}
                                            aria-invalid={!!combinedErrors.email}
                                        />
                                        <InputError message={combinedErrors.email} />
                                    </div>

                                    <div className="grid gap-1">
                                        <Label htmlFor="description">{t('Description')}</Label>
                                        <Textarea
                                            id="description"
                                            placeholder={t('Store description')}
                                            value={formData.description}
                                            onChange={handleChange}
                                            rows={3}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Domain Configuration */}
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between pb-3">
                                    <CardTitle>{t('Domain Configuration')}</CardTitle>
                                    <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20">
                                        {formData.enable_custom_domain
                                            ? t('Custom Domain')
                                            : formData.enable_custom_subdomain
                                              ? t('Custom Subdomain')
                                              : t('Default Slug')}
                                    </BadgeUI>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Custom Domain */}
                                    {planPermissions?.enable_custdomain && (
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                    <Label htmlFor="enable_custom_domain">{t('Enable Custom Domain')}</Label>
                                                    <p className="text-muted-foreground text-sm">{t('Use your own domain (e.g., example.com)')}</p>
                                                </div>
                                                <Switch
                                                    id="enable_custom_domain"
                                                    checked={formData.enable_custom_domain}
                                                    onCheckedChange={(checked) => handleSwitchChange('enable_custom_domain', checked)}
                                                />
                                            </div>
                                            {formData.enable_custom_domain && (
                                                <div>
                                                    <Label htmlFor="custom_domain">{t('Custom Domain')}</Label>
                                                    <Input
                                                        id="custom_domain"
                                                        placeholder={t('example.com')}
                                                        value={formData.custom_domain}
                                                        onChange={handleChange}
                                                        className={combinedErrors.custom_domain ? 'border-red-500' : ''}
                                                        aria-invalid={!!combinedErrors.custom_domain}
                                                    />
                                                    <InputError message={combinedErrors.custom_domain} />
                                                    <div className="mt-2 rounded-md border border-blue-200 bg-blue-50 p-2.5 sm:p-3 dark:border-blue-900 dark:bg-blue-950/30">
                                                        <p className="text-sm text-blue-800 dark:text-blue-300">
                                                            <strong>
                                                                {t('Your Server IP Is:')} {serverIp}
                                                            </strong>
                                                        </p>
                                                        <p className="mt-1 text-xs text-blue-600 dark:text-blue-400">
                                                            {t('Point your domain A record to this IP address')}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Custom Subdomain */}
                                    {planPermissions?.enable_custsubdomain && (
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                    <Label htmlFor="enable_custom_subdomain">{t('Enable Custom Subdomain')}</Label>
                                                    <p className="text-muted-foreground text-sm">
                                                        {t('Use a subdomain (e.g., mystore.yourdomain.com)')}
                                                    </p>
                                                </div>
                                                <Switch
                                                    id="enable_custom_subdomain"
                                                    checked={formData.enable_custom_subdomain}
                                                    onCheckedChange={(checked) => handleSwitchChange('enable_custom_subdomain', checked)}
                                                />
                                            </div>
                                            {formData.enable_custom_subdomain && (
                                                <div>
                                                    <Label htmlFor="custom_subdomain">{t('Subdomain')}</Label>
                                                    <Input
                                                        id="custom_subdomain"
                                                        placeholder={t('mystore')}
                                                        value={formData.custom_subdomain}
                                                        onChange={handleChange}
                                                        className={combinedErrors.custom_subdomain ? 'border-red-500' : ''}
                                                        aria-invalid={!!combinedErrors.custom_subdomain}
                                                    />
                                                    <InputError message={combinedErrors.custom_subdomain} />
                                                    <div className="mt-2 rounded-md border border-green-200 bg-green-50 p-2.5 sm:p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
                                                        <p className="text-sm text-green-800 dark:text-emerald-300">
                                                            <strong>
                                                                {t('Your Sub Domain IP Is:')} {serverIp}
                                                            </strong>
                                                        </p>
                                                        <p className="mt-1 text-xs text-green-600 dark:text-emerald-400">
                                                            {t('Will create: {{subdomain}}.yourdomain.com', {
                                                                subdomain: formData.custom_subdomain || 'mystore',
                                                            })}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {!planPermissions?.enable_custdomain && !planPermissions?.enable_custsubdomain && (
                                        <div className="py-6 text-center">
                                            <p className="text-muted-foreground text-sm">
                                                {t(
                                                    'Domain features are not available in your current plan. Your store will be accessible via slug-based URL.',
                                                )}
                                            </p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Step 1: Store Theme */}
                    {currentStep === 1 && (
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <CardTitle>{t('Store Theme')}</CardTitle>
                                <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-500/10 dark:text-purple-400 dark:ring-purple-500/20">
                                    {t('Current: {{theme}}', {
                                        theme: (formData.theme || 'home-accessories')
                                            .split('-')
                                            .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
                                            .join(' '),
                                    })}
                                </BadgeUI>
                            </CardHeader>
                            <CardContent>
                                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="text-muted-foreground text-sm">{t('Select a theme below, then apply it to your store. Your products and categories stay in place.')}</p>
                                    <Button type="button" onClick={handleSubmit} className="shrink-0"><Check className="mr-2 h-4 w-4" />{t('Apply selected theme')}</Button>
                                </div>

                                {availableThemes !== null && (
                                    <div className="mb-4 flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950/30">
                                        <p className="text-sm text-blue-800 dark:text-blue-300">
                                            <strong>{t('Plan Limitation')}:</strong>{' '}
                                            {t('Your current plan allows access to {{count}} theme(s).', { count: availableThemes.length })}
                                        </p>
                                        <BadgeUI className="bg-blue-100 text-blue-800 ring-blue-500/20 dark:bg-blue-900/50 dark:text-blue-300">
                                            {t('{{count}} Themes', { count: availableThemes.length })}
                                        </BadgeUI>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                    {getStoreThemes()
                                        .filter((theme) => availableThemes === null || availableThemes.includes(theme.id))
                                        .map((theme) => (
                                            <div
                                                key={theme.id}
                                                className={`cursor-pointer rounded-xl border-2 p-1 transition-all duration-200 ${
                                                    formData.theme === theme.id
                                                        ? 'border-primary shadow-sm'
                                                        : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700'
                                                }`}
                                                onClick={() => setFormData((prev) => ({ ...prev, theme: theme.id }))}
                                            >
                                                <div className="theme-preview-container relative aspect-video overflow-hidden rounded-lg">
                                                    <img
                                                        src={theme.thumbnail}
                                                        alt={theme.name}
                                                        className="theme-preview-image h-full w-full object-cover"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src =
                                                                `https://placehold.co/300x180?text=${encodeURIComponent(theme.name)}`;
                                                        }}
                                                    />
                                                    {formData.theme === theme.id && (
                                                        <div className="bg-primary/20 absolute inset-0 flex items-center justify-center">
                                                            <div className="bg-primary rounded-full p-1">
                                                                <Check className="h-4 w-4 text-white" />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="p-2">
                                                    <div className="flex items-center justify-between gap-1">
                                                        <h3 className="truncate text-sm font-medium text-zinc-900 dark:text-white">{theme.name}</h3>
                                                        {formData.theme === theme.id && (
                                                            <BadgeUI className="bg-primary/10 text-primary ring-primary/20 shrink-0 px-1.5 py-0.5 text-[10px]">
                                                                {t('Active')}
                                                            </BadgeUI>
                                                        )}
                                                    </div>
                                                    <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">{theme.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Step 2: PWA Settings */}
                    {currentStep === 2 && planPermissions?.pwa_business && (
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between pb-3">
                                <CardTitle>{t('PWA Settings')}</CardTitle>
                                <BadgeUI
                                    className={
                                        formData.enable_pwa
                                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-400'
                                            : 'bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400'
                                    }
                                >
                                    {formData.enable_pwa ? t('Enabled') : t('Disabled')}
                                </BadgeUI>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <Label htmlFor="enable_pwa">{t('Enable PWA')}</Label>
                                        <p className="text-muted-foreground text-sm">{t('Make your store installable as a mobile app')}</p>
                                    </div>
                                    <Switch
                                        id="enable_pwa"
                                        checked={formData.enable_pwa}
                                        onCheckedChange={(checked) => handleSwitchChange('enable_pwa', checked)}
                                    />
                                </div>

                                {formData.enable_pwa && (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <Label htmlFor="pwa_name" required>
                                                    {t('App Name')}
                                                </Label>
                                                <Input
                                                    id="pwa_name"
                                                    placeholder={t('My Store App')}
                                                    value={formData.pwa_name}
                                                    onChange={handleChange}
                                                    className={combinedErrors.pwa_name ? 'border-red-500' : ''}
                                                    aria-invalid={!!combinedErrors.pwa_name}
                                                />
                                                <InputError message={combinedErrors.pwa_name} />
                                            </div>
                                            <div>
                                                <Label htmlFor="pwa_short_name" required>
                                                    {t('Short Name')}
                                                </Label>
                                                <Input
                                                    id="pwa_short_name"
                                                    placeholder={t('MyStore')}
                                                    maxLength={12}
                                                    value={formData.pwa_short_name}
                                                    onChange={handleChange}
                                                    className={combinedErrors.pwa_short_name ? 'border-red-500' : ''}
                                                    aria-invalid={!!combinedErrors.pwa_short_name}
                                                />
                                                <InputError message={combinedErrors.pwa_short_name} />
                                            </div>
                                        </div>

                                        <div>
                                            <Label htmlFor="pwa_description">{t('App Description')}</Label>
                                            <Textarea
                                                id="pwa_description"
                                                placeholder={t('Description for your mobile app')}
                                                value={formData.pwa_description}
                                                onChange={handleChange}
                                            />
                                        </div>

                                        <div>
                                            <MediaPicker
                                                label={t('PWA Icon')}
                                                value={formData.pwa_icon}
                                                onChange={(value) => setFormData((prev) => ({ ...prev, pwa_icon: value }))}
                                                placeholder={t('Select PWA icon (512x512 recommended)...')}
                                                showPreview={true}
                                            />
                                            <p className="text-muted-foreground mt-1 text-xs">
                                                {t('Recommended: 512x512px PNG with transparent background')}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <Label htmlFor="pwa_theme_color">{t('Theme Color')}</Label>
                                                <Input
                                                    id="pwa_theme_color"
                                                    type="color"
                                                    value={formData.pwa_theme_color}
                                                    onChange={handleChange}
                                                    className="h-10 p-1"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="pwa_background_color">{t('Background Color')}</Label>
                                                <Input
                                                    id="pwa_background_color"
                                                    type="color"
                                                    value={formData.pwa_background_color}
                                                    onChange={handleChange}
                                                    className="h-10 p-1"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <Label htmlFor="pwa_display">{t('Display Mode')}</Label>
                                                <select
                                                    id="pwa_display"
                                                    value={formData.pwa_display}
                                                    onChange={handleChange}
                                                    className="w-full rounded-md border p-2 dark:border-zinc-800 dark:bg-zinc-900"
                                                >
                                                    <option value="standalone">{t('Standalone')}</option>
                                                    <option value="fullscreen">{t('Fullscreen')}</option>
                                                    <option value="minimal-ui">{t('Minimal UI')}</option>
                                                    <option value="browser">{t('Browser')}</option>
                                                </select>
                                            </div>
                                            <div>
                                                <Label htmlFor="pwa_orientation">{t('Orientation')}</Label>
                                                <select
                                                    id="pwa_orientation"
                                                    value={formData.pwa_orientation}
                                                    onChange={handleChange}
                                                    className="w-full rounded-md border p-2 dark:border-zinc-800 dark:bg-zinc-900"
                                                >
                                                    <option value="portrait">{t('Portrait')}</option>
                                                    <option value="landscape">{t('Landscape')}</option>
                                                    <option value="any">{t('Any')}</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex items-center justify-between pt-4">
                        {currentStep !== 0 ? (
                            <Button type="button" variant="outline" onClick={() => setCurrentStep((s) => s - 1)}>
                                <ArrowLeft className="mr-2 h-4 w-4 rtl:mr-0 rtl:ml-2" />
                                {t('Back')}
                            </Button>
                        ) : (
                            <div />
                        )}
                        {currentStep < STEPS.length - 1 ? (
                            <Button
                                type="button"
                                onClick={() => {
                                    if (validateStep(currentStep)) setCurrentStep((s) => s + 1);
                                }}
                            >
                                {t('Next')}
                                <ArrowRight className="ml-2 h-4 w-4 rtl:mr-2 rtl:ml-0" />
                            </Button>
                        ) : (
                            <Button type="button" onClick={handleSubmit}>
                                <Save className="mr-2 h-4 w-4 rtl:mr-0 rtl:ml-2" />
                                {t('Update Store')}
                            </Button>
                        )}
                    </div>
                </form>
            </div>
        </PageTemplate>
    );
}
