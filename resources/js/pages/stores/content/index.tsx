import React, { useState, useMemo, useEffect, useRef } from 'react';
import { PageTemplate } from '@/components/page-template';
import { Permission } from '@/components/Permission';
import BadgeUI from '@/components/badge-ui';
import { Button } from '@/components/ui/button';
import { Pagination } from '@/components/ui/pagination';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { usePermissions } from '@/hooks/usePermissions';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { cn } from '@/lib/utils';
import { getImageUrl } from '@/utils/image-helper';
import { router } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    Calendar,
    CheckCircle2,
    ExternalLink,
    Globe,
    Layers,
    LayoutGrid,
    Palette,
    Sliders,
    Sparkles,
    XCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface StoreItem {
    id: number;
    name: string;
    description?: string;
    config_status: boolean;
    slug?: string;
    theme?: string;
    logo?: string;
    favicon?: string;
    store_url?: string;
    visit_store_url?: string;
    created_at?: string;
    enable_custom_domain?: boolean;
    enable_custom_subdomain?: boolean;
    custom_domain?: string;
    custom_subdomain?: string;
}

interface Props {
    stores: StoreItem[];
}

export default function StoreContentIndex({ stores = [] }: Props) {
    const { t } = useTranslation();
    const { hasPermission } = usePermissions();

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

    // Helper to get URL query parameter with default value
    const getUrlParam = (param: string, defaultValue: string) => {
        if (typeof window === 'undefined') return defaultValue;
        const params = new URLSearchParams(window.location.search);
        return params.get(param) || defaultValue;
    };

    // Client side search, filter, and sorting states (initialized from URL parameters)
    const [searchTerm, setSearchTerm] = useState(() => getUrlParam('search', ''));
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>(
        () => getUrlParam('status', 'all') as any,
    );
    const [sortBy, setSortBy] = useState<'trending' | 'name' | 'newest'>(
        () => getUrlParam('sort', 'newest') as any,
    );
    const [currentPage, setCurrentPage] = useState(() => parseInt(getUrlParam('page', '1'), 10));
    const [perPage, setPerPage] = useState(() => parseInt(getUrlParam('per_page', '9'), 10));

    // Sync state to URL parameters via Inertia router so scrolling does not reset URL
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            const params = new URLSearchParams();
            if (searchTerm) params.set('search', searchTerm);
            if (statusFilter !== 'all') params.set('status', statusFilter);
            if (sortBy !== 'newest') params.set('sort', sortBy);
            if (currentPage !== 1) params.set('page', currentPage.toString());
            if (perPage !== 9) params.set('per_page', perPage.toString());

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
    }, [searchTerm, statusFilter, sortBy, currentPage, perPage]);

    // Reset page when search, status, or sorting changes
    const isFirstRender = useRef(true);
    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        setCurrentPage(1);
    }, [searchTerm, statusFilter, sortBy]);

    // Pre-filter stores based on search query first (so tab counts reflect searches)
    const searchedStores = useMemo(() => {
        let result = [...stores];
        if (searchTerm) {
            const query = searchTerm.toLowerCase();
            result = result.filter(
                (store) =>
                    store.name?.toLowerCase().includes(query) ||
                    store.slug?.toLowerCase().includes(query) ||
                    store.theme?.toLowerCase().includes(query) ||
                    store.description?.toLowerCase().includes(query) ||
                    (store.custom_domain && store.custom_domain.toLowerCase().includes(query)) ||
                    (store.custom_subdomain && store.custom_subdomain.toLowerCase().includes(query)),
            );
        }
        return result;
    }, [stores, searchTerm]);

    const statusTabs = useMemo(
        () => [
            {
                value: 'all',
                label: t('All'),
                icon: <LayoutGrid className="h-4 w-4" />,
                count: searchedStores.length,
            },
            {
                value: 'active',
                label: t('Active'),
                icon: <CheckCircle2 className="h-4 w-4" />,
                count: searchedStores.filter((s) => s.config_status).length,
            },
            {
                value: 'inactive',
                label: t('Inactive'),
                icon: <XCircle className="h-4 w-4" />,
                count: searchedStores.filter((s) => !s.config_status).length,
            },
        ],
        [searchedStores, t],
    );

    const filterOptions = [
        {
            name: 'sort_by',
            label: t('Sort By'),
            type: 'select' as const,
            value: sortBy,
            onChange: (value: any) => setSortBy(value === '_empty_' ? 'newest' : value),
            options: [
                { value: 'trending', label: t('Trending') },
                { value: 'name', label: t('Name') },
                { value: 'newest', label: t('Newest') },
            ],
            hideBadgeCancelButton: sortBy === 'newest',
        },
    ];

    const hasActiveFilters = () => {
        return searchTerm !== '' || statusFilter !== 'all' || sortBy !== 'newest';
    };

    const activeFilterCount = () => {
        return (searchTerm ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0) + (sortBy !== 'newest' ? 1 : 0);
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setStatusFilter('all');
        setSortBy('newest');
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
    };

    // Filter and sort stores
    const filteredStores = useMemo(() => {
        let result = [...searchedStores];
        if (statusFilter !== 'all') {
            const isActive = statusFilter === 'active';
            result = result.filter((store) => !!store.config_status === isActive);
        }

        if (sortBy === 'trending') {
            result.sort((a, b) => (b.id ?? 0) - (a.id ?? 0));
        } else if (sortBy === 'name') {
            result.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        } else if (sortBy === 'newest') {
            result.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
        }

        return result;
    }, [searchedStores, statusFilter, sortBy]);

    const total = filteredStores.length;
    const lastPage = Math.ceil(total / perPage) || 1;
    const from = total > 0 ? (currentPage - 1) * perPage + 1 : 0;
    const to = Math.min(currentPage * perPage, total);

    const paginatedStores = useMemo(() => {
        const start = (currentPage - 1) * perPage;
        return filteredStores.slice(start, start + perPage);
    }, [filteredStores, currentPage, perPage]);

    const paginationLinks = useMemo(() => {
        const links = [];
        links.push({
            url: currentPage > 1 ? `#page-${currentPage - 1}` : null,
            label: '&laquo; Previous',
            active: false,
        });

        for (let i = 1; i <= lastPage; i++) {
            links.push({
                url: `#page-${i}`,
                label: i.toString(),
                active: i === currentPage,
            });
        }

        links.push({
            url: currentPage < lastPage ? `#page-${currentPage + 1}` : null,
            label: 'Next &raquo;',
            active: false,
        });

        return links;
    }, [currentPage, lastPage]);

    const handlePageChangeLocal = (url: string) => {
        if (!url) return;
        const match = url.match(/#page-(\d+)/);
        if (match) {
            const pageNum = parseInt(match[1]);
            setCurrentPage(pageNum);
        }
    };

    const pageActions: any[] = [];

    return (
        <PageTemplate
            title={t('Store Content')}
            description={t('Customize headers, banners, products, promotions, and layout content for your stores')}
            url="/stores/content"
            actions={pageActions}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Store Management'), href: route('stores.index') },
                { title: t('Store Content') },
            ]}
        >
            <div className="space-y-6">
                {/* Search and filters section - identical to store index page */}
                <div className="mb-4 rounded-xl border border-zinc-200 bg-white shadow dark:border-zinc-800 dark:bg-zinc-900">
                    <SearchAndFilterBar
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
                        onSearch={handleSearch}
                        searchPlaceholder={t('Search stores...')}
                        filters={filterOptions}
                        statusTabs={statusTabs}
                        activeStatusTab={statusFilter}
                        onStatusTabChange={(value: any) => setStatusFilter(value)}
                        hasActiveFilters={hasActiveFilters}
                        activeFilterCount={activeFilterCount}
                        onResetFilters={handleResetFilters}
                    />
                </div>

                {/* Empty State */}
                {filteredStores.length === 0 ? (
                    <div className="rounded-2xl border border-zinc-200/80 bg-white px-4 py-12 text-center sm:py-16 dark:border-zinc-800 dark:bg-zinc-900 shadow-2xs">
                        <Building2 className="mx-auto mb-4 h-12 w-12 text-zinc-300 dark:text-zinc-600" />
                        <h3 className="mb-2 text-lg font-bold text-zinc-900 dark:text-white">
                            {t('No stores found')}
                        </h3>
                        <p className="mx-auto mb-6 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                            {hasActiveFilters()
                                ? t("We couldn't find any stores matching your search query or status filter.")
                                : t('No stores available to customize storefront content.')}
                        </p>
                        {hasActiveFilters() && (
                            <Button variant="outline" onClick={handleResetFilters} className="rounded-xl">
                                {t('Reset Filters')}
                            </Button>
                        )}
                    </div>
                ) : (
                    /* Store Cards Grid */
                    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {paginatedStores.map((store) => {
                            const liveStoreUrl = (() => {
                                if (store.visit_store_url) return store.visit_store_url;
                                if (store.store_url) return store.store_url;
                                try {
                                    return generateStoreUrl('store.home', store);
                                } catch {
                                    try {
                                        return route('store.home', { storeSlug: store.slug });
                                    } catch {
                                        return store.slug ? `/${store.slug}` : undefined;
                                    }
                                }
                            })();

                            const formattedTheme = store.theme
                                ? store.theme
                                      .split('-')
                                      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                                      .join(' ')
                                : t('Default Theme');

                            return (
                                <div
                                    key={store.id}
                                    className="group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:border-primary/40 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                                >
                                    <div>
                                        {/* Top: Logo + Name + Status */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 flex-1 items-start gap-3">
                                                {/* Logo/Icon Block */}
                                                <a
                                                    href={liveStoreUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="mt-0.5 flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 shadow-sm transition-opacity hover:opacity-85 sm:h-13 sm:w-13 dark:border-zinc-700 dark:bg-zinc-800"
                                                >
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
                                                </a>

                                                <div className="min-w-0 flex-1 space-y-1">
                                                    <div className="flex min-w-0 items-center gap-2">
                                                        <h3
                                                            className="truncate text-base font-bold text-zinc-900 dark:text-white"
                                                            title={store.name}
                                                        >
                                                            {store.name}
                                                        </h3>
                                                        <BadgeUI
                                                            className={
                                                                store.config_status
                                                                    ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35'
                                                                    : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/35'
                                                            }
                                                        >
                                                            {store.config_status ? t('Active') : t('Inactive')}
                                                        </BadgeUI>
                                                    </div>

                                                    <div className="flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500">
                                                        <span className="truncate font-medium text-zinc-600 dark:text-zinc-300">
                                                            {formattedTheme}
                                                        </span>
                                                        {store.created_at && <span>•</span>}
                                                        {store.created_at && (
                                                            <span className="flex shrink-0 items-center gap-1">
                                                                <Calendar className="h-3 w-3" />
                                                                {formatDate(store.created_at)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Description */}
                                        <p className="mt-3.5 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                                            {store.description ||
                                                t(
                                                    'Customize banners, featured products, promotional sections, and footer layouts.',
                                                )}
                                        </p>

                                        {/* Feature Highlights */}
                                        <div className="mt-3.5 flex flex-wrap items-center gap-2">
                                            <BadgeUI className="gap-1 rounded-lg bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-600 ring-zinc-500/10 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700">
                                                <Palette className="h-3 w-3 text-primary" />
                                                <span>{formattedTheme}</span>
                                            </BadgeUI>
                                            <BadgeUI className="gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary ring-primary/20">
                                                <Layers className="h-3 w-3" />
                                                <span>{t('Theme Sections')}</span>
                                            </BadgeUI>
                                        </div>
                                    </div>

                                    {/* Bottom Actions */}
                                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                                        {liveStoreUrl ? (
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                                className="gap-1.5 text-xs h-9 rounded-xl text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white"
                                            >
                                                <a href={liveStoreUrl} target="_blank" rel="noopener noreferrer">
                                                    <Globe className="h-3.5 w-3.5" />
                                                    <span>{t('Visit Store')}</span>
                                                    <ExternalLink className="h-3 w-3 opacity-60" />
                                                </a>
                                            </Button>
                                        ) : (
                                            <div />
                                        )}

                                        <Permission permission="edit-store-content">
                                            <Button
                                                size="sm"
                                                onClick={() => router.visit(route('stores.content.show', store.id))}
                                                className="gap-1.5 text-xs h-9 rounded-xl shadow-2xs"
                                            >
                                                <Sliders className="h-3.5 w-3.5" />
                                                <span>{t('Manage Content')}</span>
                                                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                                            </Button>
                                        </Permission>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                {total > 0 && (
                    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow dark:border-zinc-800 dark:bg-zinc-900">
                        <Pagination
                            from={from}
                            to={to}
                            total={total}
                            currentPage={currentPage}
                            lastPage={lastPage}
                            entityName={t('stores')}
                            links={paginationLinks}
                            onPageChange={handlePageChangeLocal}
                            perPageOptions={[6, 9, 18, 36]}
                            currentPerPage={perPage.toString()}
                            onPerPageChange={(value) => {
                                setPerPage(parseInt(value));
                                setCurrentPage(1);
                            }}
                        />
                    </div>
                )}
            </div>
        </PageTemplate>
    );
}
