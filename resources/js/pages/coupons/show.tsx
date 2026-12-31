import { PageTemplate } from '@/components/page-template';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pagination } from '@/components/ui/pagination';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getImageUrl } from '@/utils/image-helper';
import { router, usePage } from '@inertiajs/react';
import { ArrowLeft, Calendar, DollarSign, TrendingUp, Users } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface CouponUsage {
    id: number;
    user_name: string;
    user_email: string;
    user_avatars?: string | null;
    order_id: string;
    amount: number;
    discount_amount: number;
    used_at: string;
}

interface CouponData {
    id: number;
    name: string;
    code: string;
    type: string;
    discount_amount: number;
    minimum_spend?: number;
    maximum_spend?: number;
    use_limit_per_coupon?: number;
    use_limit_per_user?: number;
    used_count: number;
    expiry_date?: string;
    status: boolean;
    created_at: string;
    creator?: {
        name: string;
        email: string;
    };
}

interface UsageColumn {
    key: keyof CouponUsage;
    label: string;
    sortable?: boolean;
    render?: (value: unknown, row: CouponUsage) => React.ReactNode;
}

interface PaginatedUsageHistory {
    data: CouponUsage[];
    last_page: number;
    current_page: number;
    from?: number;
    to?: number;
    total?: number;
    links?: Array<{ url: string | null; label: string; active: boolean }>;
}

export default function CouponDetailsPage() {
    const { t } = useTranslation();
    const { coupon, usage_history } = usePage().props as unknown as { coupon: CouponData; usage_history: PaginatedUsageHistory };

    const breadcrumbs = [
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Coupons'), href: route('coupons.index') },
        { title: coupon?.name || t('Coupon Details') },
    ];

    const formatDateSimple = (dateStr?: string | null) => {
        if (!dateStr) return t('Never');
        const win = window as unknown as { appSettings?: { formatDateTimeSimple?: (d: string, flag: boolean) => string } };
        if (win.appSettings?.formatDateTimeSimple) {
            return win.appSettings.formatDateTimeSimple(dateStr, false);
        }
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return String(dateStr);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        } catch {
            return String(dateStr);
        }
    };

    const formatCurrency = (val: number | string | undefined | null) => {
        if (val === undefined || val === null || val === '') return '-';
        const num = parseFloat(String(val));
        if (isNaN(num)) return '-';
        const win = window as unknown as { appSettings?: { currencySettings?: { currencySymbol?: string; currencySymbolPosition?: string } } };
        const symbol = win.appSettings?.currencySettings?.currencySymbol || '$';
        const position = win.appSettings?.currencySettings?.currencySymbolPosition || 'before';
        const formatted = num.toFixed(2);
        return position === 'after' ? `${formatted}${symbol}` : `${symbol}${formatted}`;
    };

    const formatDiscount = (type: string, amount: number | string) => {
        const num = parseFloat(String(amount || 0));
        return type === 'percentage' ? `${num.toFixed(2)}%` : <span className="font-mono">{formatCurrency(num)}</span>;
    };

    const getStatusBadge = (status: boolean) => {
        return status ? (
            <Badge className="border-0 bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800 dark:bg-green-950/40 dark:text-green-400">
                {t('Active')}
            </Badge>
        ) : (
            <Badge className="border-0 bg-red-100 px-2.5 py-1 text-xs font-medium text-red-800 dark:bg-red-950/40 dark:text-red-400">
                {t('Inactive')}
            </Badge>
        );
    };

    const getTypeBadge = (type: string) => {
        const className =
            type === 'percentage'
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400 border-0 font-medium px-2.5 py-1 text-xs'
                : 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400 border-0 font-medium px-2.5 py-1 text-xs';
        const label = type === 'percentage' ? t('Percentage') : t('Flat Amount');
        return <Badge className={className}>{label}</Badge>;
    };

    const usageColumns: UsageColumn[] = [
        {
            key: 'user_name',
            label: t('User'),
            sortable: true,
            render: (_: unknown, row: CouponUsage) => {
                const initials = (row.user_name?.charAt(0) || 'U').toUpperCase();
                const avatarSrc = row.user_avatars ? getImageUrl(row.user_avatars) : getImageUrl('/storage/media/avatars/avatar.png');

                return (
                    <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 shrink-0 border border-zinc-200 dark:border-zinc-800">
                            <AvatarImage
                                src={avatarSrc}
                                alt={row.user_name}
                                className="object-cover"
                                onError={(e) => {
                                    const target = e.currentTarget as HTMLImageElement;
                                    const defaultAvatar = getImageUrl('/storage/media/avatars/avatar.png');
                                    if (target.src !== defaultAvatar) {
                                        target.src = defaultAvatar;
                                    }
                                }}
                            />
                            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">{initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex min-w-0 flex-col">
                            <span className="truncate font-semibold text-gray-900 dark:text-gray-100">{row.user_name}</span>
                            <span className="truncate text-xs text-gray-500 dark:text-gray-400">{row.user_email}</span>
                        </div>
                    </div>
                );
            },
        },
        { key: 'order_id', label: t('Order ID'), sortable: true },
        {
            key: 'amount',
            label: t('Order Amount'),
            render: (value: unknown) => <span className="font-mono">{formatCurrency(value as number)}</span>,
        },
        {
            key: 'discount_amount',
            label: t('Discount Applied'),
            render: (value: unknown) => <span className="font-mono">{formatCurrency(value as number)}</span>,
        },
        {
            key: 'used_at',
            label: t('Used At'),
            sortable: true,
            render: (value: unknown) => (
                <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap text-gray-500 dark:text-gray-400">
                    {Boolean(value) && <Calendar className="h-4 w-4 shrink-0 text-gray-400 dark:text-gray-500" />}
                    <span>{formatDateSimple(value as string)}</span>
                </div>
            ),
        },
    ];

    return (
        <PageTemplate
            title={coupon?.name || t('Coupon Details')}
            breadcrumbs={breadcrumbs}
            description={t('Coupon Details & Usage History')}
            actions={[
                {
                    label: t('Back'),
                    icon: <ArrowLeft className="h-4 w-4 rtl:rotate-180" />,
                    variant: 'outline',
                    onClick: () => router.get(route('coupons.index')),
                },
            ]}
        >
            <div className="space-y-6">
                {/* Status Badge Row */}
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Coupon Details & Usage History')}</h2>
                    {coupon && getStatusBadge(coupon.status)}
                </div>

                {/* 4 Top KPI Metrics Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardContent className="p-5 sm:p-6 sm:pt-6">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">{t('Discount Value')}</p>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                        {formatDiscount(coupon?.type, coupon?.discount_amount)}
                                    </h3>
                                </div>
                                <div className="rounded-full bg-blue-50 p-3 dark:bg-blue-950/40">
                                    <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-5 sm:p-6 sm:pt-6">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">{t('Times Used')}</p>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                        {coupon?.used_count ?? 0}
                                        {coupon?.use_limit_per_coupon ? ` / ${coupon.use_limit_per_coupon}` : ''}
                                    </h3>
                                </div>
                                <div className="rounded-full bg-green-50 p-3 dark:bg-green-950/40">
                                    <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-5 sm:p-6 sm:pt-6">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">{t('User Limit')}</p>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                        {coupon?.use_limit_per_user || t('Unlimited')}
                                    </h3>
                                </div>
                                <div className="rounded-full bg-purple-50 p-3 dark:bg-purple-950/40">
                                    <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-5 sm:p-6 sm:pt-6">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <p className="mb-2 text-sm font-medium text-gray-500 dark:text-gray-400">{t('Expires')}</p>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                        {coupon?.expiry_date ? formatDateSimple(coupon.expiry_date) : t('Never')}
                                    </h3>
                                </div>
                                <div className="rounded-full bg-orange-50 p-3 dark:bg-orange-950/40">
                                    <DollarSign className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Coupon Information Card */}
                <Card>
                    <CardHeader className="p-6 pb-4 sm:p-6 sm:pb-4">
                        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Coupon Information')}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 pt-0 sm:p-6 sm:pt-0">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            <div>
                                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('Coupon Code')}</label>
                                <div className="mt-1.5 flex h-10 items-center">
                                    <p className="flex h-10 w-full items-center rounded-md bg-gray-100 px-3 font-mono text-base text-gray-900 dark:bg-gray-800 dark:text-gray-100">
                                        {coupon?.code}
                                    </p>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('Minimum Spend')}</label>
                                <div className="mt-1.5 flex h-10 items-center">
                                    <p className="font-mono text-base text-gray-900 dark:text-gray-100">
                                        {coupon?.minimum_spend ? formatCurrency(coupon.minimum_spend) : '-'}
                                    </p>
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('Type')}</label>
                                <div className="mt-1.5 flex h-10 items-center">{coupon && getTypeBadge(coupon.type)}</div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">{t('Maximum Spend')}</label>
                                <div className="mt-1.5 flex h-10 items-center">
                                    <p className="font-mono text-base text-gray-900 dark:text-gray-100">
                                        {coupon?.maximum_spend ? formatCurrency(coupon.maximum_spend) : '-'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Usage History Card */}
                <Card>
                    <CardHeader className="p-6 pb-4 sm:p-6 sm:pb-4">
                        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('Usage History')}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 pt-0 sm:p-6 sm:pt-0">
                        <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                            <Table className="text-left rtl:text-right">
                                <TableHeader className="bg-gray-50/75 dark:bg-gray-800/60">
                                    <TableRow className="border-b border-gray-200 dark:border-gray-700">
                                        {usageColumns.map((column) => (
                                            <TableHead
                                                key={column.key}
                                                className="px-4 py-3 text-left text-sm font-semibold whitespace-nowrap text-gray-600 rtl:text-right dark:text-gray-300"
                                            >
                                                {column.label}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {usage_history?.data && usage_history.data.length > 0 ? (
                                        usage_history.data.map((item: CouponUsage, index: number) => (
                                            <TableRow key={index} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40">
                                                {usageColumns.map((column) => (
                                                    <TableCell
                                                        key={column.key}
                                                        className="px-4 py-3.5 text-left text-sm font-medium text-gray-900 rtl:text-right dark:text-gray-100"
                                                    >
                                                        {column.render
                                                            ? column.render((item as Record<string, unknown>)[column.key], item)
                                                            : String((item as Record<string, unknown>)[column.key] ?? '')}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={usageColumns.length}
                                                className="py-8 text-center text-base text-gray-500 dark:text-gray-400"
                                            >
                                                {t('No usage history found')}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {usage_history?.last_page > 1 && (
                            <div className="mt-4">
                                <Pagination
                                    from={usage_history.from || 0}
                                    to={usage_history.to || 0}
                                    total={usage_history.total || 0}
                                    currentPage={usage_history.current_page}
                                    lastPage={usage_history.last_page}
                                    entityName={t('records')}
                                    onPageChange={(url) => {
                                        const urlObj = new URL(url, window.location.origin);
                                        const page = urlObj.searchParams.get('page');
                                        router.get(
                                            route('coupons.show', {
                                                coupon: coupon.id,
                                                page: page,
                                            }),
                                            {},
                                            { preserveState: true, preserveScroll: true },
                                        );
                                    }}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </PageTemplate>
    );
}
