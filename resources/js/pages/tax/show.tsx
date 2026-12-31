import BadgeUI from '@/components/badge-ui';
import { CrudTable } from '@/components/CrudTable';
import { PageTemplate } from '@/components/page-template';
import RandomBadgeUI from '@/components/random-badge-ui';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { usePermissions } from '@/hooks/usePermissions';
import { TableAction, TableColumn } from '@/types/crud';
import { formatCurrency } from '@/utils/helpers';
import { getImageUrl } from '@/utils/image-helper';
import { router, usePage } from '@inertiajs/react';
import {
    Calendar,
    Clock,
    Coins,
    Info,
    Package,
    Percent,
    Receipt,
    Search,
    ShoppingCart,
    SlidersHorizontal,
    Tag,
    TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface TaxItem {
    id: number;
    name: string;
    rate: number | string;
    type: 'percentage' | 'fixed';
    priority: number;
    compound: boolean;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

interface ProductItem {
    id: number;
    name: string;
    sku?: string | null;
    price: number;
    sale_price?: number | null;
    stock?: number | null;
    cover_image?: string | null;
    category?: {
        id: number;
        name: string;
    } | null;
    formatted_price?: string;
    formatted_sale_price?: string;
    is_active: boolean;
}

interface TaxStats {
    collected?: number;
    orders?: number;
    total?: number;
    products_count?: number;
    formatted_collected?: string;
    formatted_total?: string;
}

interface TaxShowProps {
    tax: TaxItem;
    stats?: TaxStats;
    products?: ProductItem[];
}

export default function ShowTax() {
    const { t } = useTranslation();
    const { tax, stats = {}, products = [] } = usePage<TaxShowProps>().props;
    const { hasPermission, permissions } = usePermissions();

    // Table state
    const [searchTerm, setSearchTerm] = useState('');
    const [sortField, setSortField] = useState('name');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    // Date format following company system settings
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
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString();
        } catch {
            return String(dateString);
        }
    };

    // Normalize products list
    const allProducts: ProductItem[] = useMemo(() => {
        if (!products || !Array.isArray(products)) return [];
        return products;
    }, [products]);

    // Sorting handler
    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    // Filter and sort products
    const filteredAndSortedProducts = useMemo(() => {
        let list = [...allProducts];

        if (searchTerm.trim()) {
            const q = searchTerm.toLowerCase().trim();
            list = list.filter(
                (p: ProductItem) =>
                    p.name?.toLowerCase().includes(q) ||
                    p.sku?.toLowerCase().includes(q) ||
                    p.category?.name?.toLowerCase().includes(q) ||
                    String(p.price || '').includes(q),
            );
        }

        list.sort((a: ProductItem, b: ProductItem) => {
            let aVal: unknown = a[sortField as keyof ProductItem];
            let bVal: unknown = b[sortField as keyof ProductItem];

            if (sortField === 'category') {
                aVal = a.category?.name || '';
                bVal = b.category?.name || '';
            }

            if (typeof aVal === 'string') {
                return sortDirection === 'asc'
                    ? aVal.localeCompare(bVal || '')
                    : (bVal || '').localeCompare(aVal);
            }

            if (sortDirection === 'asc') {
                return (aVal ?? 0) > (bVal ?? 0) ? 1 : -1;
            } else {
                return (aVal ?? 0) < (bVal ?? 0) ? 1 : -1;
            }
        });

        return list;
    }, [allProducts, searchTerm, sortField, sortDirection]);

    // Pagination calculations
    const totalFiltered = filteredAndSortedProducts.length;
    const totalPages = Math.max(1, Math.ceil(totalFiltered / perPage));
    const from = totalFiltered > 0 ? (currentPage - 1) * perPage + 1 : 0;
    const to = Math.min(currentPage * perPage, totalFiltered);

    const paginatedProducts = useMemo(() => {
        const start = (currentPage - 1) * perPage;
        return filteredAndSortedProducts.slice(start, start + perPage);
    }, [filteredAndSortedProducts, currentPage, perPage]);

    const paginationLinks = useMemo(() => {
        const list = [];
        list.push({
            url: currentPage > 1 ? `page=${currentPage - 1}` : null,
            label: '&laquo; ' + t('Previous'),
            active: false,
        });
        for (let p = 1; p <= totalPages; p++) {
            list.push({
                url: `page=${p}`,
                label: String(p),
                active: p === currentPage,
            });
        }
        list.push({
            url: currentPage < totalPages ? `page=${currentPage + 1}` : null,
            label: t('Next') + ' &raquo;',
            active: false,
        });
        return list;
    }, [currentPage, totalPages, t]);

    const handlePageChange = (url: string) => {
        if (!url) return;
        const match = url.match(/page=(\d+)/);
        if (match) {
            setCurrentPage(parseInt(match[1], 10));
        }
    };

    const handleTableAction = (action: string, row: ProductItem) => {
        if (action === 'view') {
            router.visit(route('products.show', row.id));
        }
    };

    // CrudTable Columns Definition
    const columns: TableColumn[] = [
        {
            key: 'name',
            label: t('Product'),
            sortable: true,
            render: (value: string, row: ProductItem) => {
                const canView = hasPermission('view-products');
                return (
                    <div className="flex items-center gap-3">
                        <div className="border-border/80 bg-muted/20 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border">
                            {row.cover_image ? (
                                <img
                                    src={getImageUrl(row.cover_image)}
                                    alt={value}
                                    className="h-full w-full cursor-pointer object-cover transition-transform hover:scale-105"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        window.open(getImageUrl(row.cover_image!), '_blank');
                                    }}
                                    onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        const defaultFallback = getImageUrl('/storage/media/product/product.png');
                                        if (target.src !== defaultFallback) {
                                            target.src = defaultFallback;
                                        }
                                    }}
                                />
                            ) : (
                                <Package className="text-muted-foreground h-5 w-5 opacity-60" />
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            {canView ? (
                                <a
                                    href={route('products.show', row.id)}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        router.visit(route('products.show', row.id));
                                    }}
                                    className="text-primary hover:text-primary/80 block cursor-pointer truncate font-semibold no-underline transition-colors hover:no-underline"
                                    title={value}
                                >
                                    {value}
                                </a>
                            ) : (
                                <span className="block truncate font-semibold text-foreground" title={value}>
                                    {value}
                                </span>
                            )}
                            {row.sku ? (
                                <p className="text-muted-foreground truncate text-xs" title={row.sku}>
                                    {t('SKU: {{sku}}', { sku: row.sku })}
                                </p>
                            ) : (
                                <p className="text-muted-foreground text-xs italic">-</p>
                            )}
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'category',
            label: t('Category'),
            sortable: true,
            render: (_: unknown, row: ProductItem) => {
                return row.category?.name ? (
                    <RandomBadgeUI name={row.category.name} icon={<Tag className="h-3 w-3 shrink-0" />} />
                ) : (
                    <span className="text-muted-foreground text-xs italic">{t('Uncategorized')}</span>
                );
            },
        },
        {
            key: 'price',
            label: t('Price'),
            sortable: true,
            render: (value: number, row: ProductItem) => {
                return (
                    <div className="flex flex-col">
                        <span className="text-foreground text-sm font-semibold">
                            {row.formatted_sale_price || formatCurrency(row.sale_price || value || 0)}
                        </span>
                        {row.sale_price && (
                            <span className="text-muted-foreground text-xs line-through">
                                {row.formatted_price || formatCurrency(value || 0)}
                            </span>
                        )}
                    </div>
                );
            },
        },
        {
            key: 'stock',
            label: t('Stock'),
            sortable: true,
            render: (value: number) => {
                return <span className="text-foreground text-sm font-medium">{value ?? 0}</span>;
            },
        },
        {
            key: 'is_active',
            label: t('Status'),
            sortable: true,
            render: (value: boolean) => {
                return (
                    <BadgeUI
                        className={
                            value
                                ? 'bg-emerald-50 text-xs font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 dark:ring-emerald-500/20'
                                : 'bg-red-50 text-xs font-medium text-red-700 ring-red-600/20 dark:bg-red-950/30 dark:text-red-400 dark:ring-red-500/20'
                        }
                    >
                        {value ? t('Active') : t('Inactive')}
                    </BadgeUI>
                );
            },
        },
    ];

    // CrudTable Actions Definition
    const tableActions: TableAction[] = [
        {
            label: t('View'),
            icon: 'Eye',
            action: 'view',
            requiredPermission: 'view-products',
        },
    ];

    // Top KPI Metrics
    const kpiMetrics = [
        {
            title: t('Tax Collected This Month'),
            value: stats?.formatted_collected || formatCurrency(stats?.collected || 0),
            subtitle: t('Current month revenue'),
            icon: Receipt,
            cornerBg: 'bg-emerald-50 dark:bg-emerald-950/20',
            iconBoxBg: 'bg-emerald-100 dark:bg-emerald-900/40',
            iconColor: 'text-emerald-600 dark:text-emerald-400',
        },
        {
            title: t('Orders Applied'),
            value: stats?.orders ?? 0,
            subtitle: t('Transactions using this rule'),
            icon: ShoppingCart,
            cornerBg: 'bg-blue-50 dark:bg-blue-900/20',
            iconBoxBg: 'bg-blue-100 dark:bg-blue-900/40',
            iconColor: 'text-blue-600 dark:text-blue-400',
        },
        {
            title: t('Total Tax Collected'),
            value: stats?.formatted_total || formatCurrency(stats?.total || 0),
            subtitle: t('Lifetime tax accumulated'),
            icon: TrendingUp,
            cornerBg: 'bg-purple-50 dark:bg-purple-950/20',
            iconBoxBg: 'bg-purple-100 dark:bg-purple-900/40',
            iconColor: 'text-purple-600 dark:text-purple-400',
        },
        {
            title: t('Products Using Tax'),
            value: stats?.products_count ?? (products?.length || 0),
            subtitle: t('Catalog items assigned'),
            icon: Package,
            cornerBg: 'bg-amber-50 dark:bg-amber-950/20',
            iconBoxBg: 'bg-amber-100 dark:bg-amber-900/40',
            iconColor: 'text-amber-600 dark:text-amber-400',
        },
    ];

    return (
        <PageTemplate
            title={tax?.name || t('Tax Rule Details')}
            description={t('View detailed information about this tax rule')}
            url={`/tax/${tax?.id}`}
            backUrl={route('tax.index')}
            actions={[]}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Product Management'), href: route('tax.index') },
                { title: t('Tax'), href: route('tax.index') },
                { title: tax?.name || t('Tax Rule Details') },
            ]}
        >
            <div className="space-y-6">
                {/* 1. TOP KPI METRICS (4 Columns) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {kpiMetrics.map((kpi, idx) => {
                        const Icon = kpi.icon;
                        return (
                            <div
                                key={idx}
                                className="border-border/80 bg-card relative overflow-hidden rounded-xl border p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:bg-zinc-900"
                            >
                                <div className={`absolute top-0 right-0 h-24 w-24 rounded-bl-full ${kpi.cornerBg}`} />
                                <div className="relative flex items-start justify-between">
                                    <div>
                                        <p className="text-muted-foreground mb-1 text-xs font-medium">{kpi.title}</p>
                                        <p className="text-foreground text-lg font-bold sm:text-xl">{kpi.value}</p>
                                        <div className="mt-1.5 flex items-center gap-1.5">
                                            <span className="text-muted-foreground text-xs">{kpi.subtitle}</span>
                                        </div>
                                    </div>
                                    <div className={`relative z-10 rounded-xl p-2 sm:p-2.5 ${kpi.iconBoxBg}`}>
                                        <Icon className={`h-5 w-5 ${kpi.iconColor}`} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* 2. TOP CARDS ROW: TAX RULE OVERVIEW & TAX CONFIGURATION (Equal & Fixed Height) */}
                <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
                    {/* LEFT CARD: TAX RULE OVERVIEW (8 Cols) */}
                    <div className="flex h-full flex-col lg:col-span-8">
                        <Card className="border-border/80 flex h-full min-h-[380px] flex-col justify-between overflow-hidden rounded-2xl border shadow-xs dark:bg-zinc-900">
                            <CardHeader className="border-border/60 flex shrink-0 flex-row items-center justify-between border-b pb-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="bg-primary/10 text-primary rounded-xl p-2">
                                        <Receipt className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-foreground text-base font-semibold">{t('Tax Rule Overview')}</CardTitle>
                                        <CardDescription className="text-muted-foreground text-xs">
                                            {t('Rate specification, calculation methodology, and computation properties')}
                                        </CardDescription>
                                    </div>
                                </div>
                                <BadgeUI
                                    className={
                                        tax.is_active
                                            ? 'bg-emerald-50 text-xs font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 dark:ring-emerald-500/20'
                                            : 'bg-red-50 text-xs font-medium text-red-700 ring-red-600/20 dark:bg-red-950/30 dark:text-red-400 dark:ring-red-500/20'
                                    }
                                >
                                    {tax.is_active ? t('Active') : t('Inactive')}
                                </BadgeUI>
                            </CardHeader>

                            <CardContent className="flex flex-1 flex-col justify-between space-y-4 p-5 sm:p-6">
                                {/* Rule Overview Banner */}
                                <div className="border-border/80 bg-muted/20 rounded-xl border p-4 sm:p-5">
                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <div className="space-y-1">
                                            <div className="text-primary flex items-center gap-1.5">
                                                <Tag className="h-3.5 w-3.5" />
                                                <span className="text-primary text-[11px] font-semibold tracking-wider uppercase">
                                                    {t('Tax Rule')}
                                                </span>
                                            </div>
                                            <h3 className="text-foreground text-base font-semibold">{tax.name}</h3>
                                            <p className="text-muted-foreground text-xs leading-relaxed">
                                                {tax.compound
                                                    ? t('Compound tax calculated consecutively after standard taxes')
                                                    : t('Standard tax calculated on baseline order items subtotal')}
                                            </p>
                                        </div>

                                        <div className="text-start sm:text-end">
                                            <span className="text-muted-foreground block text-xs font-medium">{t('Applied Rate')}</span>
                                            <div className="text-foreground mt-0.5 text-lg font-bold">
                                                {tax.type === 'percentage' ? `${tax.rate}%` : formatCurrency(tax.rate)}
                                            </div>
                                            <div className="mt-1.5 flex items-center gap-1.5 sm:justify-end">
                                                <BadgeUI
                                                    className={
                                                        tax.type === 'percentage'
                                                            ? 'bg-blue-50 text-xs font-medium text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400'
                                                            : 'bg-purple-50 text-xs font-medium text-purple-700 ring-purple-600/20 dark:bg-purple-950/40 dark:text-purple-400'
                                                    }
                                                >
                                                    {tax.type === 'percentage' ? t('Percentage') : t('Fixed Amount')}
                                                </BadgeUI>
                                                <RandomBadgeUI name={tax.compound ? t('Compound Tax') : t('Standard')} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Specification Grid */}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                                    {/* Calculation Method */}
                                    <div className="border-border/80 bg-muted/20 rounded-xl border p-3.5">
                                        <span className="text-muted-foreground block text-xs font-medium">{t('Tax Type')}</span>
                                        <div className="mt-1.5 flex items-center gap-2">
                                            <div className="bg-primary/10 text-primary rounded-md p-1">
                                                {tax.type === 'percentage' ? <Percent className="h-4 w-4" /> : <Coins className="h-4 w-4" />}
                                            </div>
                                            <span className="text-foreground text-sm font-semibold">
                                                {tax.type === 'percentage' ? t('Percentage Based') : t('Fixed Amount')}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Execution Priority */}
                                    <div className="border-border/80 bg-muted/20 rounded-xl border p-3.5">
                                        <span className="text-muted-foreground block text-xs font-medium">{t('Priority Rank')}</span>
                                        <div className="mt-1.5 flex items-center gap-2">
                                            <BadgeUI className="bg-zinc-100 text-xs font-bold text-zinc-800 ring-zinc-300 dark:bg-zinc-800 dark:text-zinc-200">
                                                {t('Level {{num}}', { num: tax.priority || 1 })}
                                            </BadgeUI>
                                            <span className="text-muted-foreground text-xs">{t('Calculation sequence')}</span>
                                        </div>
                                    </div>

                                    {/* Compounding Method */}
                                    <div className="border-border/80 bg-muted/20 rounded-xl border p-3.5">
                                        <span className="text-muted-foreground block text-xs font-medium">{t('Compound Tax')}</span>
                                        <div className="mt-1.5">
                                            <RandomBadgeUI name={tax.compound ? t('Compound Tax') : t('Standard')} />
                                        </div>
                                    </div>
                                </div>

                                {/* Informational Guidance Alert */}
                                <div className="border-border/80 bg-muted/20 text-muted-foreground flex items-start gap-2.5 rounded-xl border p-3.5 text-xs leading-relaxed">
                                    <Info className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                                    <div>
                                        <span className="text-foreground mb-0.5 block font-semibold">{t('Tax Calculation Rule')}</span>
                                        <p>
                                            {tax.compound
                                                ? t(
                                                      'This is a compound tax. It will be computed on the subtotal plus any taxes with a lower priority number.',
                                                  )
                                                : t('This is a standard tax rule. It is computed directly against the item price subtotal.')}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* RIGHT CARD: TAX CONFIGURATION (4 Cols) */}
                    <div className="flex h-full flex-col lg:col-span-4">
                        <Card className="border-border/80 flex h-full min-h-[380px] flex-col justify-between overflow-hidden rounded-2xl border shadow-xs dark:bg-zinc-900">
                            <CardHeader className="border-border/60 shrink-0 border-b pb-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="bg-primary/10 text-primary rounded-xl p-2">
                                        <SlidersHorizontal className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-foreground text-base font-semibold">{t('Tax Configuration')}</CardTitle>
                                        <CardDescription className="text-muted-foreground text-xs">
                                            {t('System parameters and timeline metadata')}
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="divide-border/60 flex flex-1 flex-col justify-between divide-y p-5 sm:p-6">
                                {/* Rule Status */}
                                <div className="flex items-center justify-between pb-3 pt-0">
                                    <span className="text-muted-foreground text-xs font-medium">{t('Rule Status')}</span>
                                    <BadgeUI
                                        className={
                                            tax.is_active
                                                ? 'bg-emerald-50 text-xs font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 dark:ring-emerald-500/20'
                                                : 'bg-red-50 text-xs font-medium text-red-700 ring-red-600/20 dark:bg-red-950/30 dark:text-red-400 dark:ring-red-500/20'
                                        }
                                    >
                                        {tax.is_active ? t('Active') : t('Inactive')}
                                    </BadgeUI>
                                </div>

                                {/* Priority */}
                                <div className="flex items-center justify-between py-3">
                                    <span className="text-muted-foreground text-xs font-medium">{t('Calculation Priority')}</span>
                                    <BadgeUI className="bg-zinc-100 text-xs font-bold text-zinc-800 ring-zinc-300 dark:bg-zinc-800 dark:text-zinc-200">
                                        {tax.priority}
                                    </BadgeUI>
                                </div>

                                {/* Compound Tax */}
                                <div className="flex items-center justify-between py-3">
                                    <span className="text-muted-foreground text-xs font-medium">{t('Compound Tax')}</span>
                                    <RandomBadgeUI name={tax.compound ? t('Compound Tax') : t('Standard')} />
                                </div>

                                {/* Products Count */}
                                <div className="flex items-center justify-between py-3">
                                    <span className="text-muted-foreground text-xs font-medium">{t('Assigned Products')}</span>
                                    <span className="text-foreground text-xs font-semibold sm:text-sm">
                                        {stats?.products_count ?? (products?.length || 0)}
                                    </span>
                                </div>

                                {/* Created Date */}
                                <div className="flex items-center justify-between py-3">
                                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                        <Calendar className="h-3.5 w-3.5" />
                                        <span>{t('Created Date')}</span>
                                    </div>
                                    <span className="text-foreground text-xs font-semibold">{formatDate(tax.created_at)}</span>
                                </div>

                                {/* Last Updated */}
                                <div className="flex items-center justify-between pt-3">
                                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                        <Clock className="h-3.5 w-3.5" />
                                        <span>{t('Last Updated')}</span>
                                    </div>
                                    <span className="text-foreground text-xs font-semibold">{formatDate(tax.updated_at)}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* 3. FULL-WIDTH ASSIGNED PRODUCTS TABLE SECTION */}
                <div className="w-full">
                    <Card className="border-border/80 overflow-hidden rounded-2xl border shadow-xs dark:bg-zinc-900">
                        <CardHeader className="border-border/60 flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                            <div className="flex items-center gap-2.5">
                                <div className="bg-primary/10 text-primary rounded-xl p-2">
                                    <Package className="h-5 w-5" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <CardTitle className="text-foreground text-base font-semibold">
                                            {t('Products Using This Tax')}
                                        </CardTitle>
                                        <BadgeUI className="bg-primary/10 text-primary ring-primary/20 text-xs font-semibold">
                                            {allProducts.length}
                                        </BadgeUI>
                                    </div>
                                    <CardDescription className="text-muted-foreground text-xs">
                                        {t('Catalog products configured with this tax rule')}
                                    </CardDescription>
                                </div>
                            </div>

                            {allProducts.length > 0 && (
                                <div className="relative w-full sm:w-72">
                                    <Search className="text-muted-foreground absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2" />
                                    <Input
                                        placeholder={t('Search products by name, SKU...')}
                                        value={searchTerm}
                                        onChange={(e) => {
                                            setSearchTerm(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        className="h-9 pl-9 text-xs"
                                    />
                                </div>
                            )}
                        </CardHeader>

                        <CardContent className="p-0 sm:p-0">
                            {allProducts.length > 0 ? (
                                filteredAndSortedProducts.length > 0 ? (
                                    <div>
                                        <CrudTable
                                            columns={columns}
                                            actions={tableActions}
                                            data={paginatedProducts}
                                            from={from}
                                            onAction={handleTableAction}
                                            sortField={sortField}
                                            sortDirection={sortDirection}
                                            onSort={handleSort}
                                            permissions={permissions}
                                            entityPermissions={{
                                                view: 'view-products',
                                                edit: 'edit-products',
                                                delete: 'delete-products',
                                            }}
                                            maxHeight="none"
                                        />
                                        <Pagination
                                            from={from}
                                            to={to}
                                            total={totalFiltered}
                                            currentPage={currentPage}
                                            lastPage={totalPages}
                                            entityName={t('products')}
                                            onPageChange={handlePageChange}
                                            currentPerPage={String(perPage)}
                                            onPerPageChange={(val) => {
                                                setPerPage(Number(val));
                                                setCurrentPage(1);
                                            }}
                                            links={paginationLinks}
                                        />
                                    </div>
                                ) : (
                                    <div className="text-muted-foreground py-12 text-center">
                                        <p className="text-xs font-medium sm:text-sm">{t('No products match your search')}</p>
                                        <p className="text-muted-foreground mt-0.5 text-xs">{t('Try searching with a different term')}</p>
                                    </div>
                                )
                            ) : (
                                <div className="py-12 text-center">
                                    <div className="bg-muted/40 text-muted-foreground mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl">
                                        <Package className="h-6 w-6" />
                                    </div>
                                    <h4 className="text-foreground text-xs font-semibold sm:text-sm">{t('No Products Assigned')}</h4>
                                    <p className="text-muted-foreground mx-auto mt-1 max-w-sm text-xs">
                                        {t('This tax rule is not currently assigned to any products in your store catalog.')}
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </PageTemplate>
    );
}
