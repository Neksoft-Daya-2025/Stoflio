// pages/plans/plan-request.tsx
import { CrudTable } from '@/components/CrudTable';
import { toast } from '@/components/custom-toast';
import { PageTemplate } from '@/components/page-template';
import { Pagination } from '@/components/ui/pagination';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { router, usePage } from '@inertiajs/react';
import { CheckCircle2, Clock, LayoutGrid, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import RandomBadgeUI from '@/components/random-badge-ui';
import { getImageUrl } from '@/utils/image-helper';
import { formatSuperadminCurrency } from '@/utils/helpers';

export default function PlanRequestsPage() {
    const { t } = useTranslation();
    const { planRequests, filters: pageFilters = {}, auth, globalSettings, statusCounts = {} } = usePage().props as any;
    const permissions = auth?.permissions || [];

    // State
    const [searchTerm, setSearchTerm] = useState(pageFilters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(pageFilters.status || '_empty_');

    // Check if any filters are active
    const hasActiveFilters = () => {
        return selectedStatus !== '_empty_' || searchTerm !== '';
    };

    // Count active filters
    const activeFilterCount = () => {
        return (selectedStatus !== '_empty_' ? 1 : 0) + (searchTerm !== '' ? 1 : 0);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const applyFilters = () => {
        const params: any = { page: 1 };
        if (searchTerm) params.search = searchTerm;
        if (selectedStatus !== '_empty_') params.status = selectedStatus;
        if (pageFilters.per_page) params.per_page = pageFilters.per_page;
        if (pageFilters.sort_field) params.sort_field = pageFilters.sort_field;
        if (pageFilters.sort_direction) params.sort_direction = pageFilters.sort_direction;
        router.get(route('plan-requests.index'), params, { preserveState: true, preserveScroll: true });
    };

    const handleSort = (field: string) => {
        const direction = pageFilters.sort_field === field && pageFilters.sort_direction === 'asc' ? 'desc' : 'asc';
        const params: any = { sort_field: field, sort_direction: direction, page: 1 };
        if (searchTerm) params.search = searchTerm;
        if (selectedStatus !== '_empty_') params.status = selectedStatus;
        if (pageFilters.per_page) params.per_page = pageFilters.per_page;
        router.get(route('plan-requests.index'), params, { preserveState: true, preserveScroll: true });
    };

    const handlePageChange = (url: string) => {
        const pageNum = new URL(url).searchParams.get('page') || '1';
        const params: any = { page: pageNum };
        if (searchTerm) params.search = searchTerm;
        if (selectedStatus !== '_empty_') params.status = selectedStatus;
        if (pageFilters.per_page) params.per_page = pageFilters.per_page;
        if (pageFilters.sort_field) params.sort_field = pageFilters.sort_field;
        if (pageFilters.sort_direction) params.sort_direction = pageFilters.sort_direction;
        router.get(route('plan-requests.index'), params, { preserveState: true, preserveScroll: true });
    };

    const handleAction = (action: string, item: any) => {
        if (action === 'approve') {
            if (!globalSettings?.is_demo) {
                toast.loading(t('Approving plan request...'));
            }

            router.post(
                route('plan-requests.approve', item.id),
                {},
                {
                    onSuccess: (page) => {
                        if (!globalSettings?.is_demo) {
                            toast.dismiss();
                        }
                        if (page.props.flash?.success) {
                            toast.success(t(page.props.flash.success));
                        } else if (page.props.flash?.error) {
                            toast.error(t(page.props.flash.error));
                        }
                    },
                    onError: (errors) => {
                        if (!globalSettings?.is_demo) {
                            toast.dismiss();
                        }
                        if (typeof errors === 'string') {
                            toast.error(t(errors));
                        } else {
                            toast.error(t('Failed to approve plan request: {{errors}}', { errors: Object.values(errors).join(', ') }));
                        }
                    },
                },
            );
        } else if (action === 'reject') {
            if (!globalSettings?.is_demo) {
                toast.loading(t('Rejecting plan request...'));
            }

            router.post(
                route('plan-requests.reject', item.id),
                {},
                {
                    onSuccess: (page) => {
                        if (!globalSettings?.is_demo) {
                            toast.dismiss();
                        }
                        if (page.props.flash?.success) {
                            toast.success(t(page.props.flash.success));
                        } else if (page.props.flash?.error) {
                            toast.error(t(page.props.flash.error));
                        }
                    },
                    onError: (errors) => {
                        if (!globalSettings?.is_demo) {
                            toast.dismiss();
                        }
                        if (typeof errors === 'string') {
                            toast.error(t(errors));
                        } else {
                            toast.error(t('Failed to reject plan request: {{errors}}', { errors: Object.values(errors).join(', ') }));
                        }
                    },
                },
            );
        }
    };

    const handleResetFilters = () => {
        router.get(route('plan-requests.index'));
    };

    const [pageInitialState, setPageInitialState] = useState(true);

    useEffect(() => {
        if (!pageInitialState) applyFilters();
        setPageInitialState(false);
    }, [selectedStatus]);

    const userRole = auth?.user?.type || auth?.user?.role;
    const pageTitle = userRole === 'superadmin' ? t('Plan Requests') : t('My Plan Requests');

    const breadcrumbs = [
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Plans'), href: route('plans.index') },
        { title: pageTitle },
    ];

    // Define table columns
    const columns = [
        {
            key: 'user.name',
            label: t('Company'),
            render: (_: any, row: any) => {
                const companyName = row.user?.name || '-';
                const initials = (companyName.charAt(0) || 'C').toUpperCase();
                const avatarSrc = row.user?.avatar ? getImageUrl(row.user.avatar) : getImageUrl('/storage/media/avatars/avatar.png');

                return (
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 shrink-0 border border-zinc-200 dark:border-zinc-800">
                            <AvatarImage src={avatarSrc} alt={companyName} className="object-cover" />
                            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">{initials}</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="font-medium text-zinc-900 dark:text-white">{companyName}</div>
                            <div className="text-muted-foreground text-xs">{row.user?.email || ''}</div>
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'plan.name',
            label: t('Plan'),
            render: (_: any, row: any) => {
                const planName = row.plan?.name;
                if (!planName) return '-';
                return <RandomBadgeUI name={planName} className="capitalize" />;
            },
        },
        {
            key: 'plan.price',
            label: t('Price'),
            sortable: true,
            render: (_: any, row: any) => {
                const duration = row.plan?.duration || row.duration;
                const isYearly = duration === 'yearly';
                const price = isYearly && row.plan?.yearly_price !== null && row.plan?.yearly_price !== undefined
                    ? row.plan.yearly_price
                    : (row.plan?.price ?? 0);
                return formatSuperadminCurrency(parseFloat(price));
            },
        },
        {
            key: 'plan.duration',
            label: t('Duration'),
            render: (_: any, row: any) => {
                const duration = row.plan?.duration || row.duration;
                if (!duration) return '-';
                return duration === 'monthly' ? t('Monthly') : t('Yearly');
            },
        },
        {
            key: 'status',
            label: t('Status'),
            render: (value: any) => {
                const statusColors: Record<string, string> = {
                    pending: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
                    approved: 'bg-green-50 text-green-700 ring-green-600/20',
                    rejected: 'bg-red-50 text-red-700 ring-red-600/20',
                };
                return (
                    <span
                        className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium capitalize ring-1 ring-inset ${statusColors[value] || 'bg-gray-50 text-gray-700 ring-gray-600/20'}`}
                    >
                        {t(value)}
                    </span>
                );
            },
        },
        {
            key: 'created_at',
            label: t('Request Date'),
            sortable: true,
            type: 'date',
        },
    ];

    // Define table actions - only visible to super admin
    const isSuperAdmin = auth?.user?.type === 'superadmin' || auth?.user?.type === 'super admin' || userRole === 'superadmin';
    const actions = isSuperAdmin
        ? [
              {
                  label: t('Approve'),
                  icon: 'Check',
                  action: 'approve',
                  className: 'text-green-500',
                  requiredPermission: 'approve-plan-requests',
                  condition: (row: any) => row.status === 'pending',
              },
              {
                  label: t('Reject'),
                  icon: 'X',
                  action: 'reject',
                  className: 'text-red-500',
                  requiredPermission: 'reject-plan-requests',
                  condition: (row: any) => row.status === 'pending',
              },
          ]
        : [];

    // Prepare status options for filter
    const statusTabs = [
        { value: '_empty_', label: t('All'), icon: <LayoutGrid className="h-4 w-4" />, count: statusCounts.all ?? 0 },
        { value: 'pending', label: t('Pending'), icon: <Clock className="h-4 w-4" />, count: statusCounts.pending ?? 0 },
        { value: 'approved', label: t('Approved'), icon: <CheckCircle2 className="h-4 w-4" />, count: statusCounts.approved ?? 0 },
        { value: 'rejected', label: t('Rejected'), icon: <XCircle className="h-4 w-4" />, count: statusCounts.rejected ?? 0 },
    ];

    return (
        <PageTemplate
            title={pageTitle}
            url="/plan-requests"
            description={isSuperAdmin ? t('View and manage all plan requests from companies.') : t('View and manage your plan requests.')}
            breadcrumbs={breadcrumbs}
            noPadding
        >
            {/* Search and filters section */}
            <div className="mb-4 rounded-lg border bg-white shadow dark:bg-gray-900">
                <SearchAndFilterBar
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onSearch={handleSearch}
                    searchPlaceholder={t('Search plan requests...')}
                    statusTabs={statusTabs}
                    activeStatusTab={selectedStatus}
                    onStatusTabChange={setSelectedStatus}
                    filters={[]}
                    hasActiveFilters={hasActiveFilters}
                    activeFilterCount={activeFilterCount}
                    onResetFilters={handleResetFilters}
                />
            </div>

            {/* Content section */}
            <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-900">
                <CrudTable
                    columns={columns}
                    actions={actions}
                    data={planRequests?.data || []}
                    from={planRequests?.from || 1}
                    onAction={handleAction}
                    sortField={pageFilters.sort_field}
                    sortDirection={pageFilters.sort_direction}
                    onSort={handleSort}
                    permissions={permissions}
                />

                {/* Pagination section */}
                <Pagination
                    from={planRequests?.from || 0}
                    to={planRequests?.to || 0}
                    total={planRequests?.total || 0}
                    links={planRequests?.links}
                    entityName={t('plan requests')}
                    onPageChange={handlePageChange}
                    currentPerPage={pageFilters.per_page?.toString() || '10'}
                    onPerPageChange={(value) => {
                        const params: any = { page: 1, per_page: parseInt(value) };
                        if (searchTerm) params.search = searchTerm;
                        if (selectedStatus !== '_empty_') params.status = selectedStatus;
                        if (pageFilters.sort_field) params.sort_field = pageFilters.sort_field;
                        if (pageFilters.sort_direction) params.sort_direction = pageFilters.sort_direction;
                        router.get(route('plan-requests.index'), params, { preserveState: true, preserveScroll: true });
                    }}
                />
            </div>
        </PageTemplate>
    );
}
