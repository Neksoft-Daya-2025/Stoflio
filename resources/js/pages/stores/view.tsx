import BadgeUI from '@/components/badge-ui';
import { toast } from '@/components/custom-toast';
import { PageTemplate } from '@/components/page-template';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/usePermissions';
import { formatCurrency } from '@/utils/helpers';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link, router } from '@inertiajs/react';
import {
    BarChart3,
    Calendar,
    Check,
    ChevronRight,
    Copy,
    ExternalLink,
    Globe,
    Mail,
    Package,
    Palette,
    Settings,
    ShoppingBag,
    Users,
} from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface ViewStoreProps {
    store: any;
    stats?: any;
    settings?: any;
    storeCurrency?: any;
}

export default function ViewStore({ store, stats }: ViewStoreProps) {
    const { t } = useTranslation();
    const { hasPermission } = usePermissions();
    const [copied, setCopied] = React.useState(false);

    const hasEditPermission = hasPermission('edit-stores');
    const hasSettingsPermission = hasPermission('manage-store-settings') || hasPermission('settings-stores');

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        if (typeof window !== 'undefined' && window.appSettings) {
            if (window.appSettings.formatDateTimeSimple) {
                return window.appSettings.formatDateTimeSimple(dateString, false) || dateString;
            }
            if (window.appSettings.formatDateTime) {
                return window.appSettings.formatDateTime(dateString, false) || dateString;
            }
        }
        return new Date(dateString).toLocaleDateString();
    };

    // Construct storefront URL
    const storefrontUrl =
        store.store_url ||
        store.visit_store_url ||
        (() => {
            if (typeof window === 'undefined') return `/store/${store.slug}`;
            const protocol = window.location.protocol;
            if (store.enable_custom_domain && store.custom_domain) {
                return `${protocol}//${store.custom_domain}`;
            }
            if (store.enable_custom_subdomain && store.custom_subdomain) {
                const currentHost = window.location.hostname;
                const baseDomain = currentHost.includes('localhost') ? 'localhost' : currentHost.split('.').slice(-2).join('.');
                return `${protocol}//${store.custom_subdomain}.${baseDomain}`;
            }
            try {
                return generateStoreUrl('store.home', store) || `/store/${store.slug}`;
            } catch (e) {
                return `/store/${store.slug}`;
            }
        })();

    const handleCopyUrl = () => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(storefrontUrl);
            setCopied(true);
            toast.success(t('URL copied to clipboard!'));
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const pageActions = [
        ...(hasEditPermission ? [{
            label: t('Choose theme'),
            icon: <Palette className="h-4 w-4" />,
            variant: 'default' as const,
            onClick: () => router.visit(route('stores.edit', store.id) + '?section=theme'),
        }] : []),
        ...(hasPermission('view-store-content') ? [{
            label: t('Customize theme'),
            icon: <Settings className="h-4 w-4" />,
            variant: 'outline' as const,
            onClick: () => router.visit(route('stores.content.show', store.id) + '?theme=' + encodeURIComponent(store.theme)),
        }] : []),
        {
            label: t('Visit Store'),
            icon: <Globe className="h-4 w-4" />,
            variant: 'outline' as const,
            onClick: () => window.open(storefrontUrl, '_blank'),
        },
        ...(hasSettingsPermission
            ? [
                  {
                      label: t('Store Settings'),
                      icon: <Settings className="h-4 w-4" />,
                      variant: 'outline' as const,
                      onClick: () => router.visit(route('stores.settings', store.id)),
                  },
              ]
            : []),
    ];

    // Format Theme Name for display
    const formattedThemeName = store.theme
        ? store.theme
              .split('-')
              .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(' ')
        : 'Home Accessories';

    return (
        <PageTemplate
            title={t('Store Details')}
            description={t('Comprehensive overview of store information, analytics, domains, and configuration.')}
            url={`/stores/${store.id}`}
            actions={pageActions}
            backUrl={route('stores.index')}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Stores'), href: route('stores.index') },
                { title: store.name || t('Store Details') },
            ]}
        >
            <div className="space-y-4 sm:space-y-6">
                {/* Modern Hero/Header Panel */}
                <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm transition-all duration-300 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="bg-primary/5 dark:bg-primary/10 absolute top-0 right-0 -z-10 h-40 w-40 rounded-bl-full rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none" />

                    <div className="flex flex-col items-center justify-between gap-6 md:flex-row md:items-start">
                        <div className="flex flex-col items-center gap-5 text-center md:flex-row md:items-start md:text-left rtl:md:text-right">
                            {/* Favicon / Icon Block */}
                            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 shadow-sm dark:border-zinc-700 dark:bg-zinc-800">
                                <img
                                    src={store.favicon ? getImageUrl(store.favicon) : getImageUrl('/storage/media/store/store.png')}
                                    alt={store.name}
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        const defaultFallback = getImageUrl('/storage/media/store/store.png');
                                        if (target.src !== defaultFallback) {
                                            target.src = defaultFallback;
                                        }
                                    }}
                                />
                            </div>

                            {/* Store Meta Info */}
                            <div className="mt-1 space-y-2">
                                <div className="flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
                                    <h2 className="text-2xl font-black tracking-tight text-zinc-900 dark:text-white">{store.name}</h2>
                                    <BadgeUI
                                        className={
                                            store.config_status
                                                ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35'
                                                : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/35'
                                        }
                                    >
                                        {store.config_status ? t('Active') : t('Inactive')}
                                    </BadgeUI>
                                    {store.maintenance_mode && (
                                        <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/35">
                                            {t('Maintenance Mode')}
                                        </BadgeUI>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-zinc-400 md:justify-start dark:text-zinc-500">
                                    <span className="flex items-center gap-1">
                                        <Palette className="h-3.5 w-3.5" />
                                        {t('Theme: {{theme}}', { theme: formattedThemeName })}
                                    </span>
                                    <span className="hidden sm:inline">•</span>
                                    <span className="flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5" />
                                        {t('Created: {{date}}', { date: formatDate(store.created_at) })}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Top quick access link preview */}
                        <div className="flex w-full flex-col items-center gap-2 md:w-auto md:items-end rtl:md:items-start">
                            <span className="text-sm font-normal text-zinc-500 dark:text-zinc-400">{t('Store URL')}</span>
                            <div className="flex max-w-full items-center gap-2">
                                <div className="max-w-[240px] truncate rounded-xl border border-zinc-200/80 bg-zinc-50 px-3.5 py-1.5 text-xs text-zinc-600 sm:max-w-xs md:max-w-md lg:max-w-lg dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400">
                                    {storefrontUrl}
                                </div>
                                <button
                                    onClick={handleCopyUrl}
                                    className="shrink-0 rounded-xl border border-zinc-200 p-2 text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-800 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                                    title={t('Copy URL')}
                                >
                                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                                </button>
                                <a
                                    href={storefrontUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="shrink-0 rounded-xl border border-zinc-200 p-2 text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-800 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                                    title={t('Visit Live Store')}
                                >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Cards Section */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Card 1: Total Revenue */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-orange-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-orange-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Revenue')}</p>
                                <p className="text-2xl font-bold text-zinc-900 dark:text-white">{formatCurrency(stats?.total_revenue || 0)}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('All-time store earnings')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-orange-100 p-3 dark:bg-orange-900/40">
                                <BarChart3 className="h-7 w-7 text-orange-600 dark:text-orange-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Total Orders */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-blue-900/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Orders')}</p>
                                <p className="text-2xl font-bold text-zinc-900 dark:text-white">{stats?.total_orders || 0}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('Completed transactions')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-blue-100 p-3 dark:bg-blue-900/40">
                                <ShoppingBag className="h-7 w-7 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Total Products */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-emerald-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Products')}</p>
                                <p className="text-2xl font-bold text-zinc-900 dark:text-white">{stats?.total_products || 0}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('Active products in catalog')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-emerald-100 p-3 dark:bg-emerald-900/40">
                                <Package className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Total Customers */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-purple-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Customers')}</p>
                                <p className="text-2xl font-bold text-zinc-900 dark:text-white">{stats?.total_customers || 0}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('Registered shopper profiles')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-purple-100 p-3 dark:bg-purple-900/40">
                                <Users className="h-7 w-7 text-purple-600 dark:text-purple-400" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Details and Actions Section */}
                <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                    {/* Domain & Settings Information */}
                    <Card className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                        <CardHeader className="border-b border-zinc-100 pb-4 dark:border-zinc-800/60">
                            <CardTitle className="text-base font-extrabold text-zinc-900 dark:text-white">{t('System & Domain Info')}</CardTitle>
                            <CardDescription className="text-xs">{t('Verify store routing and configuration status.')}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 p-6">
                            {/* Domain Type row */}
                            <div className="flex items-center justify-between border-b border-zinc-100 py-2 dark:border-zinc-800/40">
                                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">{t('Domain Mode')}</span>
                                <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/10 dark:text-blue-400 dark:ring-blue-500/20">
                                    {store.enable_custom_domain
                                        ? t('Custom Domain')
                                        : store.enable_custom_subdomain
                                          ? t('Custom Subdomain')
                                          : t('Default Domain')}
                                </BadgeUI>
                            </div>

                            {/* Custom Domain Info */}
                            <div className="flex items-center justify-between border-b border-zinc-100 py-2 dark:border-zinc-800/40">
                                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">{t('Custom Domain')}</span>
                                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                    {store.custom_domain || t('Not Configured')}
                                </span>
                            </div>

                            {/* Custom Subdomain Info */}
                            <div className="flex items-center justify-between border-b border-zinc-100 py-2 dark:border-zinc-800/40">
                                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">{t('Custom Subdomain')}</span>
                                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                                    {store.custom_subdomain || t('Not Configured')}
                                </span>
                            </div>

                            {/* Store Email info */}
                            <div className="flex items-center justify-between border-b border-zinc-100 py-2 dark:border-zinc-800/40">
                                <span className="flex items-center gap-1.5 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                                    <Mail className="h-4 w-4 text-zinc-400" />
                                    {t('Contact Email')}
                                </span>
                                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{store.email || t('No email set')}</span>
                            </div>

                            {/* Status Reason Info */}
                            <div className="flex items-center justify-between py-2">
                                <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">{t('Visibility')}</span>
                                {store.config_status ? (
                                    <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-400 dark:ring-emerald-500/20">
                                        {t('Online & Discoverable')}
                                    </BadgeUI>
                                ) : (
                                    <BadgeUI className="bg-rose-50 text-rose-700 ring-rose-600/10 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20">
                                        {t('Offline / Private')}
                                    </BadgeUI>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Shortcuts / Actions Card */}
                    <Card className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                        <CardHeader className="border-b border-zinc-100 pb-4 dark:border-zinc-800/60">
                            <CardTitle className="text-base font-extrabold text-zinc-900 dark:text-white">{t('Quick Shortcuts')}</CardTitle>
                            <CardDescription className="text-xs">{t('Direct access links to manage store assets.')}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 p-6">
                            {/* Shortcut 1: Manage Products */}
                            {hasPermission('manage-products') && (
                                <Link
                                    href={route('products.index')}
                                    className="group flex items-center justify-between rounded-xl border border-zinc-100 p-3 transition-colors hover:bg-zinc-50 dark:border-zinc-800/40 dark:hover:bg-zinc-800/50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="bg-primary/10 text-primary dark:bg-primary/20 rounded-lg p-2">
                                            <Package className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <span className="block text-sm font-bold text-zinc-800 dark:text-zinc-200">{t('Product Catalog')}</span>
                                            <span className="block text-[11px] text-zinc-400 dark:text-zinc-500">
                                                {t('Add and edit items in this store')}
                                            </span>
                                        </div>
                                    </div>
                                    <ChevronRight className="group-hover:text-primary h-4 w-4 text-zinc-400 transition-all group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                                </Link>
                            )}

                            {/* Shortcut 2: Manage Orders */}
                            {hasPermission('manage-orders') && (
                                <Link
                                    href={route('orders.index')}
                                    className="group flex items-center justify-between rounded-xl border border-zinc-100 p-3 transition-colors hover:bg-zinc-50 dark:border-zinc-800/40 dark:hover:bg-zinc-800/50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="bg-primary/10 text-primary dark:bg-primary/20 rounded-lg p-2">
                                            <ShoppingBag className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <span className="block text-sm font-bold text-zinc-800 dark:text-zinc-200">{t('Orders History')}</span>
                                            <span className="block text-[11px] text-zinc-400 dark:text-zinc-500">
                                                {t('View and fulfill customer orders')}
                                            </span>
                                        </div>
                                    </div>
                                    <ChevronRight className="group-hover:text-primary h-4 w-4 text-zinc-400 transition-all group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                                </Link>
                            )}

                            {/* Shortcut 3: Store Settings */}
                            {hasSettingsPermission && (
                                <Link
                                    href={route('stores.settings', store.id)}
                                    className="group flex items-center justify-between rounded-xl border border-zinc-100 p-3 transition-colors hover:bg-zinc-50 dark:border-zinc-800/40 dark:hover:bg-zinc-800/50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="bg-primary/10 text-primary dark:bg-primary/20 rounded-lg p-2">
                                            <Settings className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <span className="block text-sm font-bold text-zinc-800 dark:text-zinc-200">
                                                {t('Store Configuration')}
                                            </span>
                                            <span className="block text-[11px] text-zinc-400 dark:text-zinc-500">
                                                {t('Payment gateway, widgets and style settings')}
                                            </span>
                                        </div>
                                    </div>
                                    <ChevronRight className="group-hover:text-primary h-4 w-4 text-zinc-400 transition-all group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                                </Link>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </PageTemplate>
    );
}
