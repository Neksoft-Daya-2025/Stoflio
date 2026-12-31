import { useState } from 'react';
import { PageTemplate } from '@/components/page-template';
import { usePage, router } from '@inertiajs/react';
import { CrudTable } from '@/components/CrudTable';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { toast } from '@/components/custom-toast';
import { useTranslation } from 'react-i18next';
import { Pagination } from '@/components/ui/pagination';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
    ArrowLeft,
    User,
    Mail,
    Building,
    Globe,
    Clock,
    Monitor,
    Settings,
    Smartphone,
    Wifi,
    MapPin,
    Calendar,
    History,
    Shield,
} from 'lucide-react';
import BadgeUI from '@/components/badge-ui';
import { TableAction, TableColumn } from '@/types/crud';
import { getImageUrl } from '@/utils/image-helper';

export default function LoginHistory() {
    const { t } = useTranslation();
    const { auth, loginHistory, filters: pageFilters = {}, globalSettings } = usePage().props as any;
    const permissions = auth?.permissions || [];
    const defaultAvatar = getImageUrl('/storage/media/avatars/avatar.png');

    // State
    const [searchTerm, setSearchTerm] = useState(pageFilters.search || '');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<any>(null);

    // Filter helpers
    const hasActiveFilters = () => {
        return searchTerm.trim() !== '';
    };

    const activeFilterCount = () => {
        return searchTerm.trim() !== '' ? 1 : 0;
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters();
    };

    const applyFilters = (newSearch = searchTerm) => {
        router.get(
            route('login-history.index'),
            {
                page: 1,
                search: newSearch || undefined,
                sort_field: pageFilters.sort_field,
                sort_direction: pageFilters.sort_direction,
                per_page: pageFilters.per_page,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleSort = (field: string) => {
        const direction = pageFilters.sort_field === field && pageFilters.sort_direction === 'asc' ? 'desc' : 'asc';

        router.get(
            route('login-history.index'),
            {
                sort_field: field,
                sort_direction: direction,
                page: 1,
                search: searchTerm || undefined,
                per_page: pageFilters.per_page,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleAction = (action: string, item: any) => {
        setCurrentItem(item);

        switch (action) {
            case 'view':
                setIsViewModalOpen(true);
                break;
            case 'delete':
                setIsDeleteModalOpen(true);
                break;
        }
    };

    const handleDeleteConfirm = () => {
        if (!currentItem) return;

        if (!globalSettings?.is_demo) {
            toast.loading(t('Deleting login history...'));
        }

        router.delete(route('login-history.destroy', currentItem.id), {
            onSuccess: (page: any) => {
                setIsDeleteModalOpen(false);
                if (!globalSettings?.is_demo) {
                    toast.dismiss();
                }
                if (page.props?.flash?.success) {
                    toast.success(t(page.props.flash.success));
                } else if (page.props?.flash?.error) {
                    toast.error(t(page.props.flash.error));
                } else {
                    toast.success(t('Login history deleted successfully.'));
                }
                setCurrentItem(null);
            },
            onError: (errors: any) => {
                if (!globalSettings?.is_demo) {
                    toast.dismiss();
                }
                if (typeof errors === 'string') {
                    toast.error(t(errors));
                } else {
                    toast.error(t('Failed to delete login history: {{errors}}', { errors: Object.values(errors).join(', ') }));
                }
            },
        });
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        router.get(
            route('login-history.index'),
            {
                page: 1,
                per_page: pageFilters.per_page,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const formatDateTime = (dateString?: string) => {
        if (!dateString) return '-';
        if ((window as any).appSettings?.formatDateTimeSimple) {
            return (window as any).appSettings.formatDateTimeSimple(dateString, true);
        }
        if ((window as any).appSettings?.formatDateTime) {
            return (window as any).appSettings.formatDateTime(dateString, true);
        }
        return new Date(dateString).toLocaleString();
    };

    const breadcrumbs = [
        { title: t('Dashboard'), href: route('dashboard') },
        ...(auth?.user?.type === 'superadmin'
            ? [{ title: t('Companies'), href: route('companies.index') }]
            : [{ title: t('Users'), href: route('users.index') }]),
        { title: t('Login History') },
    ];

    // Define table columns
    const columns: TableColumn[] = [
        {
            key: 'user',
            label: t('User'),
            sortable: false,
            render: (_: any, row: any) => {
                const avatarSrc = row.user?.avatar ? getImageUrl(row.user.avatar) : defaultAvatar;
                return (
                    <div className="flex items-center gap-3">
                        <img
                            src={avatarSrc}
                            alt={row.user?.name || ''}
                            className="h-10 w-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                            onError={(e) => {
                                const target = e.currentTarget as HTMLImageElement;
                                if (target.src !== defaultAvatar) {
                                    target.src = defaultAvatar;
                                }
                            }}
                        />
                        <div className="min-w-0">
                            <div className="font-semibold text-zinc-900 dark:text-white truncate">
                                {row.user?.name || '-'}
                            </div>
                            <div className="text-xs text-muted-foreground truncate">
                                {row.user?.email || ''}
                            </div>
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'user.type',
            label: t('User Type'),
            sortable: false,
            render: (_: any, row: any) => {
                const userType = row.user?.type || 'user';
                const formattedType = userType.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());

                let badgeClass = 'bg-zinc-50 text-zinc-700 ring-zinc-600/20 dark:bg-zinc-800 dark:text-zinc-300';
                if (userType === 'superadmin') {
                    badgeClass = 'bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/30 dark:text-purple-400';
                } else if (userType === 'company') {
                    badgeClass = 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/30 dark:text-blue-400';
                }

                return <BadgeUI className={badgeClass}>{formattedType}</BadgeUI>;
            },
        },
        {
            key: 'ip',
            label: t('IP Address'),
            sortable: true,
            render: (value: string) => (
                <div className="flex items-center gap-1.5 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                    <Globe className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <span>{value || '-'}</span>
                </div>
            ),
        },
        {
            key: 'date',
            label: t('Login Date'),
            sortable: true,
            render: (value: string) => (
                <div className="flex items-center gap-1.5 text-sm text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                    <Calendar className="text-muted-foreground h-4 w-4 shrink-0" />
                    <span>{formatDateTime(value)}</span>
                </div>
            ),
        },
        {
            key: 'Details',
            label: t('Device / Browser'),
            sortable: false,
            render: (value: string) => {
                try {
                    const details = JSON.parse(value || '{}');
                    return (
                        <div className="text-xs">
                            <div className="font-medium text-zinc-900 dark:text-white">
                                {details.browser_name || '-'}
                            </div>
                            <div className="text-muted-foreground">
                                {details.os_name || '-'} {details.device_type ? `(${details.device_type})` : ''}
                            </div>
                        </div>
                    );
                } catch {
                    return <span className="text-xs text-muted-foreground">-</span>;
                }
            },
        },
    ];

    // Table actions definition
    const tableActions: TableAction[] = [
        {
            action: 'view',
            label: t('View'),
            icon: 'Eye',
            requiredPermission: 'show-login-history',
        },
        {
            action: 'delete',
            label: t('Delete'),
            icon: 'Trash2',
            requiredPermission: 'delete-login-history',
        },
    ];

    const parsedDetails = (() => {
        try {
            return JSON.parse(currentItem?.Details || '{}');
        } catch {
            return {};
        }
    })();

    return (
        <PageTemplate
            title={t('Login History')}
            url="/login-history"
            breadcrumbs={breadcrumbs}
            description={t('Track and monitor user login history, IP addresses, and device sessions.')}
            actions={[
                {
                    label: t('Back'),
                    icon: <ArrowLeft className="h-4 w-4 rtl:rotate-180" />,
                    variant: 'outline',
                    onClick: () => router.visit(auth?.user?.type === 'superadmin' ? route('companies.index') : route('users.index')),
                },
            ]}
        >
            <div className="space-y-4 sm:space-y-6">
                {/* Search & Filter Bar */}
                <div className="mb-4 rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <SearchAndFilterBar
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
                        onSearch={handleSearch}
                        searchPlaceholder={t('Search by user name, email, or IP address...')}
                        hasActiveFilters={hasActiveFilters}
                        activeFilterCount={activeFilterCount}
                        onResetFilters={handleResetFilters}
                    />
                </div>

                {/* CrudTable & Pagination Container */}
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <CrudTable
                        columns={columns}
                        actions={tableActions}
                        data={loginHistory?.data || []}
                        from={loginHistory?.from || 1}
                        onAction={handleAction}
                        sortField={pageFilters.sort_field || 'date'}
                        sortDirection={pageFilters.sort_direction || 'desc'}
                        onSort={handleSort}
                        permissions={permissions}
                        entityPermissions={{
                            view: 'show-login-history',
                            delete: 'delete-login-history',
                            edit: '',
                        }}
                    />

                    <Pagination
                        from={loginHistory?.from || 0}
                        to={loginHistory?.to || 0}
                        total={loginHistory?.total || 0}
                        links={loginHistory?.links || []}
                        entityName={t('login records')}
                        perPageOptions={[10, 25, 50, 100]}
                        currentPerPage={pageFilters.per_page?.toString() || '10'}
                        onPerPageChange={(value) => {
                            router.get(
                                route('login-history.index'),
                                {
                                    page: 1,
                                    per_page: parseInt(value, 10),
                                    search: searchTerm || undefined,
                                    sort_field: pageFilters.sort_field,
                                    sort_direction: pageFilters.sort_direction,
                                },
                                { preserveState: true, preserveScroll: true },
                            );
                        }}
                        onPageChange={(url) => {
                            if (url) {
                                router.get(url, {}, { preserveState: true, preserveScroll: true });
                            }
                        }}
                    />
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            <CrudDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteConfirm}
                itemName={currentItem?.user?.name || t('this record')}
                entityName={t('Login History')}
            />

            {/* View Details Modal */}
            <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto p-0 sm:p-0 gap-0" onOpenAutoFocus={(e) => e.preventDefault()}>
                    <DialogHeader className="px-6 pt-6 pb-4 border-b">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg">
                                <History className="h-5 w-5 text-primary" />
                            </div>
                            <DialogTitle className="text-xl font-semibold">{t('Login Details')}</DialogTitle>
                        </div>
                    </DialogHeader>

                    <div className="px-6 py-5 pb-6 space-y-6">
                        {/* User Header with Avatar */}
                        <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800">
                            <img
                                src={currentItem?.user?.avatar ? getImageUrl(currentItem.user.avatar) : defaultAvatar}
                                alt={currentItem?.user?.name || ''}
                                className="h-12 w-12 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                                onError={(e) => {
                                    const target = e.currentTarget as HTMLImageElement;
                                    if (target.src !== defaultAvatar) {
                                        target.src = defaultAvatar;
                                    }
                                }}
                            />
                            <div className="min-w-0 flex-1">
                                <div className="text-base font-semibold text-foreground truncate">
                                    {currentItem?.user?.name || '-'}
                                </div>
                                <div className="text-xs text-muted-foreground truncate">
                                    {currentItem?.user?.email || '-'}
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">
                            {/* User Name */}
                            <div className="flex items-start gap-3">
                                <User className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                <div>
                                    <div className="text-xs text-muted-foreground font-medium">{t('User Name')}</div>
                                    <div className="text-sm font-semibold text-foreground">{currentItem?.user?.name || '-'}</div>
                                </div>
                            </div>

                            {/* Email */}
                            <div className="flex items-start gap-3">
                                <Mail className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                <div>
                                    <div className="text-xs text-muted-foreground font-medium">{t('Email')}</div>
                                    <div className="text-sm font-semibold text-foreground">{currentItem?.user?.email || '-'}</div>
                                </div>
                            </div>

                            {/* User Type */}
                            <div className="flex items-start gap-3">
                                <Shield className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                <div>
                                    <div className="text-xs text-muted-foreground font-medium">{t('User Type')}</div>
                                    <div className="text-sm font-semibold text-foreground capitalize">
                                        {currentItem?.user?.type ? currentItem.user.type.replace(/_/g, ' ') : '-'}
                                    </div>
                                </div>
                            </div>

                            {/* IP Address */}
                            <div className="flex items-start gap-3">
                                <Globe className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                <div>
                                    <div className="text-xs text-muted-foreground font-medium">{t('IP Address')}</div>
                                    <div className="text-sm font-mono font-medium text-foreground">{currentItem?.ip || '-'}</div>
                                </div>
                            </div>

                            {/* Login Time */}
                            <div className="flex items-start gap-3">
                                <Clock className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                <div>
                                    <div className="text-xs text-muted-foreground font-medium">{t('Login Time')}</div>
                                    <div className="text-sm font-medium text-foreground">
                                        {formatDateTime(currentItem?.date)}
                                    </div>
                                </div>
                            </div>

                            {/* Device Type */}
                            {parsedDetails.device_type && (
                                <div className="flex items-start gap-3">
                                    <Smartphone className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                    <div>
                                        <div className="text-xs text-muted-foreground font-medium">{t('Device Type')}</div>
                                        <div className="text-sm font-medium text-foreground capitalize">{parsedDetails.device_type}</div>
                                    </div>
                                </div>
                            )}

                            {/* Browser */}
                            {parsedDetails.browser_name && (
                                <div className="flex items-start gap-3">
                                    <Monitor className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                    <div>
                                        <div className="text-xs text-muted-foreground font-medium">{t('Browser')}</div>
                                        <div className="text-sm font-medium text-foreground">{parsedDetails.browser_name}</div>
                                    </div>
                                </div>
                            )}

                            {/* Operating System */}
                            {parsedDetails.os_name && (
                                <div className="flex items-start gap-3">
                                    <Settings className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                    <div>
                                        <div className="text-xs text-muted-foreground font-medium">{t('Operating System')}</div>
                                        <div className="text-sm font-medium text-foreground">{parsedDetails.os_name}</div>
                                    </div>
                                </div>
                            )}

                            {/* Country & City */}
                            {(parsedDetails.country || parsedDetails.city) && (
                                <div className="flex items-start gap-3">
                                    <MapPin className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                    <div>
                                        <div className="text-xs text-muted-foreground font-medium">{t('Location')}</div>
                                        <div className="text-sm font-medium text-foreground">
                                            {[parsedDetails.city, parsedDetails.country].filter(Boolean).join(', ') || '-'}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Timezone */}
                            {parsedDetails.timezone && (
                                <div className="flex items-start gap-3">
                                    <Clock className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                    <div>
                                        <div className="text-xs text-muted-foreground font-medium">{t('Timezone')}</div>
                                        <div className="text-sm font-medium text-foreground">{parsedDetails.timezone}</div>
                                    </div>
                                </div>
                            )}

                            {/* ISP / Network */}
                            {(parsedDetails.isp || parsedDetails.org) && (
                                <div className="flex items-start gap-3">
                                    <Wifi className="h-4 w-4 text-muted-foreground mt-1 shrink-0" />
                                    <div>
                                        <div className="text-xs text-muted-foreground font-medium">{t('ISP / Network')}</div>
                                        <div className="text-sm font-medium text-foreground">{parsedDetails.isp || parsedDetails.org}</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </PageTemplate>
    );
}
