import BadgeUI from '@/components/badge-ui';
import { PageTemplate } from '@/components/page-template';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { usePermissions } from '@/hooks/usePermissions';
import { formatCurrency } from '@/utils/helpers';
import { getImageUrl } from '@/utils/image-helper';
import { router, usePage } from '@inertiajs/react';
import {
    Bell,
    Briefcase,
    Calendar,
    Clock,
    Crown,
    DollarSign,
    ExternalLink,
    FileText,
    Globe,
    Mail,
    MapPin,
    Package,
    Phone,
    RotateCcw,
    Search,
    ShoppingBag,
    TrendingUp,
    Truck,
    User,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function ShowCustomer() {
    const { t } = useTranslation();
    const { customer, billingAddress, shippingAddress, recentOrders = [] } = usePage().props as any;
    const { hasPermission } = usePermissions();

    // Filter States for Orders Section
    const [orderSearch, setOrderSearch] = useState('');
    const [selectedYear, setSelectedYear] = useState('all');
    const [selectedMonth, setSelectedMonth] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');

    const months = [
        { value: '1', label: t('January') },
        { value: '2', label: t('February') },
        { value: '3', label: t('March') },
        { value: '4', label: t('April') },
        { value: '5', label: t('May') },
        { value: '6', label: t('June') },
        { value: '7', label: t('July') },
        { value: '8', label: t('August') },
        { value: '9', label: t('September') },
        { value: '10', label: t('October') },
        { value: '11', label: t('November') },
        { value: '12', label: t('December') },
    ];

    // Extract unique years from customer orders
    const availableYears = useMemo(() => {
        const yearsSet = new Set<string>();
        recentOrders.forEach((o: any) => {
            if (o.year) {
                yearsSet.add(String(o.year));
            } else if (o.date || o.created_at) {
                const d = new Date(o.created_at || o.date);
                if (!isNaN(d.getFullYear())) {
                    yearsSet.add(String(d.getFullYear()));
                }
            }
        });

        const currentYear = String(new Date().getFullYear());
        yearsSet.add(currentYear);

        return Array.from(yearsSet).sort((a, b) => Number(b) - Number(a));
    }, [recentOrders]);

    // Filter orders based on search, year, month, and status
    const filteredOrders = useMemo(() => {
        return recentOrders.filter((order: any) => {
            // Order search
            if (orderSearch.trim()) {
                const query = orderSearch.toLowerCase().trim();
                const matchesNumber = order.order_number?.toLowerCase().includes(query);
                const matchesItems = order.items?.some((it: any) => it.name?.toLowerCase().includes(query));
                if (!matchesNumber && !matchesItems) return false;
            }

            // Year filter
            if (selectedYear !== 'all') {
                const orderYear = order.year ? String(order.year) : String(new Date(order.created_at || order.date).getFullYear());
                if (orderYear !== selectedYear) return false;
            }

            // Month filter
            if (selectedMonth !== 'all') {
                const orderMonth = order.month ? String(order.month) : String(new Date(order.created_at || order.date).getMonth() + 1);
                if (orderMonth !== selectedMonth) return false;
            }

            // Status filter
            if (selectedStatus !== 'all') {
                if (order.status?.toLowerCase() !== selectedStatus.toLowerCase()) return false;
            }

            return true;
        });
    }, [recentOrders, orderSearch, selectedYear, selectedMonth, selectedStatus]);

    const hasActiveOrderFilters = orderSearch !== '' || selectedYear !== 'all' || selectedMonth !== 'all' || selectedStatus !== 'all';

    const resetOrderFilters = () => {
        setOrderSearch('');
        setSelectedYear('all');
        setSelectedMonth('all');
        setSelectedStatus('all');
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return t('Not specified');
        if (typeof window !== 'undefined' && window.appSettings) {
            if (window.appSettings.formatDateTimeSimple) {
                return window.appSettings.formatDateTimeSimple(dateString, false) || dateString;
            }
            if (window.appSettings.formatDateTime) {
                return window.appSettings.formatDateTime(dateString, false) || dateString;
            }
        }
        const date = new Date(dateString);
        return date.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getCountryName = (code: string) => {
        switch (code?.toLowerCase()) {
            case 'us':
                return t('United States');
            case 'ca':
                return t('Canada');
            case 'uk':
                return t('United Kingdom');
            case 'au':
                return t('Australia');
            case 'in':
                return t('India');
            case 'de':
                return t('Germany');
            case 'fr':
                return t('France');
            default:
                return code || t('Not specified');
        }
    };

    const renderCustomerGroupBadge = (group: string) => {
        const normalized = (group || 'regular').toLowerCase();
        switch (normalized) {
            case 'vip':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                        <Crown className="h-3.5 w-3.5" />
                        {t('VIP Customer')}
                    </span>
                );
            case 'wholesale':
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700 dark:border-purple-800 dark:bg-purple-950/40 dark:text-purple-300">
                        <Briefcase className="h-3.5 w-3.5" />
                        {t('Wholesale Customer')}
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        <User className="h-3.5 w-3.5" />
                        {t('Regular Customer')}
                    </span>
                );
        }
    };

    const renderOrderStatusBadge = (status: string) => {
        const s = (status || '').toLowerCase();
        let badgeClass = 'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300';

        if (s === 'delivered' || s === 'completed' || s === 'paid') {
            badgeClass = 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400';
        } else if (s === 'pending' || s === 'processing') {
            badgeClass = 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400';
        } else if (s === 'shipped') {
            badgeClass = 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400';
        } else if (s === 'cancelled' || s === 'failed') {
            badgeClass = 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/40 dark:text-red-400';
        }

        return <BadgeUI className={`text-xs font-medium capitalize ${badgeClass}`}>{status}</BadgeUI>;
    };

    const customerFullName = `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || t('Customer');
    const initials = customer.initials || (customerFullName.charAt(0) || 'C').toUpperCase();
    const avatarSrc = customer.avatar ? getImageUrl(customer.avatar) : getImageUrl('/storage/media/avatars/avatar.png');

    const pageActions = [];

    return (
        <PageTemplate
            title={customerFullName}
            url="/customers/show"
            backUrl={route('customers.index')}
            actions={pageActions}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Customer Management'), href: route('customers.index') },
                { title: customerFullName },
            ]}
            description={t('Detailed customer profile, addresses, order history, and account metrics.')}
        >
            <div className="space-y-6">
                {/* 1. CUSTOMER PROFILE HEADER CARD */}
                <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="from-primary/15 via-primary/25 to-primary/10 dark:from-primary/20 dark:via-primary/30 dark:to-primary/15 h-24 bg-gradient-to-r sm:h-32" />
                    <div className="p-4 sm:p-6 sm:pt-0">
                        <div className="-mt-12 flex flex-col justify-between gap-4 sm:-mt-16 sm:flex-row sm:items-end">
                            <div className="flex items-start gap-4 sm:items-end">
                                <Avatar className="ring-primary/20 h-20 w-20 shrink-0 rounded-full border-4 border-white bg-white shadow-md ring-2 sm:h-28 sm:w-28 dark:border-zinc-900 dark:bg-zinc-800">
                                    <AvatarImage src={avatarSrc} alt={customerFullName} className="rounded-full object-cover" />
                                    <AvatarFallback className="bg-primary/10 text-primary rounded-full text-2xl font-bold sm:text-3xl">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="pt-2 sm:pb-1">
                                    <div className="mb-1 flex flex-wrap items-center gap-2">
                                        <h1 className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{customerFullName}</h1>
                                        <BadgeUI
                                            className={
                                                customer.is_active
                                                    ? 'bg-emerald-50 text-xs font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400'
                                                    : 'bg-red-50 text-xs font-medium text-red-700 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20'
                                            }
                                        >
                                            {customer.is_active ? t('Active') : t('Inactive')}
                                        </BadgeUI>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">{renderCustomerGroupBadge(customer.customer_group)}</div>
                                </div>
                            </div>

                            {/* Quick Contact & Action Buttons */}
                            <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0">
                                {customer.email && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="rounded-lg text-xs"
                                        onClick={() => window.open(`mailto:${customer.email}`, '_blank')}
                                    >
                                        <Mail className="text-muted-foreground mr-1.5 h-3.5 w-3.5 rtl:mr-0 rtl:ml-1.5" />
                                        {customer.email}
                                    </Button>
                                )}
                                {customer.phone && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="rounded-lg text-xs"
                                        onClick={() => window.open(`tel:${customer.phone}`, '_blank')}
                                    >
                                        <Phone className="text-muted-foreground mr-1.5 h-3.5 w-3.5 rtl:mr-0 rtl:ml-1.5" />
                                        <span dir="ltr">{customer.phone}</span>
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Sub-header metadata */}
                        <div className="text-muted-foreground mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-zinc-100 pt-4 text-xs dark:border-zinc-800/80">
                            <div className="flex items-center gap-1.5">
                                <Calendar className="text-muted-foreground h-4 w-4" />
                                <span>{t('Customer since {{date}}', { date: formatDate(customer.created_at) })}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Globe className="text-muted-foreground h-4 w-4" />
                                <span>
                                    {t('Language')}:{' '}
                                    <strong className="text-zinc-800 uppercase dark:text-zinc-200">{customer.preferred_language || 'EN'}</strong>
                                </span>
                            </div>
                            {customer.last_order_date && (
                                <div className="flex items-center gap-1.5">
                                    <Clock className="text-muted-foreground h-4 w-4" />
                                    <span>
                                        {t('Last order')}:{' '}
                                        <strong className="text-zinc-800 dark:text-zinc-200">{formatDate(customer.last_order_date)}</strong>
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* 2. TOP KPI STATS ROW */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Card 1: Total Orders */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-blue-900/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-zinc-500 sm:text-sm dark:text-zinc-400">{t('Total Orders')}</p>
                                <p className="mt-1 text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{customer.total_orders || 0}</p>
                                <p className="mt-1 text-xs text-blue-600 dark:text-blue-400">{t('Lifetime purchases')}</p>
                            </div>
                            <div className="rounded-xl bg-blue-100 p-2.5 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
                                <ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6" />
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Total Spent */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-emerald-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-zinc-500 sm:text-sm dark:text-zinc-400">{t('Total Spent')}</p>
                                <p className="mt-1 text-xl font-bold text-emerald-600 sm:text-2xl dark:text-emerald-400">
                                    {formatCurrency(customer.total_spent || 0)}
                                </p>
                                <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">{t('Net revenue')}</p>
                            </div>
                            <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400">
                                <DollarSign className="h-5 w-5 sm:h-6 sm:w-6" />
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Avg. Order Value */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-purple-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-zinc-500 sm:text-sm dark:text-zinc-400">{t('Avg. Order Value')}</p>
                                <p className="mt-1 text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">
                                    {formatCurrency(customer.avg_order_value || 0)}
                                </p>
                                <p className="mt-1 text-xs text-purple-600 dark:text-purple-400">{t('Per checkout average')}</p>
                            </div>
                            <div className="rounded-xl bg-purple-100 p-2.5 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400">
                                <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6" />
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Pending Orders */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-amber-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-amber-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="text-xs font-medium text-zinc-500 sm:text-sm dark:text-zinc-400">{t('Pending Orders')}</p>
                                <p className="mt-1 text-xl font-bold text-amber-600 sm:text-2xl dark:text-amber-400">
                                    {customer.pending_orders || 0}
                                </p>
                                <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                                    {customer.pending_orders > 0 ? t('Awaiting fulfillment') : t('All orders fulfilled')}
                                </p>
                            </div>
                            <div className="rounded-xl bg-amber-100 p-2.5 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400">
                                <Clock className="h-5 w-5 sm:h-6 sm:w-6" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. MAIN CONTENT: 2-COLUMN GRID (STICKY SIDEBAR) */}
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
                    {/* LEFT 2 COLUMNS: ENHANCED ORDERS LIST & NOTES */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Orders Section Card */}
                        <Card className="rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                            <CardHeader className="border-b border-zinc-100 p-4 sm:p-5 dark:border-zinc-800">
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                    <div className="flex items-center gap-2.5">
                                        <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
                                            <ShoppingBag className="h-4.5 w-4.5" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <CardTitle className="text-base font-bold text-zinc-900 dark:text-white">
                                                    {t('Order History')}
                                                </CardTitle>
                                                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                                                    {filteredOrders.length}
                                                </span>
                                            </div>
                                            <CardDescription className="mt-0.5 text-xs">
                                                {t('Browse past purchases, status, and product items')}
                                            </CardDescription>
                                        </div>
                                    </div>

                                    {hasPermission('view-orders') && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-primary hover:text-primary hover:bg-primary/5 h-8 gap-1 self-start text-xs sm:self-auto"
                                            onClick={() => router.visit(route('orders.index'))}
                                        >
                                            <span>{t('View All Orders')}</span>
                                            <ExternalLink className="h-3.5 w-3.5 rtl:rotate-180" />
                                        </Button>
                                    )}
                                </div>

                                {/* Filter Toolbar: Search, Year, Month, Status */}
                                <div className="mt-4 border-t border-zinc-100 pt-3.5 dark:border-zinc-800/80">
                                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4">
                                        {/* Search by Order # */}
                                        <div className="relative">
                                            <Input
                                                value={orderSearch}
                                                onChange={(e) => setOrderSearch(e.target.value)}
                                                placeholder={t('Search order # or product...')}
                                                className="h-9 rounded-lg pl-8 text-xs rtl:pr-8 rtl:pl-3"
                                            />
                                            <Search className="text-muted-foreground pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 rtl:right-2.5 rtl:left-auto" />
                                        </div>

                                        {/* Year Filter */}
                                        <div>
                                            <Select value={selectedYear} onValueChange={setSelectedYear}>
                                                <SelectTrigger className="h-9 rounded-lg text-xs">
                                                    <SelectValue placeholder={t('Filter Year')} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">{t('All Years')}</SelectItem>
                                                    {availableYears.map((yr) => (
                                                        <SelectItem key={yr} value={yr}>
                                                            {yr}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Month Filter */}
                                        <div>
                                            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                                                <SelectTrigger className="h-9 rounded-lg text-xs">
                                                    <SelectValue placeholder={t('Filter Month')} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">{t('All Months')}</SelectItem>
                                                    {months.map((m) => (
                                                        <SelectItem key={m.value} value={m.value}>
                                                            {m.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Status Filter */}
                                        <div>
                                            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                                                <SelectTrigger className="h-9 rounded-lg text-xs">
                                                    <SelectValue placeholder={t('Filter Status')} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">{t('All Statuses')}</SelectItem>
                                                    <SelectItem value="pending">{t('Pending')}</SelectItem>
                                                    <SelectItem value="processing">{t('Processing')}</SelectItem>
                                                    <SelectItem value="shipped">{t('Shipped')}</SelectItem>
                                                    <SelectItem value="delivered">{t('Delivered')}</SelectItem>
                                                    <SelectItem value="cancelled">{t('Cancelled')}</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    {/* Active Filter Clear Bar */}
                                    {hasActiveOrderFilters && (
                                        <div className="text-muted-foreground mt-2.5 flex items-center justify-between pt-2 text-xs">
                                            <span>
                                                {t('Filtered {{count}} of {{total}} orders', {
                                                    count: filteredOrders.length,
                                                    total: recentOrders.length,
                                                })}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={resetOrderFilters}
                                                className="text-primary flex cursor-pointer items-center gap-1 font-medium hover:underline"
                                            >
                                                <RotateCcw className="h-3 w-3" />
                                                {t('Reset Filters')}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </CardHeader>

                            <CardContent className="p-4 sm:p-5">
                                {filteredOrders.length === 0 ? (
                                    <div className="px-4 py-12 text-center">
                                        <div className="text-muted-foreground mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                                            <Package className="text-muted-foreground/60 h-7 w-7" />
                                        </div>
                                        <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                                            {hasActiveOrderFilters ? t('No orders match your filter criteria') : t('No orders placed yet')}
                                        </h3>
                                        <p className="text-muted-foreground mx-auto mt-1.5 max-w-sm text-xs leading-relaxed">
                                            {hasActiveOrderFilters
                                                ? t('Try adjusting or clearing the month, year, or search filters.')
                                                : t('When this customer completes a checkout, their order details will appear here.')}
                                        </p>
                                        {hasActiveOrderFilters && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={resetOrderFilters}
                                                className="mt-4 gap-1.5 rounded-lg text-xs shadow-xs"
                                            >
                                                <RotateCcw className="h-3.5 w-3.5" />
                                                {t('Clear Filters')}
                                            </Button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="max-h-[540px] space-y-3.5 overflow-y-auto pr-1">
                                        {filteredOrders.map((order: any) => {
                                            const itemsList = order.items || [];
                                            const imagesList = order.item_images && order.item_images.length > 0 ? order.item_images : itemsList;

                                            return (
                                                <div
                                                    key={order.id}
                                                    className="dark:bg-zinc-850/60 space-y-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-all duration-150 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600"
                                                >
                                                    {/* Order Card Header */}
                                                    <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
                                                        <div className="flex items-center gap-3">
                                                            <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold">
                                                                <ShoppingBag className="h-4 w-4" />
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    {hasPermission('view-orders') ? (
                                                                        <a
                                                                            href={route('orders.show', order.id)}
                                                                            onClick={(e) => {
                                                                                e.preventDefault();
                                                                                router.visit(route('orders.show', order.id));
                                                                            }}
                                                                            className="hover:text-primary dark:hover:text-primary flex items-center gap-1.5 text-sm font-bold text-zinc-900 transition-colors dark:text-white"
                                                                        >
                                                                            <span>{order.order_number}</span>
                                                                            <ExternalLink className="text-muted-foreground h-3.5 w-3.5" />
                                                                        </a>
                                                                    ) : (
                                                                        <span className="text-sm font-bold text-zinc-900 dark:text-white">
                                                                            {order.order_number}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-muted-foreground mt-0.5 flex items-center gap-2 text-xs">
                                                                    <Calendar className="text-muted-foreground h-3 w-3 shrink-0" />
                                                                    <span>{formatDate(order.date)}</span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2.5 self-end sm:self-center">
                                                            {renderOrderStatusBadge(order.status)}
                                                            {order.payment_status && (
                                                                <BadgeUI
                                                                    className={`text-xs font-medium capitalize ${
                                                                        order.payment_status === 'paid'
                                                                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400'
                                                                            : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                                                                    }`}
                                                                >
                                                                    {order.payment_status}
                                                                </BadgeUI>
                                                            )}
                                                            <span className="min-w-[70px] text-right text-base font-bold text-zinc-900 dark:text-white">
                                                                {formatCurrency(order.total || 0)}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Order Products Preview Row (Thumbnails & Item Names) */}
                                                    <div className="flex flex-wrap items-center gap-3 border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
                                                        <TooltipProvider delayDuration={150}>
                                                            <div className="flex items-center -space-x-2 overflow-hidden rtl:space-x-reverse">
                                                                {imagesList.slice(0, 4).map((itemImg: any, idx: number) => {
                                                                    const imgSrc = itemImg.image || '';
                                                                    return (
                                                                        <Tooltip key={idx}>
                                                                            <TooltipTrigger asChild>
                                                                                <div
                                                                                    className="relative h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 border-white bg-zinc-100 shadow-xs dark:border-zinc-800 dark:bg-zinc-800"
                                                                                    onClick={() => {
                                                                                        if (imgSrc) window.open(getImageUrl(imgSrc), '_blank');
                                                                                    }}
                                                                                >
                                                                                    <img
                                                                                        src={
                                                                                            imgSrc
                                                                                                ? getImageUrl(imgSrc)
                                                                                                : getImageUrl('/storage/media/product/product.png')
                                                                                        }
                                                                                        alt={itemImg.name || 'Product'}
                                                                                        className="h-full w-full object-cover"
                                                                                        onError={(e) => {
                                                                                            const target = e.target as HTMLImageElement;
                                                                                            const fallback =
                                                                                                getImageUrl('/storage/media/product/product.png');
                                                                                            if (target.src !== fallback) {
                                                                                                target.src = fallback;
                                                                                            }
                                                                                        }}
                                                                                    />
                                                                                </div>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent className="text-xs">{itemImg.name}</TooltipContent>
                                                                        </Tooltip>
                                                                    );
                                                                })}

                                                                {imagesList.length > 4 && (
                                                                    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-white bg-zinc-100 text-xs font-bold text-zinc-600 shadow-xs dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">
                                                                        +{imagesList.length - 4}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </TooltipProvider>

                                                        {/* Item Summary Text */}
                                                        <div className="text-muted-foreground min-w-[200px] flex-1 truncate text-xs">
                                                            {itemsList.length > 0 ? (
                                                                <span>{itemsList.map((it: any) => `${it.name} (x${it.quantity})`).join(', ')}</span>
                                                            ) : (
                                                                <span>{t('{{count}} items purchased', { count: order.items_count || 1 })}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Customer Notes Card */}
                        {customer.notes && (
                            <Card className="rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                                <CardHeader className="border-b border-zinc-100 px-4 py-3 sm:px-5 sm:py-3.5 dark:border-zinc-800">
                                    <CardTitle className="flex items-center gap-2 text-base font-bold">
                                        <FileText className="h-4.5 w-4.5 text-amber-500" />
                                        <span className="text-zinc-900 dark:text-white">{t('Customer Notes')}</span>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-4 sm:p-5">
                                    <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 text-xs leading-relaxed whitespace-pre-wrap text-zinc-800 shadow-xs sm:text-sm dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-zinc-200">
                                        {customer.notes}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* RIGHT 1 COLUMN: STICKY SIDEBAR (ADDRESSES & PREFERENCES) */}
                    <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
                        {/* Saved Addresses Card */}
                        <Card className="rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                            <CardHeader className="border-b border-zinc-100 px-4 py-3 sm:px-5 sm:py-3.5 dark:border-zinc-800">
                                <CardTitle className="flex items-center gap-2 text-base font-bold">
                                    <MapPin className="text-primary h-4.5 w-4.5" />
                                    <span className="text-zinc-900 dark:text-white">{t('Saved Addresses')}</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3.5 p-4 sm:p-5">
                                {/* Billing Address Block */}
                                <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 dark:border-zinc-700/80 dark:bg-zinc-800/30">
                                    <div className="mb-2 flex items-center gap-2">
                                        <MapPin className="text-primary h-4 w-4" />
                                        <span className="text-xs font-bold text-zinc-900 capitalize dark:text-zinc-100">{t('Billing Address')}</span>
                                    </div>
                                    {billingAddress ? (
                                        <div className="space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                                            <p className="font-semibold text-zinc-900 dark:text-white">{billingAddress.address || '-'}</p>
                                            <p>
                                                {[billingAddress.city, billingAddress.state, billingAddress.postal_code].filter(Boolean).join(', ')}
                                            </p>
                                            <p className="text-muted-foreground font-medium">{getCountryName(billingAddress.country)}</p>
                                        </div>
                                    ) : (
                                        <p className="text-muted-foreground text-xs italic">{t('No billing address provided')}</p>
                                    )}
                                </div>

                                {/* Shipping Address Block */}
                                <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-4 dark:border-zinc-700/80 dark:bg-zinc-800/30">
                                    <div className="mb-2 flex items-center gap-2">
                                        <Truck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                        <span className="text-xs font-bold text-zinc-900 capitalize dark:text-zinc-100">{t('Shipping Address')}</span>
                                    </div>
                                    {shippingAddress ? (
                                        <div className="space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
                                            <p className="font-semibold text-zinc-900 dark:text-white">{shippingAddress.address || '-'}</p>
                                            <p>
                                                {[shippingAddress.city, shippingAddress.state, shippingAddress.postal_code]
                                                    .filter(Boolean)
                                                    .join(', ')}
                                            </p>
                                            <p className="text-muted-foreground font-medium">{getCountryName(shippingAddress.country)}</p>
                                        </div>
                                    ) : (
                                        <p className="text-muted-foreground text-xs italic">{t('No shipping address provided')}</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Profile Details Card */}
                        <Card className="rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                            <CardHeader className="border-b border-zinc-100 px-4 py-3 sm:px-5 sm:py-3.5 dark:border-zinc-800">
                                <CardTitle className="flex items-center gap-2 text-base font-bold">
                                    <User className="text-primary h-4.5 w-4.5" />
                                    <span className="text-zinc-900 dark:text-white">{t('Profile Details')}</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 p-4 text-xs sm:p-5">
                                <div className="flex items-center justify-between border-b border-zinc-100 py-1.5 dark:border-zinc-800/80">
                                    <span className="text-muted-foreground">{t('Date of Birth')}</span>
                                    <span className="font-medium text-zinc-900 dark:text-white">{formatDate(customer.date_of_birth)}</span>
                                </div>
                                <div className="flex items-center justify-between border-b border-zinc-100 py-1.5 dark:border-zinc-800/80">
                                    <span className="text-muted-foreground">{t('Gender')}</span>
                                    <span className="font-medium text-zinc-900 capitalize dark:text-white">
                                        {customer.gender ? customer.gender.replace('_', ' ') : t('Not specified')}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between border-b border-zinc-100 py-1.5 dark:border-zinc-800/80">
                                    <span className="text-muted-foreground">{t('Customer Group')}</span>
                                    <span className="font-semibold text-zinc-900 capitalize dark:text-white">
                                        {customer.customer_group || t('Regular')}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between py-1.5">
                                    <span className="text-muted-foreground">{t('Preferred Language')}</span>
                                    <span className="font-semibold text-zinc-900 uppercase dark:text-white">
                                        {customer.preferred_language || 'EN'}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Communication Preferences Card */}
                        <Card className="rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                            <CardHeader className="border-b border-zinc-100 px-4 py-3 sm:px-5 sm:py-3.5 dark:border-zinc-800">
                                <CardTitle className="flex items-center gap-2 text-base font-bold">
                                    <Bell className="text-primary h-4.5 w-4.5" />
                                    <span className="text-zinc-900 dark:text-white">{t('Subscriptions & Alerts')}</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2.5 p-4 sm:p-5">
                                <div className="flex items-center justify-between rounded-xl border border-zinc-200/70 bg-zinc-50/60 p-3 dark:border-zinc-700/70 dark:bg-zinc-800/30">
                                    <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">{t('Email Marketing')}</span>
                                    <BadgeUI
                                        className={
                                            customer.email_marketing
                                                ? 'bg-emerald-50 text-[11px] text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400'
                                                : 'bg-zinc-100 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                                        }
                                    >
                                        {customer.email_marketing ? t('Subscribed') : t('Opted out')}
                                    </BadgeUI>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-zinc-200/70 bg-zinc-50/60 p-3 dark:border-zinc-700/70 dark:bg-zinc-800/30">
                                    <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">{t('SMS Notifications')}</span>
                                    <BadgeUI
                                        className={
                                            customer.sms_notifications
                                                ? 'bg-emerald-50 text-[11px] text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400'
                                                : 'bg-zinc-100 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                                        }
                                    >
                                        {customer.sms_notifications ? t('Enabled') : t('Disabled')}
                                    </BadgeUI>
                                </div>
                                <div className="flex items-center justify-between rounded-xl border border-zinc-200/70 bg-zinc-50/60 p-3 dark:border-zinc-700/70 dark:bg-zinc-800/30">
                                    <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">{t('Order Updates')}</span>
                                    <BadgeUI
                                        className={
                                            customer.order_updates
                                                ? 'bg-emerald-50 text-[11px] text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400'
                                                : 'bg-zinc-100 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                                        }
                                    >
                                        {customer.order_updates ? t('Active') : t('Muted')}
                                    </BadgeUI>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </PageTemplate>
    );
}
