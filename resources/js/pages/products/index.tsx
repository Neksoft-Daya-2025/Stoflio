import BadgeUI from '@/components/badge-ui';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { CrudTable } from '@/components/CrudTable';
import { toast } from '@/components/custom-toast';
import { PageTemplate } from '@/components/page-template';
import RandomBadgeUI from '@/components/random-badge-ui';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { usePermissions } from '@/hooks/usePermissions';
import { TableAction, TableColumn } from '@/types/crud';
import { formatCurrency } from '@/utils/helpers';
import { getImageUrl } from '@/utils/image-helper';
import { QuickPicks, PicksFields, defaults } from './HomepagePicks';
import { router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    DollarSign,
    Download,
    Edit,
    Eye,
    LayoutGrid,
    Package,
    Plus,
    ShoppingCart,
    Tag,
    Trash2,
    XCircle,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function Products() {
    const { t } = useTranslation();
    const { products, stats = {}, categories = [], globalSettings, supportsPicks } = usePage().props as any;

    const { hasPermission, permissions } = usePermissions();

    // Helper to read initial URL params
    const getUrlParam = (param: string, defaultValue: string) => {
        if (typeof window === 'undefined') return defaultValue;
        const params = new URLSearchParams(window.location.search);
        return params.get(param) || defaultValue;
    };

    // Filter & Search states
    const [searchTerm, setSearchTerm] = useState(() => getUrlParam('search', ''));
    const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive'>(() => getUrlParam('status', 'all') as any);
    const [selectedCategory, setSelectedCategory] = useState(() => getUrlParam('category_id', '_empty_'));
    const [activeView, setActiveView] = useState<'list' | 'grid'>(() => getUrlParam('view', 'list') as 'list' | 'grid');
    const [currentPage, setCurrentPage] = useState(() => parseInt(getUrlParam('page', '1'), 10));
    const [perPage, setPerPage] = useState(() => parseInt(getUrlParam('per_page', '10'), 10));
    const [productToDelete, setProductToDelete] = useState<number | null>(null);

    // Normalize product data: handles both plain array and paginated structure
    const allProducts: any[] = useMemo(() => {
        if (Array.isArray(products)) return products;
        if (products?.data && Array.isArray(products.data)) return products.data;
        return [];
    }, [products]);

    // Pre-filter by search and category first
    const searchAndCategoryFiltered = useMemo(() => {
        let list = [...allProducts];

        if (searchTerm.trim()) {
            const q = searchTerm.toLowerCase().trim();
            list = list.filter(
                (p: any) =>
                    p.name?.toLowerCase().includes(q) ||
                    p.sku?.toLowerCase().includes(q) ||
                    p.category?.name?.toLowerCase().includes(q) ||
                    p.description?.toLowerCase().includes(q),
            );
        }

        if (selectedCategory && selectedCategory !== '_empty_') {
            list = list.filter((p: any) => String(p.category_id) === String(selectedCategory));
        }

        return list;
    }, [allProducts, searchTerm, selectedCategory]);

    // Live status tab counts (reflecting search & category filter)
    const statusCounts = useMemo(() => {
        return {
            all: searchAndCategoryFiltered.length,
            active: searchAndCategoryFiltered.filter((p: any) => p.is_active).length,
            inactive: searchAndCategoryFiltered.filter((p: any) => !p.is_active).length,
        };
    }, [searchAndCategoryFiltered]);

    // Apply status filter
    const filteredProducts = useMemo(() => {
        let list = searchAndCategoryFiltered;
        if (selectedStatus === 'active') {
            list = list.filter((p: any) => p.is_active);
        } else if (selectedStatus === 'inactive') {
            list = list.filter((p: any) => !p.is_active);
        }
        return list;
    }, [searchAndCategoryFiltered, selectedStatus]);

    // Sorting
    const [sortField, setSortField] = useState<string>('created_at');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    const sortedProducts = useMemo(() => {
        const list = [...filteredProducts];
        list.sort((a: any, b: any) => {
            let aVal = a[sortField];
            let bVal = b[sortField];

            if (sortField === 'price') {
                aVal = Number(a.sale_price || a.price || 0);
                bVal = Number(b.sale_price || b.price || 0);
            } else if (sortField === 'stock') {
                aVal = Number(a.stock || 0);
                bVal = Number(b.stock || 0);
            } else if (sortField === 'name') {
                return sortDirection === 'asc' ? (a.name || '').localeCompare(b.name || '') : (b.name || '').localeCompare(a.name || '');
            }

            if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
        return list;
    }, [filteredProducts, sortField, sortDirection]);

    // Pagination calculation
    const total = sortedProducts.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

    const paginatedProducts = useMemo(() => {
        const start = (safeCurrentPage - 1) * perPage;
        return sortedProducts.slice(start, start + perPage);
    }, [sortedProducts, safeCurrentPage, perPage]);

    const from = total > 0 ? (safeCurrentPage - 1) * perPage + 1 : 0;
    const to = Math.min(safeCurrentPage * perPage, total);

    // Generate pagination links matching the Pagination component interface
    const paginationLinks = useMemo(() => {
        const links: any[] = [];

        // Previous link
        links.push({
            url: safeCurrentPage > 1 ? `?page=${safeCurrentPage - 1}` : null,
            label: '&laquo; ' + t('Previous'),
            active: false,
        });

        // Page links
        for (let p = 1; p <= totalPages; p++) {
            if (totalPages <= 7 || p === 1 || p === totalPages || (p >= safeCurrentPage - 1 && p <= safeCurrentPage + 1)) {
                links.push({
                    url: `?page=${p}`,
                    label: String(p),
                    active: p === safeCurrentPage,
                });
            } else if ((p === safeCurrentPage - 2 && p > 1) || (p === safeCurrentPage + 2 && p < totalPages)) {
                links.push({
                    url: null,
                    label: '...',
                    active: false,
                });
            }
        }

        // Next link
        links.push({
            url: safeCurrentPage < totalPages ? `?page=${safeCurrentPage + 1}` : null,
            label: t('Next') + ' &raquo;',
            active: false,
        });

        return links;
    }, [safeCurrentPage, totalPages, t]);

    // Sync state to URL parameters via Inertia router so scrolling does not reset URL
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            const params = new URLSearchParams();
            if (searchTerm) params.set('search', searchTerm);
            if (selectedStatus !== 'all') params.set('status', selectedStatus);
            if (selectedCategory && selectedCategory !== '_empty_') params.set('category_id', selectedCategory);
            if (activeView !== 'list') params.set('view', activeView);
            if (safeCurrentPage !== 1) params.set('page', safeCurrentPage.toString());
            if (perPage !== 10) params.set('per_page', perPage.toString());

            const newSearch = params.toString();
            const currentSearch = window.location.search.replace(/^\?/, '');
            if (newSearch !== currentSearch) {
                const newUrl = `${window.location.pathname}${newSearch ? '?' + newSearch : ''}`;
                router.replace({
                    url: newUrl,
                    preserveState: true,
                    preserveScroll: true,
                });
            }
        }, 150);

        return () => clearTimeout(timeoutId);
    }, [searchTerm, selectedStatus, selectedCategory, activeView, safeCurrentPage, perPage]);

    // Reset page when filters change
    const isFirstRender = useRef(true);
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        setCurrentPage(1);
    }, [searchTerm, selectedStatus, selectedCategory]);

    // Check if any filters are active
    const hasActiveFilters = () => {
        return selectedStatus !== 'all' || searchTerm !== '' || (selectedCategory !== '_empty_' && selectedCategory !== '');
    };

    // Count active filters
    const activeFilterCount = () => {
        return (selectedStatus !== 'all' ? 1 : 0) + (searchTerm ? 1 : 0) + (selectedCategory !== '_empty_' && selectedCategory !== '' ? 1 : 0);
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setSelectedStatus('all');
        setSelectedCategory('_empty_');
        setCurrentPage(1);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
    };

    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const handleActionClick = (action: string, permission: string, productId?: number) => {
        if (!hasPermission(permission)) {
            return;
        }

        switch (action) {
            case 'view':
                router.visit(route('products.show', productId));
                break;
            case 'edit':
                router.visit(route('products.edit', productId));
                break;
            case 'delete':
                setProductToDelete(productId!);
                break;
            case 'create':
                router.visit(route('products.create'));
                break;
            case 'export':
                window.open(route('products.export'), '_blank');
                break;
        }
    };

    const handleDelete = () => {
        if (productToDelete && hasPermission('delete-products')) {
            if (!globalSettings?.is_demo) {
                toast.loading(t('Deleting product...'));
            }
            router.delete(route('products.destroy', productToDelete), {
                preserveScroll: true,
                onSuccess: (page: any) => {
                    if (!globalSettings?.is_demo) {
                        toast.dismiss();
                        if (page?.props?.flash?.success) {
                            toast.success(t(page.props.flash.success));
                        } else if (page?.props?.flash?.error) {
                            toast.error(t(page.props.flash.error));
                        } else {
                            toast.success(t('Product deleted successfully!'));
                        }
                    }
                    setProductToDelete(null);
                },
                onError: (errs: any) => {
                    if (!globalSettings?.is_demo) {
                        toast.dismiss();
                        const firstError = Object.values(errs)[0] as string;
                        toast.error(t(firstError || 'Failed to delete product'));
                    }
                },
            });
        }
    };

    // Status tabs: all, active, inactive
    const statusTabs = [
        {
            value: 'all',
            label: t('All'),
            icon: <LayoutGrid className="h-4 w-4" />,
            count: statusCounts.all,
        },
        {
            value: 'active',
            label: t('Active'),
            icon: <CheckCircle2 className="h-4 w-4" />,
            count: statusCounts.active,
        },
        {
            value: 'inactive',
            label: t('Inactive'),
            icon: <XCircle className="h-4 w-4" />,
            count: statusCounts.inactive,
        },
    ];

    // Category filter options
    const categoryOptions = [
        { value: '_empty_', label: t('All Categories') },
        ...(Array.isArray(categories) && categories.length > 0
            ? categories.map((cat: any) => ({
                  value: cat.id.toString(),
                  label: cat.name,
              }))
            : Array.from(new Map(allProducts.filter((p: any) => p.category).map((p: any) => [String(p.category.id), p.category.name])).entries()).map(
                  ([id, name]) => ({
                      value: id,
                      label: name,
                  }),
              )),
    ];

    // Table columns definition
    const columns: TableColumn[] = [
        {
            key: 'name',
            label: t('Product'),
            sortable: true,
            className: 'max-w-[280px] sm:max-w-sm md:max-w-md lg:max-w-lg',
            render: (value: string, row: any) => {
                const canView = hasPermission('view-products');
                return (
                    <div className="flex max-w-[260px] min-w-0 items-center gap-3 sm:max-w-xs md:max-w-sm lg:max-w-md">
                        <div className="border-border/80 bg-muted/20 flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border">
                            {row.cover_image ? (
                                <img
                                    src={getImageUrl(row.cover_image)}
                                    alt={value}
                                    className="h-full w-full cursor-pointer object-cover"
                                    onClick={() => {
                                        window.open(getImageUrl(row.cover_image), '_blank');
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
                                        handleActionClick('view', 'view-products', row.id);
                                    }}
                                    className="text-primary hover:text-primary/80 block max-w-[200px] cursor-pointer truncate font-semibold no-underline transition-colors hover:no-underline sm:max-w-[240px] md:max-w-[320px] lg:max-w-[380px]"
                                    title={value}
                                >
                                    {value}
                                </a>
                            ) : (
                                <span
                                    className="block max-w-[200px] truncate font-semibold text-zinc-900 sm:max-w-[240px] md:max-w-[320px] lg:max-w-[380px] dark:text-white"
                                    title={value}
                                >
                                    {value}
                                </span>
                            )}
                            {row.sku && (
                                <p className="text-muted-foreground truncate text-xs" title={row.sku}>
                                    {t('SKU: {{sku}}', { sku: row.sku })}
                                </p>
                            )}
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'category',
            label: t('Category'),
            sortable: false,
            render: (_: any, row: any) => {
                return row.category?.name ? (
                    <RandomBadgeUI name={row.category.name} icon={<Tag className="h-3 w-3 shrink-0" />} />
                ) : (
                    <span className="text-muted-foreground text-xs">-</span>
                );
            },
        },
        {
            key: 'price',
            label: t('Price'),
            sortable: true,
            render: (value: number, row: any) => {
                return (
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-zinc-900 dark:text-white">{formatCurrency(row.sale_price || value || 0)}</span>
                        {row.sale_price && <span className="text-muted-foreground text-xs line-through">{formatCurrency(value || 0)}</span>}
                    </div>
                );
            },
        },
        {
            key: 'stock',
            label: t('Stock'),
            sortable: true,
            render: (value: number) => {
                return <span className="font-medium text-zinc-900 dark:text-zinc-100">{value ?? 0}</span>;
            },
        },
        ...(supportsPicks && hasPermission('edit-products') ? [{
            key: 'homepage_sections', label: 'Homepage', sortable: false,
            render: (_: unknown, row: any) => <QuickPicks key={row.id} row={row} />,
        }] : []),
        {
            key: 'is_active',
            label: t('Status'),
            sortable: true,
            render: (value: boolean) => {
                return (
                    <BadgeUI
                        className={
                            value
                                ? 'bg-emerald-50 text-xs font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400'
                                : 'bg-red-50 text-red-700 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20'
                        }
                    >
                        {value ? t('Active') : t('Inactive')}
                    </BadgeUI>
                );
            },
        },
    ];

    // Table actions definition
    const tableActions: TableAction[] = [
        ...(hasPermission('view-products')
            ? [
                  {
                      action: 'view',
                      label: t('View'),
                      icon: 'Eye',
                      requiredPermission: 'view-products',
                  },
              ]
            : []),
        ...(hasPermission('edit-products')
            ? [
                  {
                      action: 'edit',
                      label: t('Edit'),
                      icon: 'Edit',
                      requiredPermission: 'edit-products',
                  },
              ]
            : []),
        ...(hasPermission('delete-products')
            ? [
                  {
                      action: 'delete',
                      label: t('Delete'),
                      icon: 'Trash2',
                      requiredPermission: 'delete-products',
                  },
              ]
            : []),
    ];

    const handleTableAction = (action: string, row: any) => {
        switch (action) {
            case 'view':
                handleActionClick('view', 'view-products', row.id);
                break;
            case 'edit':
                handleActionClick('edit', 'edit-products', row.id);
                break;
            case 'delete':
                handleActionClick('delete', 'delete-products', row.id);
                break;
        }
    };

    const pageActions = [
        ...(hasPermission('export-products')
            ? [
                  {
                      label: t('Export'),
                      icon: <Download className="h-4 w-4" />,
                      variant: 'outline' as const,
                      onClick: () => handleActionClick('export', 'export-products'),
                  },
              ]
            : []),
        ...(hasPermission('create-products')
            ? [
                  {
                      label: t('Create Product'),
                      icon: <Plus className="h-4 w-4" />,
                      variant: 'default' as const,
                      onClick: () => handleActionClick('create', 'create-products'),
                  },
              ]
            : []),
    ];

    return (
        <PageTemplate
            title={t('Products')}
            url="/products"
            actions={pageActions}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Product Management'), href: route('products.index') },
                { title: t('Products') },
            ]}
            noPadding
            description={t('Manage your product catalog, pricing, categories, and inventory levels.')}
        >
            <div className="space-y-4 sm:space-y-6">
                {/* 1. TOP KPI STATS CARDS */}
                <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {/* Card 1: Total Products */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-blue-900/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Products')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.total ?? allProducts.length}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">{t('All product catalog')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-blue-100 p-2.5 sm:p-3 dark:bg-blue-900/40">
                                <Package className="h-6 w-6 text-blue-600 sm:h-7 sm:w-7 dark:text-blue-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Active Products */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-emerald-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Active Products')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">
                                    {stats.active ?? allProducts.filter((p: any) => p.is_active).length}
                                </p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        {t('{{percent}}% active rate', {
                                            percent:
                                                (stats.total || allProducts.length) > 0
                                                    ? Math.round(
                                                          (((stats.active ?? allProducts.filter((p: any) => p.is_active).length) || 0) /
                                                              (stats.total || allProducts.length)) *
                                                              100,
                                                      )
                                                    : 0,
                                        })}
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-emerald-100 p-2.5 sm:p-3 dark:bg-emerald-900/40">
                                <CheckCircle2 className="h-6 w-6 text-emerald-600 sm:h-7 sm:w-7 dark:text-emerald-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Low Stock Alert */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-amber-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-amber-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Low Stock')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.lowStock ?? 0}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400">{t('Need restocking')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-amber-100 p-2.5 sm:p-3 dark:bg-amber-900/40">
                                <AlertTriangle className="h-6 w-6 text-amber-600 sm:h-7 sm:w-7 dark:text-amber-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Total Inventory Value */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-purple-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Value')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{formatCurrency(stats.totalValue ?? 0)}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-purple-600 dark:text-purple-400">{t('Inventory valuation')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-purple-100 p-2.5 sm:p-3 dark:bg-purple-900/40">
                                <DollarSign className="h-6 w-6 text-purple-600 sm:h-7 sm:w-7 dark:text-purple-400" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. SEARCH, STATUS TABS & FILTER BAR WITH VIEW TOGGLE */}
                <div className="mb-4 rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <SearchAndFilterBar
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
                        onSearch={handleSearch}
                        searchPlaceholder={t('Search products by name, SKU...')}
                        statusTabs={statusTabs}
                        activeStatusTab={selectedStatus}
                        onStatusTabChange={(value: any) => setSelectedStatus(value)}
                        filters={[
                            {
                                name: 'category_id',
                                label: t('Category'),
                                type: 'select',
                                value: selectedCategory,
                                onChange: (value: any) => setSelectedCategory(value),
                                options: categoryOptions,
                            },
                        ]}
                        hasActiveFilters={hasActiveFilters}
                        activeFilterCount={activeFilterCount}
                        onResetFilters={handleResetFilters}
                        showViewToggle={true}
                        activeView={activeView}
                        onViewChange={(newView: string) => setActiveView(newView as 'list' | 'grid')}
                        viewOptions={[
                            { value: 'list', label: t('List View'), icon: 'List' },
                            { value: 'grid', label: t('Grid View'), icon: 'Grid3X3' },
                        ]}
                    />
                </div>

                {/* 3. PRODUCTS DATA CONTENT (TABLE VIEW OR GRID VIEW) */}
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    {activeView === 'list' ? (
                        /* LIST / TABLE VIEW */
                        <CrudTable compactActions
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
                        />
                    ) : (
                        /* GRID VIEW */
                        <div>
                            {paginatedProducts.length === 0 ? (
                                <div className="p-8 text-center sm:p-12">
                                    <Package className="text-muted-foreground mx-auto mb-3 h-12 w-12 opacity-40" />
                                    <h4 className="text-foreground text-base font-semibold">{t('No products found')}</h4>
                                    <p className="text-muted-foreground mx-auto mt-1 max-w-sm text-xs">
                                        {t('Try adjusting your search query, status tab, or category filters.')}
                                    </p>
                                    {hasPermission('create-products') && (
                                        <Button variant="outline" className="mt-4" onClick={() => handleActionClick('create', 'create-products')}>
                                            <Plus className="me-2 h-4 w-4" />
                                            {t('Create your first product')}
                                        </Button>
                                    )}
                                </div>
                            ) : (
                                <div className="p-4 sm:p-5">
                                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
                                        {paginatedProducts.map((product: any) => {
                                            const canView = hasPermission('view-products');

                                            return (
                                                <div
                                                    key={product.id}
                                                    className="group hover:border-primary/40 relative flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs transition-all duration-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                                                >
                                                    {/* Image Cover Container */}
                                                    <div className="relative flex h-40 w-full items-center justify-center border-b border-zinc-100 bg-zinc-50/60 p-2.5 sm:h-44 sm:p-3 dark:border-zinc-800/60 dark:bg-zinc-800/20">
                                                        {product.cover_image ? (
                                                            <img
                                                                src={getImageUrl(product.cover_image)}
                                                                alt={product.name}
                                                                className="h-full w-full cursor-pointer object-contain transition-transform duration-300 group-hover:scale-105"
                                                                onClick={() => {
                                                                    window.open(getImageUrl(product.cover_image), '_blank');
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
                                                            <div className="flex h-full w-full items-center justify-center text-zinc-300 dark:text-zinc-600">
                                                                <Package className="h-12 w-12 stroke-1" />
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Product Details Body */}
                                                    <div className="flex flex-1 flex-col justify-between space-y-3 p-3 sm:p-3.5">
                                                        <div className="space-y-2">
                                                            {/* Category (Above Title with Category Icon) & Status Badge */}
                                                            <div className="flex items-center justify-between gap-2">
                                                                {product.category?.name ? (
                                                                    <div className="text-muted-foreground flex min-w-0 items-center gap-1.5 text-xs font-semibold">
                                                                        <Tag className="text-primary h-3.5 w-3.5 shrink-0" />
                                                                        <span className="truncate">{product.category.name}</span>
                                                                    </div>
                                                                ) : (
                                                                    <span className="text-muted-foreground text-xs italic">{t('Uncategorized')}</span>
                                                                )}

                                                                <BadgeUI
                                                                    className={
                                                                        product.is_active
                                                                            ? 'shrink-0 bg-emerald-50 text-xs font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-400'
                                                                            : 'shrink-0 bg-rose-50 text-xs font-medium text-rose-700 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-400'
                                                                    }
                                                                >
                                                                    {product.is_active ? t('Active') : t('Inactive')}
                                                                </BadgeUI>
                                                            </div>

                                                            {/* Product Title & SKU */}
                                                            <div>
                                                                {canView ? (
                                                                    <a
                                                                        href={route('products.show', product.id)}
                                                                        onClick={(e) => {
                                                                            e.preventDefault();
                                                                            handleActionClick('view', 'view-products', product.id);
                                                                        }}
                                                                        className="hover:text-primary block truncate text-sm font-bold text-zinc-900 no-underline transition-colors hover:no-underline dark:text-white"
                                                                        title={product.name}
                                                                    >
                                                                        {product.name}
                                                                    </a>
                                                                ) : (
                                                                    <span
                                                                        className="block truncate text-sm font-bold text-zinc-900 dark:text-white"
                                                                        title={product.name}
                                                                    >
                                                                        {product.name}
                                                                    </span>
                                                                )}

                                                                {product.sku && (
                                                                    <p
                                                                        className="text-muted-foreground mt-0.5 truncate font-mono text-[11px]"
                                                                        title={product.sku}
                                                                    >
                                                                        {t('SKU: {{sku}}', { sku: product.sku })}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Pricing & Stock Card (Themed with primary color) */}
                                                        <div className="flex items-center justify-between rounded-lg border border-zinc-200/80 bg-zinc-50/60 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-800/30">
                                                            <div className="flex min-w-0 flex-col">
                                                                <span className="text-muted-foreground mb-1 text-[10px] leading-none font-medium">
                                                                    {product.sale_price ? t('Sale Price') : t('Price')}
                                                                </span>
                                                                <div className="flex items-baseline gap-1.5">
                                                                    <span className="text-primary truncate text-sm leading-tight font-bold sm:text-base">
                                                                        {formatCurrency(product.sale_price ? product.sale_price : product.price)}
                                                                    </span>
                                                                    {product.sale_price && product.price && (
                                                                        <span className="text-muted-foreground text-[11px] line-through">
                                                                            {formatCurrency(product.price)}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className="flex shrink-0 flex-col items-end pl-2">
                                                                <span className="text-muted-foreground mb-1 text-[10px] leading-none font-medium">
                                                                    {t('Stock')}
                                                                </span>
                                                                <span
                                                                    className={`flex items-center gap-1 text-xs font-semibold ${
                                                                        (product.stock ?? 0) <= 0
                                                                            ? 'text-rose-600 dark:text-rose-400'
                                                                            : (product.stock ?? 0) < 10
                                                                              ? 'text-amber-600 dark:text-amber-400'
                                                                              : 'text-zinc-700 dark:text-zinc-300'
                                                                    }`}
                                                                >
                                                                    <ShoppingCart className="h-3 w-3" />
                                                                    <span>{t('{{stock}} units', { stock: product.stock ?? 0 })}</span>
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Product Card Actions Footer - Neutral Colored Icons with Tooltips */}
                                                    <div className="flex min-h-[44px] items-center justify-end gap-1.5 border-t border-zinc-200 px-3.5 py-2.5 dark:border-zinc-800">
                                                        <TooltipProvider delayDuration={150}>
                                                            {hasPermission('view-products') && (
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleActionClick('view', 'view-products', product.id)}
                                                                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-zinc-100 hover:text-black dark:text-gray-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                                                                        >
                                                                            <Eye className="h-4 w-4" />
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>{t('View')}</TooltipContent>
                                                                </Tooltip>
                                                            )}
                                                            {hasPermission('edit-products') && (
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleActionClick('edit', 'edit-products', product.id)}
                                                                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-zinc-100 hover:text-black dark:text-gray-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                                                                        >
                                                                            <Edit className="h-4 w-4" />
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>{t('Edit')}</TooltipContent>
                                                                </Tooltip>
                                                            )}
                                                            {hasPermission('delete-products') && (
                                                                <Tooltip>
                                                                    <TooltipTrigger asChild>
                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleActionClick('delete', 'delete-products', product.id)}
                                                                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-zinc-100 hover:text-black dark:text-gray-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                                                                        >
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    </TooltipTrigger>
                                                                    <TooltipContent>{t('Delete')}</TooltipContent>
                                                                </Tooltip>
                                                            )}
                                                        </TooltipProvider>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 4. PAGINATION COMPONENT */}
                    <Pagination
                        from={from}
                        to={to}
                        total={total}
                        links={paginationLinks}
                        entityName={t('products')}
                        perPageOptions={[10, 25, 50, 100]}
                        currentPerPage={perPage.toString()}
                        onPerPageChange={(val) => {
                            setPerPage(parseInt(val, 10));
                            setCurrentPage(1);
                        }}
                        onPageChange={(url) => {
                            if (url) {
                                const match = url.match(/[?&]page=(\d+)/);
                                if (match && match[1]) {
                                    setCurrentPage(parseInt(match[1], 10));
                                }
                            }
                        }}
                    />
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            <CrudDeleteModal isOpen={!!productToDelete} onClose={() => setProductToDelete(null)} onConfirm={handleDelete} entityName={t('product')} />
        </PageTemplate>
    );
}
