import BadgeUI from '@/components/badge-ui';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { CrudTable } from '@/components/CrudTable';
import { toast } from '@/components/custom-toast';
import { PageTemplate } from '@/components/page-template';
import { Pagination } from '@/components/ui/pagination';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Switch } from '@/components/ui/switch';
import { usePermissions } from '@/hooks/usePermissions';
import { TableAction, TableColumn } from '@/types/crud';
import { router, usePage } from '@inertiajs/react';
import { Calendar, Download, MailCheck, MailX, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Subscriber {
    id: number;
    email: string;
    status: 'Active' | 'Inactive' | string;
    is_active?: boolean;
    subscribed_at: string;
}

interface Stats {
    total_subscribers: number;
    active_subscribers: number;
    inactive_subscribers: number;
}

export default function NewsletterSubscribers() {
    const { t } = useTranslation();
    const { props } = usePage();
    const {
        subscribers = [],
        stats = { total_subscribers: 0, active_subscribers: 0, inactive_subscribers: 0 },
        globalSettings,
    } = props as any;

    const { hasPermission, permissions } = usePermissions();

    // Safely normalize subscriber list
    const allSubscribers: Subscriber[] = useMemo(() => {
        if (Array.isArray(subscribers)) return subscribers;
        if ((subscribers as any)?.data && Array.isArray((subscribers as any).data)) {
            return (subscribers as any).data;
        }
        return [];
    }, [subscribers]);

    // Filter & Search states
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [startDate, setStartDate] = useState<Date | undefined>(undefined);
    const [endDate, setEndDate] = useState<Date | undefined>(undefined);
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [sortField, setSortField] = useState<string>('subscribed_at');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    // Modal & Action states
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [subscriberToDelete, setSubscriberToDelete] = useState<Subscriber | null>(null);
    const [togglingId, setTogglingId] = useState<number | null>(null);

    // Status counts calculation
    const statusCounts = useMemo(() => {
        const total = stats.total_subscribers ?? allSubscribers.length;
        const active = stats.active_subscribers ?? allSubscribers.filter((s) => s.status?.toLowerCase() === 'active').length;
        const inactive = stats.inactive_subscribers ?? allSubscribers.filter((s) => s.status?.toLowerCase() === 'inactive').length;
        return {
            all: total,
            active: active,
            inactive: inactive,
        };
    }, [stats, allSubscribers]);

    // Active rate percentage
    const activeRate = useMemo(() => {
        if (statusCounts.all === 0) return 100;
        return Math.round((statusCounts.active / statusCounts.all) * 100);
    }, [statusCounts]);

    // Format date helper according to company/global settings
    const formatDate = (date: string) => {
        if (!date) return '-';
        if (typeof window !== 'undefined' && (window as any).appSettings) {
            if ((window as any).appSettings.formatDateTimeSimple) {
                return (window as any).appSettings.formatDateTimeSimple(date, false) || date;
            }
            if ((window as any).appSettings.formatDateTime) {
                return (window as any).appSettings.formatDateTime(date, false) || date;
            }
        }
        return date;
    };

    // Filtered & sorted subscriber list
    const filteredSubscribers = useMemo(() => {
        let list = [...allSubscribers];

        // Search filter
        if (searchTerm.trim()) {
            const q = searchTerm.toLowerCase().trim();
            list = list.filter((s) => s.email?.toLowerCase().includes(q));
        }

        // Status filter
        if (selectedStatus === 'active') {
            list = list.filter((s) => s.status?.toLowerCase() === 'active');
        } else if (selectedStatus === 'inactive') {
            list = list.filter((s) => s.status?.toLowerCase() === 'inactive');
        }

        // Start date filter
        if (startDate) {
            const start = new Date(startDate);
            start.setHours(0, 0, 0, 0);
            list = list.filter((s) => {
                if (!s.subscribed_at) return false;
                const subDate = new Date(s.subscribed_at);
                return !isNaN(subDate.getTime()) && subDate >= start;
            });
        }

        // End date filter
        if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            list = list.filter((s) => {
                if (!s.subscribed_at) return false;
                const subDate = new Date(s.subscribed_at);
                return !isNaN(subDate.getTime()) && subDate <= end;
            });
        }

        // Sort list
        if (sortField) {
            list.sort((a: any, b: any) => {
                let valA = a[sortField] ?? '';
                let valB = b[sortField] ?? '';

                if (typeof valA === 'string') valA = valA.toLowerCase();
                if (typeof valB === 'string') valB = valB.toLowerCase();

                if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
                if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return list;
    }, [allSubscribers, searchTerm, selectedStatus, startDate, endDate, sortField, sortDirection]);

    // Pagination calculation
    const total = filteredSubscribers.length;
    const totalPages = Math.ceil(total / perPage) || 1;
    const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

    const from = total > 0 ? (safeCurrentPage - 1) * perPage + 1 : 0;
    const to = total > 0 ? Math.min(safeCurrentPage * perPage, total) : 0;

    const paginatedSubscribers = useMemo(() => {
        const startIndex = (safeCurrentPage - 1) * perPage;
        return filteredSubscribers.slice(startIndex, startIndex + perPage);
    }, [filteredSubscribers, safeCurrentPage, perPage]);

    // Generate pagination links
    const paginationLinks = useMemo(() => {
        const links: any[] = [];
        links.push({
            url: safeCurrentPage > 1 ? `?page=${safeCurrentPage - 1}` : null,
            label: '&laquo; ' + t('Previous'),
            active: false,
        });

        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= safeCurrentPage - 2 && i <= safeCurrentPage + 2)) {
                links.push({
                    url: `?page=${i}`,
                    label: i.toString(),
                    active: i === safeCurrentPage,
                });
            } else if ((i === safeCurrentPage - 3 && safeCurrentPage - 3 > 1) || (i === safeCurrentPage + 3 && safeCurrentPage + 3 < totalPages)) {
                links.push({
                    url: null,
                    label: '...',
                    active: false,
                });
            }
        }

        links.push({
            url: safeCurrentPage < totalPages ? `?page=${safeCurrentPage + 1}` : null,
            label: t('Next') + ' &raquo;',
            active: false,
        });

        return links;
    }, [safeCurrentPage, totalPages, t]);

    // Sorting handler
    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
        setCurrentPage(1);
    };

    // Reset filters
    const handleResetFilters = () => {
        setSearchTerm('');
        setSelectedStatus('all');
        setStartDate(undefined);
        setEndDate(undefined);
        setCurrentPage(1);
    };

    // Check active filters
    const hasActiveFilters = () => {
        return searchTerm !== '' || selectedStatus !== 'all' || startDate !== undefined || endDate !== undefined;
    };

    const activeFilterCount = () => {
        return (searchTerm ? 1 : 0) + (selectedStatus !== 'all' ? 1 : 0) + (startDate ? 1 : 0) + (endDate ? 1 : 0);
    };

    // SearchAndFilterBar secondary filter options (Date pickers)
    const filterOptions = [
        {
            name: 'start_date',
            label: t('Start Date'),
            type: 'date' as const,
            value: startDate,
            onChange: (date: Date | undefined) => {
                setStartDate(date);
                setCurrentPage(1);
            },
        },
        {
            name: 'end_date',
            label: t('End Date'),
            type: 'date' as const,
            value: endDate,
            onChange: (date: Date | undefined) => {
                setEndDate(date);
                setCurrentPage(1);
            },
        },
    ];

    // Action handlers
    const handleAction = (action: string, row: Subscriber) => {
        if (action === 'delete') {
            setSubscriberToDelete(row);
            setDeleteDialogOpen(true);
        }
    };

    // Delete confirm
    const handleDeleteConfirm = () => {
        if (!subscriberToDelete) return;

        router.delete(route('newsletter-subscribers.destroy', subscriberToDelete.id), {
            onSuccess: () => {
                setDeleteDialogOpen(false);
                setSubscriberToDelete(null);
                toast.success(t('Subscriber deleted successfully.'));
            },
            onError: () => {
                toast.error(t('Failed to delete subscriber.'));
            },
        });
    };

    // Toggle status handler
    const handleToggleStatus = (subscriberId: number) => {
        setTogglingId(subscriberId);
        if (!globalSettings?.is_demo) {
            toast.loading(t('Updating status...'));
        }

        router.post(
            route('newsletter-subscribers.toggle-status', subscriberId),
            {},
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: (page: any) => {
                    if (!globalSettings?.is_demo) {
                        toast.dismiss();
                        if (!page?.props?.flash?.success && !page?.props?.flash?.error) {
                            toast.success(t('Subscriber status updated successfully!'));
                        }
                    }
                },
                onError: () => {
                    if (!globalSettings?.is_demo) {
                        toast.dismiss();
                        toast.error(t('Failed to update status'));
                    }
                },
                onFinish: () => {
                    setTogglingId(null);
                },
            }
        );
    };

    // Header Export action
    const pageActions = [];
    if (hasPermission('view-newsletter-subscribers')) {
        pageActions.push({
            label: t('Export'),
            icon: <Download className="h-4 w-4" />,
            variant: 'outline' as const,
            onClick: () => window.open(route('newsletter-subscribers.export'), '_blank'),
        });
    }

    // Status tabs config
    const statusTabs = [
        {
            value: 'all',
            label: t('All'),
            icon: <Users className="h-4 w-4" />,
            count: statusCounts.all,
        },
        {
            value: 'active',
            label: t('Active'),
            icon: <MailCheck className="h-4 w-4" />,
            count: statusCounts.active,
        },
        {
            value: 'inactive',
            label: t('Inactive'),
            icon: <MailX className="h-4 w-4" />,
            count: statusCounts.inactive,
        },
    ];

    // CrudTable Columns Configuration
    const columns: TableColumn[] = [
        {
            key: 'email',
            label: t('Subscriber'),
            sortable: true,
            render: (_: any, row: Subscriber) => {
                const initial = (row.email?.charAt(0) || 'S').toUpperCase();
                return (
                    <div className="flex items-center gap-3">
                        <div className="border-primary/20 bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold">
                            {initial}
                        </div>
                        <span
                            className="max-w-[220px] truncate text-sm font-semibold text-zinc-900 sm:max-w-xs md:max-w-sm dark:text-white"
                            title={row.email}
                        >
                            {row.email}
                        </span>
                    </div>
                );
            },
        },
        {
            key: 'status',
            label: t('Status'),
            sortable: true,
            render: (value: string) => {
                const isActive = value?.toLowerCase() === 'active';
                return (
                    <BadgeUI
                        className={
                            isActive
                                ? 'bg-emerald-50 text-xs font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400'
                                : 'bg-red-50 text-xs font-medium text-red-700 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20'
                        }
                    >
                        {t(value)}
                    </BadgeUI>
                );
            },
        },
        {
            key: 'is_active',
            label: t('Update Status'),
            sortable: false,
            render: (_: any, row: Subscriber) => {
                const canEdit = hasPermission('manage-newsletter-subscribers');
                const isUpdating = togglingId === row.id;
                const isActive = row.is_active ?? row.status?.toLowerCase() === 'active';

                if (!canEdit) {
                    return (
                        <div className="flex items-center">
                            <Switch
                                checked={!!isActive}
                                disabled={true}
                                aria-label={t('Toggle Status')}
                            />
                        </div>
                    );
                }

                return (
                    <div className="flex items-center">
                        <Switch
                            checked={!!isActive}
                            disabled={isUpdating}
                            onCheckedChange={() => handleToggleStatus(row.id)}
                            aria-label={t('Toggle Status')}
                        />
                    </div>
                );
            },
        },
        {
            key: 'subscribed_at',
            label: t('Subscribed Date'),
            sortable: true,
            render: (value: string) => (
                <div className="flex items-center gap-1.5 text-sm whitespace-nowrap text-zinc-600 dark:text-zinc-400">
                    <Calendar className="text-muted-foreground h-4 w-4 shrink-0" />
                    <span>{formatDate(value)}</span>
                </div>
            ),
        },
    ];

    // CrudTable Actions
    const tableActions: TableAction[] = [
        {
            label: t('Delete'),
            icon: 'Trash2',
            action: 'delete',
            permission: 'delete-newsletter-subscribers',
            className: 'text-muted-foreground hover:text-foreground',
        },
    ];

    return (
        <PageTemplate
            title={t('Newsletter Subscribers')}
            url="/newsletter-subscribers"
            actions={pageActions}
            breadcrumbs={[{ title: t('Dashboard'), href: route('dashboard') }, { title: t('Newsletter Subscribers') }]}
            description={t('Manage storefront newsletter subscribers, monitor audience engagement, and export subscriber lists.')}
        >
            <div className="space-y-4 sm:space-y-6">
                {/* 1. TOP KPI STATS CARDS */}
                <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
                    {/* Card 1: Total Subscribers */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-blue-900/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Subscribers')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{statusCounts.all}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">{t('All storefront sign-ups')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-blue-100 p-2.5 sm:p-3 dark:bg-blue-900/40">
                                <Users className="h-6 w-6 text-blue-600 sm:h-7 sm:w-7 dark:text-blue-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Active Subscribers */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-emerald-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Active Subscribers')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{statusCounts.active}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        {statusCounts.all > 0
                                            ? t('{{percent}}% active audience', { percent: activeRate })
                                            : t('Currently subscribed')}
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-emerald-100 p-2.5 sm:p-3 dark:bg-emerald-900/40">
                                <MailCheck className="h-6 w-6 text-emerald-600 sm:h-7 sm:w-7 dark:text-emerald-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Inactive Subscribers */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-rose-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-rose-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Inactive Subscribers')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{statusCounts.inactive}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-rose-600 dark:text-rose-400">{t('Unsubscribed / Paused')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-rose-100 p-2.5 sm:p-3 dark:bg-rose-900/40">
                                <MailX className="h-6 w-6 text-rose-600 sm:h-7 sm:w-7 dark:text-rose-400" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. SEARCH & STATUS TABS FILTER BAR */}
                <div className="rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <SearchAndFilterBar
                        searchTerm={searchTerm}
                        onSearchChange={(value) => {
                            setSearchTerm(value);
                            setCurrentPage(1);
                        }}
                        onSearch={(e) => {
                            e.preventDefault();
                            setCurrentPage(1);
                        }}
                        searchPlaceholder={t('Search subscribers by email...')}
                        statusTabs={statusTabs}
                        activeStatusTab={selectedStatus}
                        onStatusTabChange={(value: any) => {
                            setSelectedStatus(value);
                            setCurrentPage(1);
                        }}
                        filters={filterOptions}
                        hasActiveFilters={hasActiveFilters}
                        activeFilterCount={activeFilterCount}
                        onResetFilters={handleResetFilters}
                    />
                </div>

                {/* 3. SUBSCRIBERS DATA TABLE */}
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <CrudTable
                        columns={columns}
                        actions={tableActions}
                        data={paginatedSubscribers}
                        from={from}
                        onAction={(action: string, row: any) => handleAction(action, row)}
                        sortField={sortField}
                        sortDirection={sortDirection}
                        onSort={handleSort}
                        permissions={permissions}
                        entityPermissions={{
                            view: 'view-newsletter-subscribers',
                            edit: 'manage-newsletter-subscribers',
                            delete: 'delete-newsletter-subscribers',
                        }}
                    />

                    {/* 4. PAGINATION */}
                    <Pagination
                        from={from}
                        to={to}
                        total={total}
                        links={paginationLinks}
                        entityName={t('subscribers')}
                        perPageOptions={[10, 25, 50, 100]}
                        currentPerPage={perPage.toString()}
                        onPerPageChange={(val) => {
                            setPerPage(parseInt(val, 10));
                            setCurrentPage(1);
                        }}
                        onPageChange={(url) => {
                            if (!url) return;
                            const match = url.match(/[?&]page=(\d+)/);
                            if (match && match[1]) {
                                setCurrentPage(parseInt(match[1], 10));
                            }
                        }}
                    />
                </div>
            </div>

            {/* 5. CRUD DELETE CONFIRMATION MODAL */}
            <CrudDeleteModal
                isOpen={deleteDialogOpen}
                onClose={() => {
                    setDeleteDialogOpen(false);
                    setSubscriberToDelete(null);
                }}
                onConfirm={handleDeleteConfirm}
                entityName={t('Subscriber')}
                itemName={subscriberToDelete?.email || ''}
            />
        </PageTemplate>
    );
}
