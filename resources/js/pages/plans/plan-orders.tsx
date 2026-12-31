import { PageTemplate } from '@/components/page-template';
import BadgeUI from '@/components/badge-ui';
import { CrudTable } from '@/components/CrudTable';
import { planOrdersConfig } from '@/config/crud/plan-orders';
import { useState } from 'react';
import { usePage, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Eye, Download, FileText, Check, X, LayoutGrid, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getImageUrl } from '@/utils/image-helper';
import { formatSuperadminCurrency } from '@/utils/helpers';
import { cn } from '@/lib/utils';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Pagination } from '@/components/ui/pagination';

export default function PlanOrdersPage() {
  const { t } = useTranslation();
  const { planOrders, filters: pageFilters = {}, auth, statusCounts = {} } = usePage().props as any;
  const permissions = auth?.permissions || [];
  
  const [searchTerm, setSearchTerm] = useState(pageFilters.search || '');
  const [selectedStatus, setSelectedStatus] = useState(
    pageFilters.status && pageFilters.status !== 'all' ? pageFilters.status : '_empty_'
  );
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [rejectNotes, setRejectNotes] = useState('');

  const applyFilters = (newSearch = searchTerm, newStatus = selectedStatus) => {
    const params: any = { page: 1 };
    
    if (newSearch) {
      params.search = newSearch;
    }
    
    if (newStatus !== '_empty_') {
      params.status = newStatus;
    }
    
    if (pageFilters.per_page) {
      params.per_page = pageFilters.per_page;
    }

    if (pageFilters.sort_field) {
      params.sort_field = pageFilters.sort_field;
    }

    if (pageFilters.sort_direction) {
      params.sort_direction = pageFilters.sort_direction;
    }
    
    router.get(route("plan-orders.index"), params, { preserveState: true, preserveScroll: true });
  };

  const handleAction = (action: string, item: any) => {
    if (action === 'approve') {
      router.post(route("plan-orders.approve", item.id));
    } else if (action === 'reject') {
      setSelectedOrder(item);
      setShowRejectDialog(true);
    } else if (action === 'show') {
      setSelectedOrder(item);
      setShowViewDialog(true);
    }
  };

  const handleReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedOrder) {
      router.post(route("plan-orders.reject", selectedOrder.id), { notes: rejectNotes }, {
        onSuccess: () => {
          setShowRejectDialog(false);
          setSelectedOrder(null);
          setRejectNotes('');
        }
      });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters(searchTerm, selectedStatus);
  };

  const handleStatusFilter = (value: string) => {
    setSelectedStatus(value);
    applyFilters(searchTerm, value);
  };

  const handleResetFilters = () => {
    setSelectedStatus('_empty_');
    setSearchTerm('');
    
    const params: any = {
      page: 1,
      per_page: pageFilters.per_page,
    };

    if (pageFilters.sort_field) {
      params.sort_field = pageFilters.sort_field;
    }

    if (pageFilters.sort_direction) {
      params.sort_direction = pageFilters.sort_direction;
    }

    router.get(route('plan-orders.index'), params, { preserveState: true, preserveScroll: true });
  };

  const handlePageChange = (url: string) => {
    const pageNum = new URL(url).searchParams.get('page') || '1';
    const params: any = {
      page: pageNum,
    };

    if (searchTerm) {
      params.search = searchTerm;
    }

    if (selectedStatus !== '_empty_') {
      params.status = selectedStatus;
    }

    if (pageFilters.per_page) {
      params.per_page = pageFilters.per_page;
    }

    if (pageFilters.sort_field) {
      params.sort_field = pageFilters.sort_field;
    }

    if (pageFilters.sort_direction) {
      params.sort_direction = pageFilters.sort_direction;
    }

    router.get(route('plan-orders.index'), params, { preserveState: true, preserveScroll: true });
  };

  const handleSort = (field: string) => {
    const direction = pageFilters.sort_field === field && pageFilters.sort_direction === 'asc' ? 'desc' : 'asc';

    const params: any = {
      sort_field: field,
      sort_direction: direction,
      page: 1
    };

    if (searchTerm) {
      params.search = searchTerm;
    }

    if (selectedStatus !== '_empty_') {
      params.status = selectedStatus;
    }

    if (pageFilters.per_page) {
      params.per_page = pageFilters.per_page;
    }

    router.get(route('plan-orders.index'), params, { preserveState: true, preserveScroll: true });
  };

  const hasActiveFilters = () => {
    return selectedStatus !== '_empty_' || searchTerm !== '';
  };

  const activeFilterCount = () => {
    return (selectedStatus !== '_empty_' ? 1 : 0) + (searchTerm ? 1 : 0);
  };

  const statusTabs = [
    { value: '_empty_', label: t('All'), icon: <LayoutGrid className="h-4 w-4" />, count: statusCounts.all ?? 0 },
    { value: 'pending', label: t('Pending'), icon: <Clock className="h-4 w-4" />, count: statusCounts.pending ?? 0 },
    { value: 'approved', label: t('Approved'), icon: <CheckCircle2 className="h-4 w-4" />, count: statusCounts.approved ?? 0 },
    { value: 'rejected', label: t('Rejected'), icon: <XCircle className="h-4 w-4" />, count: statusCounts.rejected ?? 0 },
  ];

  const userRole = auth?.user?.type || auth?.user?.role;
  const pageTitle = userRole === 'superadmin' ? t('Plan Orders') : t('My Plan Orders');

  const breadcrumbs = [
    { title: t('Dashboard'), href: route('dashboard') },
    { title: t('Plans'), href: route('plans.index') },
    { title: pageTitle }
  ];

  const isSuperAdmin = auth?.user?.type === 'superadmin' || auth?.user?.type === 'super admin';
  const filteredActions = (planOrdersConfig.table.actions || []).filter(action => {
    if (action.action === 'show') return true;
    if (isSuperAdmin) return true;
    if (action.action === 'approve') return permissions.includes('approve-plan-orders');
    if (action.action === 'reject') return permissions.includes('reject-plan-orders');
    return false;
  }).map(action => ({
    ...action,
    label: t(action.label)
  }));

  return (
    <PageTemplate 
      title={pageTitle} 
      description={userRole === 'superadmin' ? t('View and manage all plan orders from companies.') : t('View and manage your plan orders.')}
      url="/plan-orders"
      breadcrumbs={breadcrumbs}
      noPadding
    >
      {/* Search and filters section */}
      <div className="mb-4 rounded-lg border bg-white shadow dark:bg-gray-900">
        <SearchAndFilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          searchPlaceholder={t('Search plan orders...')}
          statusTabs={statusTabs}
          activeStatusTab={selectedStatus}
          onStatusTabChange={handleStatusFilter}
          filters={[]}
          hasActiveFilters={hasActiveFilters}
          activeFilterCount={activeFilterCount}
          onResetFilters={handleResetFilters}
        />
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden dark:bg-gray-900">
        <CrudTable
          columns={planOrdersConfig.table.columns.map(col => {
            if (col.key === 'status') {
              return {
                ...col,
                label: t(col.label),
                render: (value: string) => {
                  let badgeClass = 'bg-gray-100 text-gray-800 ring-gray-600/20 dark:bg-gray-500/15 dark:text-gray-400 dark:ring-gray-500/35';
                  if (value === 'approved') {
                    badgeClass = 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35';
                  } else if (value === 'pending') {
                    badgeClass = 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/35';
                  } else if (value === 'rejected') {
                    badgeClass = 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/35';
                  }
                  return (
                    <BadgeUI className={`${badgeClass} capitalize`}>
                      {t(value)}
                    </BadgeUI>
                  );
                }
              };
            }
            return {
              ...col,
              label: t(col.label)
            };
          })}
          actions={filteredActions}
          data={planOrders?.data || []}
          from={planOrders?.from || 1}
          onAction={handleAction}
          permissions={permissions}
          entityPermissions={planOrdersConfig.entity.permissions}
          onSort={handleSort}
          sortField={pageFilters.sort_field}
          sortDirection={pageFilters.sort_direction}
        />

        {/* Pagination section */}
        <Pagination
          from={planOrders?.from || 0}
          to={planOrders?.to || 0}
          total={planOrders?.total || 0}
          links={planOrders?.links}
          entityName={t("plan orders")}
          currentPerPage={pageFilters.per_page?.toString() || "10"}
          onPerPageChange={(value) => {
            const params: any = {
              page: 1,
              per_page: parseInt(value),
            };

            if (searchTerm) {
              params.search = searchTerm;
            }

            if (selectedStatus !== '_empty_') {
              params.status = selectedStatus;
            }

            if (pageFilters.sort_field) {
              params.sort_field = pageFilters.sort_field;
            }

            if (pageFilters.sort_direction) {
              params.sort_direction = pageFilters.sort_direction;
            }

            router.get(route('plan-orders.index'), params, { preserveState: true, preserveScroll: true });
          }}
          onPageChange={handlePageChange}
        />
      </div>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('Reject Plan Order')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleReject} className="space-y-4">
            <div>
              <Label htmlFor="notes">{t('Rejection Reason')}</Label>
              <Textarea
                id="notes"
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                placeholder={t('Enter reason for rejection (optional)...')}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setShowRejectDialog(false)}>
                {t('Cancel')}
              </Button>
              <Button type="submit" variant="destructive">
                {t('Reject Order')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('Plan Order Details')}</DialogTitle>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-muted-foreground">{t('Order Number')}</Label>
                  <p className="font-medium">{selectedOrder.order_number}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">{t('Status')}</Label>
                  <div>
                    <BadgeUI
                      className={
                        selectedOrder.status === 'approved'
                          ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35 capitalize'
                          : selectedOrder.status === 'rejected'
                            ? 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/15 dark:text-red-400 dark:ring-red-500/35 capitalize'
                            : 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/35 capitalize'
                      }
                    >
                      {t(selectedOrder.status)}
                    </BadgeUI>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">{t('User Name')}</Label>
                  <p>{selectedOrder.user?.name}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">{t('User Email')}</Label>
                  <p>{selectedOrder.user?.email}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">{t('Plan Name')}</Label>
                  <p>{selectedOrder.plan?.name}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">{t('Order Date')}</Label>
                  <p>
                    {(window as any).appSettings?.formatDateTimeSimple
                      ? (window as any).appSettings.formatDateTimeSimple(selectedOrder.ordered_at, false)
                      : ((window as any).appSettings?.formatDateTime
                          ? (window as any).appSettings.formatDateTime(selectedOrder.ordered_at, false)
                          : new Date(selectedOrder.ordered_at).toLocaleDateString([], { dateStyle: 'long' }))}
                  </p>
                </div>
              </div>

              <div className="border rounded-md overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 border-b dark:bg-gray-800 dark:border-gray-700">
                  <h4 className="text-sm font-semibold">{t('Pricing Information')}</h4>
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{t('Original Price')}</span>
                    <span>{formatSuperadminCurrency(selectedOrder.original_price)}</span>
                  </div>
                  {selectedOrder.discount_amount > 0 && (
                    <div className="flex justify-between text-sm text-red-600">
                      <span>{t('Discount')} ({selectedOrder.coupon_code})</span>
                      <span>-{formatSuperadminCurrency(selectedOrder.discount_amount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t font-bold">
                    <span>{t('Final Price')}</span>
                    <span>{formatSuperadminCurrency(selectedOrder.final_price)}</span>
                  </div>
                </div>
              </div>

              {selectedOrder.payment_method === 'bank' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <FileText className="h-4 w-4" />
                    {t('Bank Transfer Proof')}
                  </div>
                  {selectedOrder.receipt ? (
                    <div className="mt-1">
                      <a
                        href={getImageUrl('/storage/' + selectedOrder.receipt)}
                        download={`receipt_${selectedOrder.order_number}`}
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold hover:underline transition-all"
                      >
                        <Download className="h-4 w-4" />
                        {t('Download Receipt')}
                      </a>
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground italic">
                      {t('No receipt uploaded (likely $0 amount)')}
                    </div>
                  )}
                </div>
              )}

              {selectedOrder.notes && (
                <div className="space-y-1">
                  <Label className="text-muted-foreground">{t('Notes/Reason')}</Label>
                  <div className="p-3 bg-gray-50 rounded-md text-sm italic dark:bg-gray-800">
                    {selectedOrder.notes}
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:justify-end mt-4">
            {selectedOrder?.status === 'pending' && (isSuperAdmin || permissions.includes('approve-plan-orders')) && (
              <Button
                variant="default"
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={() => {
                  setShowViewDialog(false);
                  handleAction('approve', selectedOrder);
                }}
              >
                <Check className="h-4 w-4 mr-1.5" />
                {t('Approve')}
              </Button>
            )}
            {selectedOrder?.status === 'pending' && (isSuperAdmin || permissions.includes('reject-plan-orders')) && (
              <Button
                variant="destructive"
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={() => {
                  setShowViewDialog(false);
                  handleAction('reject', selectedOrder);
                }}
              >
                <X className="h-4 w-4 mr-1.5" />
                {t('Reject')}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageTemplate>
  );
}