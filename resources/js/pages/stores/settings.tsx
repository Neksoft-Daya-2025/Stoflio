import React, { useState } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
    ArrowLeft,
    Save,
    Globe,
    Image as ImageIcon,
    MessageSquare,
    Code,
    Palette,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    Info,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from 'react-i18next';
import { Link, router, usePage } from '@inertiajs/react';
import MediaPicker from '@/components/MediaPicker';
import { toast } from '@/components/custom-toast';
import BadgeUI from '@/components/badge-ui';
import { cn } from '@/lib/utils';

interface Props {
    store: any;
    settings: any;
}

export default function StoreSettings({ store, settings }: Props) {
    const { t } = useTranslation();
    const [formData, setFormData] = useState(settings || {});
    const [activeTab, setActiveTab] = useState('general');

    const handleSave = () => {
        toast.loading(t('Saving settings...'));
        router.put(
            route('stores.settings.update', store.id),
            {
                settings: formData,
            },
            {
                onSuccess: (page: any) => {
                    toast.dismiss();
                    if (page.props.flash?.success) {
                        toast.success(t(page.props.flash.success));
                    } else if (page.props.flash?.error) {
                        toast.error(t(page.props.flash.error));
                    }
                },
                onError: (errors: any) => {
                    toast.dismiss();
                    if (typeof errors === 'string') {
                        toast.error(t(errors));
                    } else if (typeof errors === 'object' && errors !== null) {
                        toast.error(Object.values(errors).join(', '));
                    } else {
                        toast.error(t('Failed to save settings'));
                    }
                },
            },
        );
    };

    const updateSetting = (key: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [key]: value }));
    };

    const pageActions = [
        {
            label: t('Save Settings'),
            icon: <Save className="h-4 w-4 mr-2 rtl:ml-2 rtl:mr-0" />,
            variant: 'default' as const,
            onClick: handleSave,
        },
    ];

    const isStoreActive = formData.store_status === true || formData.store_status === 'true';
    const isMaintenanceActive = formData.maintenance_mode === true || formData.maintenance_mode === 'true';

    const navItems = [
        {
            id: 'general',
            label: t('Status & Mode'),
            icon: <Globe className="h-4 w-4" />,
            description: t('Configure online visibility'),
        },
        {
            id: 'branding',
            label: t('Branding & Identity'),
            icon: <ImageIcon className="h-4 w-4" />,
            description: t('Manage store logo & favicon'),
        },
        {
            id: 'whatsapp',
            label: t('WhatsApp Support'),
            icon: <MessageSquare className="h-4 w-4" />,
            description: t('Floating WhatsApp widget'),
        },
        {
            id: 'custom_code',
            label: t('Custom Styles'),
            icon: <Code className="h-4 w-4" />,
            description: t('Inject custom CSS & JS code'),
        },
    ];

    return (
        <PageTemplate
            title={t('Store Settings')}
            description={t('Configure general store preferences, branding, domains, and custom scripts.')}
            url="/stores/settings"
            actions={pageActions}
            backUrl={route('stores.index')}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Store Management'), href: route('stores.index') },
                { title: t('Store Settings') },
            ]}
        >
            <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-8">
                {/* Left Sidebar Navigation Card */}
                <div className="w-full lg:w-72 shrink-0 lg:sticky lg:top-6 self-start">
                    <Card className="border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm rounded-2xl bg-white dark:bg-zinc-950 p-2.5 sm:p-3">
                        <div className="flex lg:flex-col gap-1 sm:gap-1.5 overflow-x-auto lg:overflow-x-visible pb-2.5 lg:pb-0 scrollbar-none scroll-smooth">
                            {navItems.map((item) => {
                                const isActive = activeTab === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setActiveTab(item.id)}
                                        className={cn(
                                            'flex items-center gap-2.5 sm:gap-3 px-3 py-2 sm:px-4 sm:py-3 rounded-xl transition-all duration-200 whitespace-nowrap text-left rtl:text-right w-full border border-transparent',
                                            isActive
                                                ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary font-semibold shadow-sm shadow-primary/5'
                                                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900/40 dark:hover:text-zinc-100',
                                        )}
                                    >
                                        <div
                                            className={cn(
                                                'p-1.5 rounded-lg transition-colors shrink-0',
                                                isActive
                                                    ? 'bg-primary/20 text-primary dark:bg-primary/30 dark:text-primary'
                                                    : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400',
                                            )}
                                        >
                                            {item.icon}
                                        </div>
                                        <div className="flex flex-col items-start leading-tight">
                                            <span className="text-sm font-semibold">{item.label}</span>
                                            <span
                                                className={cn(
                                                    'text-[10px] font-normal hidden lg:block mt-0.5',
                                                    isActive ? 'text-primary/70 dark:text-primary/85' : 'text-zinc-400 dark:text-zinc-500',
                                                )}
                                            >
                                                {item.description}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </Card>
                </div>

                {/* Right Tab Content Container */}
                <div className="flex-1 min-w-0 space-y-4 sm:space-y-6">
                    {/* Active Section Banner */}
                    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-3.5 sm:p-4 dark:border-zinc-800/50 dark:bg-zinc-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                            <div className="p-2 rounded-xl bg-zinc-200/50 dark:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300 shrink-0 mt-0.5 sm:mt-0">
                                {navItems.find((n) => n.id === activeTab)?.icon}
                            </div>
                            <div className="min-w-0">
                                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                                    {navItems.find((n) => n.id === activeTab)?.label}
                                </h3>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed break-words">
                                    {t('Updating configurations for store:')}{' '}
                                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{store.name}</span>
                                </p>
                            </div>
                        </div>

                        {/* Status Badges */}
                        <div className="flex shrink-0 items-center gap-2">
                            <BadgeUI
                                className={cn(
                                    isStoreActive
                                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20'
                                        : 'bg-rose-50 text-rose-700 ring-rose-600/10 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20',
                                )}
                            >
                                {isStoreActive ? t('Active') : t('Inactive')}
                            </BadgeUI>
                            {isMaintenanceActive && (
                                <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/10 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20">
                                    {t('Maintenance Mode')}
                                </BadgeUI>
                            )}
                        </div>
                    </div>

                    {/* Section 1: Status & Mode */}
                    {activeTab === 'general' && (
                        <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-200">
                            <Card className="border border-zinc-200/80 dark:border-zinc-800 shadow-sm rounded-2xl">
                                <CardHeader className="border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/30 p-4 sm:p-6">
                                    <CardTitle className="text-base font-bold flex items-center gap-2">
                                        {t('Visibility & Maintenance')}
                                    </CardTitle>
                                    <CardDescription>
                                        {t('Control your store availability to customers and search engines.')}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                                    {/* Store Status Toggle */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl border border-zinc-100 dark:border-zinc-800/60 bg-zinc-50/30 dark:bg-zinc-900/20">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <Label className="text-sm font-semibold cursor-pointer">
                                                    {t('Store Status')}
                                                </Label>
                                                {isStoreActive ? (
                                                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        {t('Online')}
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                                                        <XCircle className="h-3 w-3" />
                                                        {t('Offline')}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                                                {t('When enabled, your store is accessible to customers and visitors.')}
                                            </p>
                                        </div>
                                        <Switch
                                            checked={isStoreActive}
                                            onCheckedChange={(checked) => updateSetting('store_status', checked)}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
                                        <div className="space-y-1">
                                            <Label htmlFor="hide-prices">{t('Hide prices — enquiry only')}</Label>
                                            <p className="text-xs text-zinc-500">{t('Hide prices for all visitors, including signed-in customers. Customers can browse and enquire; cart and checkout are disabled. Product prices remain available in your admin.')}</p>
                                        </div>
                                        <Switch id="hide-prices" checked={formData.hide_prices === true || formData.hide_prices === 'true'} onCheckedChange={(checked) => updateSetting('hide_prices', checked)} />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="enquiry-email">{t('Enquiry email')}</Label>
                                        <Input id="enquiry-email" type="email" value={formData.enquiry_email || ''} onChange={(event) => updateSetting('enquiry_email', event.target.value)} placeholder="sales@example.com" />
                                        <p className="text-xs text-zinc-500">{t('Required for enquiry-only stores. Product enquiry buttons open an email to this address.')}</p>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 rounded-xl border p-4"><div className="space-y-1"><Label htmlFor="b2b-enabled">B2B business accounts and orders</Label><p className="text-xs text-zinc-500">Product enquiries open WhatsApp. Customers must sign in with business details before submitting an order for your confirmation.</p></div><Switch id="b2b-enabled" checked={formData.b2b_enabled===true||formData.b2b_enabled==='true'} onCheckedChange={checked=>updateSetting('b2b_enabled',checked)}/></div>
                                    <div className="space-y-2"><Label htmlFor="b2b-whatsapp">B2B WhatsApp number</Label><Input id="b2b-whatsapp" type="tel" value={formData.b2b_whatsapp_phone||''} onChange={event=>updateSetting('b2b_whatsapp_phone',event.target.value)} placeholder="+31652381406"/><p className="text-xs text-zinc-500">Use international format, including + and country code. Required when B2B is enabled.</p><Link href="/b2b-orders" className="text-sm underline">Manage B2B orders</Link></div>
                                    {/* Maintenance Mode Toggle */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl border border-zinc-100 dark:border-zinc-800/60 bg-zinc-50/30 dark:bg-zinc-900/20">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <Label className="text-sm font-semibold cursor-pointer">
                                                    {t('Maintenance Mode')}
                                                </Label>
                                                {isMaintenanceActive && (
                                                    <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                                                        {t('Enabled')}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                                                {t('Temporarily display a maintenance notice to customers while making updates.')}
                                            </p>
                                        </div>
                                        <Switch
                                            checked={isMaintenanceActive}
                                            onCheckedChange={(checked) => updateSetting('maintenance_mode', checked)}
                                        />
                                    </div>

                                    {/* Maintenance Warning Banner */}
                                    {isMaintenanceActive && (
                                        <div className="bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 rounded-2xl p-3.5 sm:p-4 flex gap-3 animate-in fade-in duration-200">
                                            <Info className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                            <div className="space-y-1">
                                                <h4 className="text-sm font-bold text-amber-800 dark:text-amber-300">
                                                    {t('Store Under Maintenance')}
                                                </h4>
                                                <p className="text-xs text-amber-700 dark:text-amber-400/90 leading-relaxed">
                                                    {t(
                                                        'Customers will see a maintenance message when visiting your store URL. Store owners and administrators can still view and configure the store.',
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Section 2: Branding & Identity */}
                    {activeTab === 'branding' && (
                        <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-200">
                            <Card className="border border-zinc-200/80 dark:border-zinc-800 shadow-sm rounded-2xl">
                                <CardHeader className="border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/30 p-4 sm:p-6">
                                    <CardTitle className="text-base font-bold">{t('Branding & Media')}</CardTitle>
                                    <CardDescription>
                                        {t('Upload logo and favicon for custom store styling and visual identity.')}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-4 sm:p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
                                        {/* Logo picker */}
                                        <div className="p-3.5 sm:p-5 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/20 dark:bg-zinc-900/10 flex flex-col justify-between">
                                            <MediaPicker
                                                label={t('Store Logo')}
                                                value={formData.logo || ''}
                                                onChange={(value) => updateSetting('logo', value)}
                                                placeholder={t('Select store logo...')}
                                                showPreview={true}
                                            />
                                            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-2.5 sm:mt-4 leading-normal">
                                                {t('Recommended size: 250x150px. Supports PNG, JPG, or SVG.')}
                                            </p>
                                        </div>

                                        {/* Favicon picker */}
                                        <div className="p-3.5 sm:p-5 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/20 dark:bg-zinc-900/10 flex flex-col justify-between">
                                            <MediaPicker
                                                label={t('Store Favicon')}
                                                value={formData.favicon || ''}
                                                onChange={(value) => updateSetting('favicon', value)}
                                                placeholder={t('Select store favicon...')}
                                                showPreview={true}
                                            />
                                            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-2.5 sm:mt-4 leading-normal">
                                                {t('Recommended size: 32x32px. Supports ICO or PNG.')}
                                            </p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Section 3: WhatsApp Support */}
                    {activeTab === 'whatsapp' && (
                        <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-200">
                            <Card className="border border-zinc-200/80 dark:border-zinc-800 shadow-sm rounded-2xl">
                                <CardHeader className="border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/30 p-4 sm:p-6">
                                    <CardTitle className="text-base font-bold flex items-center gap-2">
                                        {t('WhatsApp Floating Widget')}
                                    </CardTitle>
                                    <CardDescription>
                                        {t('Enable instant customer support by integrating a direct WhatsApp chat button on your storefront.')}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                                    {/* Enable toggle */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl border border-zinc-100 dark:border-zinc-800/60 bg-zinc-50/30 dark:bg-zinc-900/20">
                                        <div className="space-y-0.5">
                                            <Label className="text-sm font-semibold cursor-pointer">
                                                {t('Enable WhatsApp Widget')}
                                            </Label>
                                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                                {t('Display floating WhatsApp button on bottom corner of your store.')}
                                            </p>
                                        </div>
                                        <Switch
                                            checked={
                                                formData.whatsapp_widget_enabled === true ||
                                                formData.whatsapp_widget_enabled === 'true' ||
                                                formData.whatsapp_widget_enabled === '1' ||
                                                formData.whatsapp_widget_enabled === 1
                                            }
                                            onCheckedChange={(checked) =>
                                                updateSetting('whatsapp_widget_enabled', checked)
                                            }
                                        />
                                    </div>

                                    {(formData.whatsapp_widget_enabled === true ||
                                        formData.whatsapp_widget_enabled === 'true' ||
                                        formData.whatsapp_widget_enabled === '1' ||
                                        formData.whatsapp_widget_enabled === 1) && (
                                        <div className="space-y-4 pt-2 border-t border-zinc-100 dark:border-zinc-800/60 animate-in fade-in duration-200">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="whatsapp_widget_phone" className="text-sm font-semibold" required>
                                                        {t('WhatsApp Phone Number')}
                                                    </Label>
                                                    <Input
                                                        id="whatsapp_widget_phone"
                                                        value={formData.whatsapp_widget_phone || ''}
                                                        onChange={(e) => updateSetting('whatsapp_widget_phone', e.target.value)}
                                                        placeholder="+919876543210"
                                                        className="rounded-xl border-zinc-200 focus-visible:ring-zinc-900 dark:border-zinc-800 dark:focus-visible:ring-zinc-100"
                                                    />
                                                    <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                                                        {t('Include country code without spaces (e.g. +919876543210)')}
                                                    </p>
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label htmlFor="whatsapp_widget_color" className="text-sm font-semibold">
                                                        {t('Widget Color')}
                                                    </Label>
                                                    <div className="flex items-center gap-2">
                                                        <Input
                                                            id="whatsapp_widget_color"
                                                            type="color"
                                                            value={formData.whatsapp_widget_color || '#25D366'}
                                                            onChange={(e) => updateSetting('whatsapp_widget_color', e.target.value)}
                                                            className="h-10 w-14 p-1 rounded-xl cursor-pointer border-zinc-200 dark:border-zinc-800"
                                                        />
                                                        <Input
                                                            type="text"
                                                            value={formData.whatsapp_widget_color || '#25D366'}
                                                            onChange={(e) => updateSetting('whatsapp_widget_color', e.target.value)}
                                                            className="flex-1 font-mono text-xs rounded-xl border-zinc-200 dark:border-zinc-800"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <Label htmlFor="whatsapp_widget_message" className="text-sm font-semibold">
                                                    {t('Pre-filled Message Template')}
                                                </Label>
                                                <Textarea
                                                    id="whatsapp_widget_message"
                                                    value={formData.whatsapp_widget_message || ''}
                                                    onChange={(e) => updateSetting('whatsapp_widget_message', e.target.value)}
                                                    placeholder={t('Hello! I would like more information about your products.')}
                                                    rows={3}
                                                    className="rounded-xl border-zinc-200 focus-visible:ring-zinc-900 dark:border-zinc-800 dark:focus-visible:ring-zinc-100"
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div className="space-y-1.5">
                                                    <Label className="text-sm font-semibold">{t('Widget Position')}</Label>
                                                    <Select
                                                        value={formData.whatsapp_widget_position || 'right'}
                                                        onValueChange={(v) => updateSetting('whatsapp_widget_position', v)}
                                                    >
                                                        <SelectTrigger className="rounded-xl border-zinc-200 dark:border-zinc-800">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="left">{t('Bottom Left')}</SelectItem>
                                                            <SelectItem value="right">{t('Bottom Right')}</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/60 bg-zinc-50/20 dark:bg-zinc-900/10">
                                                    <div>
                                                        <Label className="text-xs font-semibold cursor-pointer">
                                                            {t('Show on Mobile')}
                                                        </Label>
                                                        <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                                                            {t('Display widget on mobile devices')}
                                                        </p>
                                                    </div>
                                                    <Switch
                                                        checked={
                                                            formData.whatsapp_widget_show_on_mobile !== false &&
                                                            formData.whatsapp_widget_show_on_mobile !== 'false' &&
                                                            formData.whatsapp_widget_show_on_mobile !== '0' &&
                                                            formData.whatsapp_widget_show_on_mobile !== 0
                                                        }
                                                        onCheckedChange={(checked) =>
                                                            updateSetting('whatsapp_widget_show_on_mobile', checked)
                                                        }
                                                    />
                                                </div>

                                                <div className="flex items-center justify-between p-3 rounded-xl border border-zinc-100 dark:border-zinc-800/60 bg-zinc-50/20 dark:bg-zinc-900/10">
                                                    <div>
                                                        <Label className="text-xs font-semibold cursor-pointer">
                                                            {t('Show on Desktop')}
                                                        </Label>
                                                        <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                                                            {t('Display widget on desktop devices')}
                                                        </p>
                                                    </div>
                                                    <Switch
                                                        checked={
                                                            formData.whatsapp_widget_show_on_desktop !== false &&
                                                            formData.whatsapp_widget_show_on_desktop !== 'false' &&
                                                            formData.whatsapp_widget_show_on_desktop !== '0' &&
                                                            formData.whatsapp_widget_show_on_desktop !== 0
                                                        }
                                                        onCheckedChange={(checked) =>
                                                            updateSetting('whatsapp_widget_show_on_desktop', checked)
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Section 4: Custom Code */}
                    {activeTab === 'custom_code' && (
                        <div className="space-y-4 sm:space-y-6 animate-in fade-in duration-200">
                            <Card className="border border-zinc-200/80 dark:border-zinc-800 shadow-sm rounded-2xl">
                                <CardHeader className="border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/30 p-4 sm:p-6">
                                    <CardTitle className="text-base font-bold flex items-center gap-2">
                                        {t('Custom CSS & JavaScript')}
                                    </CardTitle>
                                    <CardDescription>
                                        {t('Inject custom style definitions and logic hooks into your storefront theme.')}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
                                    {/* Security Notice */}
                                    <div className="bg-yellow-50/80 dark:bg-yellow-950/20 border border-yellow-200/60 dark:border-yellow-900/40 rounded-2xl p-3.5 sm:p-4 flex gap-3">
                                        <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
                                        <div className="space-y-1">
                                            <h4 className="text-sm font-bold text-yellow-800 dark:text-yellow-300">
                                                {t('Important Security Notice')}
                                            </h4>
                                            <p className="text-xs text-yellow-700 dark:text-yellow-400/90 leading-relaxed">
                                                {t(
                                                    'Only add trusted CSS and JavaScript code. Malicious code can compromise your store security and user data. Test thoroughly before applying to production.',
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Custom CSS */}
                                    <div className="space-y-2">
                                        <Label htmlFor="custom_css" className="text-sm font-semibold flex items-center gap-2">
                                            <Palette className="h-4 w-4 text-zinc-500" />
                                            {t('Custom CSS')}
                                        </Label>
                                        <p className="text-xs text-zinc-400 dark:text-zinc-500">
                                            {t('Add custom CSS styles to modify your store appearance. Maximum 50,000 characters.')}
                                        </p>
                                        <Textarea
                                            id="custom_css"
                                            value={formData.custom_css || ''}
                                            onChange={(e) => updateSetting('custom_css', e.target.value)}
                                            placeholder={t(
                                                '/* Add your custom CSS here */\n.custom-style {\n  color: #333;\n  font-size: 16px;\n}',
                                            )}
                                            rows={6}
                                            className="font-mono text-xs rounded-xl border-zinc-200 focus-visible:ring-zinc-900 dark:border-zinc-800 dark:focus-visible:ring-zinc-100 bg-zinc-50/30 dark:bg-zinc-900/20"
                                            maxLength={50000}
                                        />
                                        <div className="text-[10px] text-zinc-400 dark:text-zinc-500 text-right rtl:text-left">
                                            {(formData.custom_css || '').length.toLocaleString()}/50,000 {t('characters')}
                                        </div>
                                    </div>

                                    {/* Custom JavaScript */}
                                    <div className="space-y-2">
                                        <Label htmlFor="custom_javascript" className="text-sm font-semibold flex items-center gap-2">
                                            <Code className="h-4 w-4 text-zinc-500" />
                                            {t('Custom JavaScript')}
                                        </Label>
                                        <p className="text-xs text-zinc-400 dark:text-zinc-500">
                                            {t(
                                                'Add custom JavaScript code to enhance your store functionality. Maximum 50,000 characters.',
                                            )}
                                        </p>
                                        <Textarea
                                            id="custom_javascript"
                                            value={formData.custom_javascript || ''}
                                            onChange={(e) => updateSetting('custom_javascript', e.target.value)}
                                            placeholder={t(
                                                '// Add your custom JavaScript here\nconsole.log("Store loaded");',
                                            )}
                                            rows={6}
                                            className="font-mono text-xs rounded-xl border-zinc-200 focus-visible:ring-zinc-900 dark:border-zinc-800 dark:focus-visible:ring-zinc-100 bg-zinc-50/30 dark:bg-zinc-900/20"
                                            maxLength={50000}
                                        />
                                        <div className="text-[10px] text-zinc-400 dark:text-zinc-500 text-right rtl:text-left">
                                            {(formData.custom_javascript || '').length.toLocaleString()}/50,000 {t('characters')}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
            </div>
        </PageTemplate>
    );
}
