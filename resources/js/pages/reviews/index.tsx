import React, { useState, useMemo, useEffect } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
  Download,
  Star,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  MessageSquare,
  Clock,
  Sparkles,
  Package,
  Calendar,
  MessageCircle,
  Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import BadgeUI from '@/components/badge-ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { Permission } from '@/components/Permission';
import { usePermissions } from '@/hooks/usePermissions';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { CrudTable } from '@/components/CrudTable';
import { Pagination } from '@/components/ui/pagination';
import { TableColumn, TableAction } from '@/types/crud';

interface Review {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_avatar?: string;
  product_name: string;
  product_image: string;
  rating: number;
  title: string;
  content: string;
  status: string;
  created_at: string;
  store_response?: string;
}

interface Stats {
  total_reviews: number;
  average_rating: number;
  pending_reviews: number;
  response_rate: number;
}

export default function Reviews() {
  const { t } = useTranslation();
  const { props } = usePage();
  const { reviews = [], stats } = props as unknown as { reviews: Review[]; stats: Stats };
  const { hasPermission, permissions } = usePermissions();

  // State Management
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedRating, setSelectedRating] = useState<string>('_empty_');
  const [currentView, setCurrentView] = useState<string>('grid');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);

  // Modal State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState<Review | null>(null);

  // Header Actions
  const pageActions = [];
  if (hasPermission('view-reviews')) {
    pageActions.push({
      label: t('Export CSV'),
      icon: <Download className="h-4 w-4" />,
      variant: 'outline' as const,
      onClick: () => window.open(route('reviews.export'), '_blank'),
    });
  }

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

  // Live filter counts
  const statusCounts = useMemo(() => {
    return {
      all: reviews.length,
      approved: reviews.filter((r) => r.status === 'Approved').length,
      pending: reviews.filter((r) => r.status === 'Pending').length,
    };
  }, [reviews]);

  // Status Tabs - clean icons inheriting action/tab state
  const statusTabs = [
    {
      value: 'all',
      label: t('All Reviews'),
      icon: <Sparkles className="h-4 w-4" />,
      count: statusCounts.all,
    },
    {
      value: 'Approved',
      label: t('Approved'),
      icon: <CheckCircle className="h-4 w-4" />,
      count: statusCounts.approved,
    },
    {
      value: 'Pending',
      label: t('Pending'),
      icon: <Clock className="h-4 w-4" />,
      count: statusCounts.pending,
    },
  ];

  // Rating Filter Options
  const ratingOptions = [
    { value: '_empty_', label: t('All Ratings') },
    { value: '5', label: t('5 Stars') },
    { value: '4', label: t('4 Stars') },
    { value: '3', label: t('3 Stars') },
    { value: '2', label: t('2 Stars') },
    { value: '1', label: t('1 Star') },
  ];

  // Filtering Logic
  const filteredReviews = useMemo(() => {
    let result = [...reviews];

    // Search filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(
        (r) =>
          r.customer_name?.toLowerCase().includes(q) ||
          r.customer_email?.toLowerCase().includes(q) ||
          r.product_name?.toLowerCase().includes(q) ||
          r.title?.toLowerCase().includes(q) ||
          r.content?.toLowerCase().includes(q)
      );
    }

    // Status filter
    if (selectedStatus !== 'all') {
      result = result.filter((r) => r.status === selectedStatus);
    }

    // Rating filter
    if (selectedRating && selectedRating !== '_empty_' && selectedRating !== 'all') {
      result = result.filter((r) => r.rating === parseInt(selectedRating, 10));
    }

    return result;
  }, [reviews, searchTerm, selectedStatus, selectedRating]);

  // Reset pagination on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedStatus, selectedRating]);

  // Pagination calculation
  const total = filteredReviews.length;
  const totalPages = Math.ceil(total / perPage) || 1;
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);
  const from = total > 0 ? (safeCurrentPage - 1) * perPage + 1 : 0;
  const to = Math.min(safeCurrentPage * perPage, total);
  const paginatedReviews = filteredReviews.slice((safeCurrentPage - 1) * perPage, safeCurrentPage * perPage);

  // Pagination links
  const paginationLinks = useMemo(() => {
    const links: any[] = [];
    links.push({
      url: safeCurrentPage > 1 ? `?page=${safeCurrentPage - 1}` : null,
      label: '&laquo; ' + t('Previous'),
      active: false,
    });

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= safeCurrentPage - 1 && i <= safeCurrentPage + 1)) {
        links.push({
          url: `?page=${i}`,
          label: i.toString(),
          active: i === safeCurrentPage,
        });
      } else if (
        (i === safeCurrentPage - 2 && i > 1) ||
        (i === safeCurrentPage + 2 && i < totalPages)
      ) {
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

  // Filter Helpers
  const hasActiveFilters = () => {
    return (
      searchTerm !== '' ||
      selectedStatus !== 'all' ||
      (selectedRating !== '_empty_' && selectedRating !== 'all' && selectedRating !== '')
    );
  };

  const activeFilterCount = () => {
    return (
      (searchTerm ? 1 : 0) +
      (selectedStatus !== 'all' ? 1 : 0) +
      (selectedRating && selectedRating !== '_empty_' && selectedRating !== 'all' ? 1 : 0)
    );
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedRating('_empty_');
    setCurrentPage(1);
  };

  // Moderate Handlers
  const handleApprove = (id: number) => {
    router.post(route('reviews.approve', id), {}, { preserveScroll: true });
  };

  const handleReject = (id: number) => {
    router.post(route('reviews.reject', id), {}, { preserveScroll: true });
  };

  const handleDelete = () => {
    if (reviewToDelete) {
      router.delete(route('reviews.destroy', reviewToDelete.id), {
        preserveScroll: true,
        onSuccess: () => {
          setDeleteDialogOpen(false);
          setReviewToDelete(null);
        },
      });
    }
  };

  // Star Rating Renderer
  const renderStars = (rating: number, size = 'h-4 w-4') => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${size} ${
              star <= rating
                ? 'fill-amber-400 text-amber-400 drop-shadow-xs'
                : 'fill-zinc-200 text-zinc-300 dark:fill-zinc-800 dark:text-zinc-700'
            }`}
          />
        ))}
      </div>
    );
  };

  // BadgeUI Status Helper - clean without internal icons
  const renderStatusBadge = (status: string) => {
    const isApproved = status === 'Approved';
    return (
      <BadgeUI
        className={
          isApproved
            ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 font-medium text-xs'
            : 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400 font-medium text-xs'
        }
      >
        {isApproved ? t('Approved') : t('Pending')}
      </BadgeUI>
    );
  };

  // CrudTable Columns Configuration
  const columns: TableColumn[] = [
    {
      key: 'customer',
      label: t('Customer'),
      sortable: false,
      render: (_: any, row: Review) => {
        const initials = row.customer_name
          ? row.customer_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
          : 'U';
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 shrink-0 border border-zinc-200 dark:border-zinc-800">
              <AvatarImage
                src={row.customer_avatar ? getImageUrl(row.customer_avatar) : getImageUrl('/storage/media/avatars/avatar.png')}
                alt={row.customer_name}
                className="object-cover"
              />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-sm text-zinc-900 dark:text-white truncate max-w-[180px]">
                {row.customer_name}
              </span>
              <span className="text-xs text-muted-foreground truncate max-w-[180px]">
                {row.customer_email || t('No email')}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      key: 'product',
      label: t('Product'),
      sortable: false,
      render: (_: any, row: Review) => (
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800 shrink-0">
            <img
              src={row.product_image ? getImageUrl(row.product_image) : getImageUrl('/storage/media/product/product.png')}
              alt={row.product_name}
              className="h-full w-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                const fallback = getImageUrl('/storage/media/product/product.png');
                if (target.src !== fallback) {
                  target.src = fallback;
                }
              }}
            />
          </div>
          <span className="font-medium text-sm text-zinc-900 dark:text-white truncate max-w-[180px]">
            {row.product_name}
          </span>
        </div>
      ),
    },
    {
      key: 'rating',
      label: t('Rating'),
      sortable: false,
      render: (_: any, row: Review) => (
        <div className="flex items-center gap-1.5">
          {renderStars(row.rating, 'h-3.5 w-3.5')}
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            ({row.rating}/5)
          </span>
        </div>
      ),
    },
    {
      key: 'review',
      label: t('Review'),
      sortable: false,
      render: (_: any, row: Review) => (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent
            side="top"
            className="!bg-white dark:!bg-zinc-900 !text-zinc-900 dark:!text-zinc-100 border border-zinc-200 dark:border-zinc-800 shadow-xl max-w-xs sm:max-w-sm p-3.5 space-y-2 text-start rtl:text-right ltr:text-left rounded-xl [&>svg]:hidden [&>span]:hidden"
            dir="auto"
          >
            {row.title && (
              <p className="font-semibold text-xs text-zinc-900 dark:text-white leading-snug border-b border-zinc-100 dark:border-zinc-800 pb-1.5 text-start rtl:text-right ltr:text-left">
                {row.title}
              </p>
            )}
            <p className="text-xs text-zinc-600 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed text-start rtl:text-right ltr:text-left">
              {row.content}
            </p>
          </TooltipContent>
        </Tooltip>
      ),
    },
    {
      key: 'status',
      label: t('Status'),
      sortable: false,
      render: (_: any, row: Review) => renderStatusBadge(row.status),
    },
    {
      key: 'created_at',
      label: t('Date'),
      sortable: false,
      type: 'date',
    },
  ];

  // CrudTable Actions in exact order: (approve, reject, view, edit, delete)
  const tableActions: TableAction[] = [
    {
      label: t('Approve'),
      icon: 'CheckCircle',
      action: 'approve',
      permission: 'approve-reviews',
      condition: (row: any) => row.status !== 'Approved',
    },
    {
      label: t('Reject'),
      icon: 'XCircle',
      action: 'reject',
      permission: 'approve-reviews',
      condition: (row: any) => row.status !== 'Approved',
    },
    {
      label: t('View'),
      icon: 'Eye',
      action: 'view',
      permission: 'view-reviews',
    },
    {
      label: t('Edit'),
      icon: 'Edit',
      action: 'edit',
      permission: 'edit-reviews',
    },
    {
      label: t('Delete'),
      icon: 'Trash2',
      action: 'delete',
      permission: 'delete-reviews',
    },
  ];

  const handleTableAction = (action: string, row: Review) => {
    if (action === 'approve') {
      handleApprove(row.id);
    } else if (action === 'reject') {
      handleReject(row.id);
    } else if (action === 'view') {
      router.visit(route('reviews.show', row.id));
    } else if (action === 'edit') {
      router.visit(route('reviews.edit', row.id));
    } else if (action === 'delete') {
      setReviewToDelete(row);
      setDeleteDialogOpen(true);
    }
  };

  return (
    <PageTemplate
      title={t('Rating & Reviews')}
      url="/reviews"
      actions={pageActions}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Rating & Reviews') },
      ]}
      description={t('Monitor customer feedback, approve ratings, and manage official store responses.')}
    >
      <div className="space-y-3.5 sm:space-y-4 w-full">
        {/* 1. TOP KPI STATS CARDS */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4 w-full">
          {/* Card 1: Total Reviews */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 shadow-xs transition-shadow duration-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 dark:bg-blue-900/20 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  {t('Total Reviews')}
                </p>
                <p className="text-xl font-bold text-zinc-900 dark:text-white sm:text-2xl">
                  {stats?.total_reviews ?? reviews.length}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    {t('All-time customer feedback')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-blue-100 p-2.5 dark:bg-blue-900/40 sm:p-3">
                <MessageSquare className="h-6 w-6 text-blue-600 dark:text-blue-400 sm:h-7 sm:w-7" />
              </div>
            </div>
          </div>

          {/* Card 2: Average Rating */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 shadow-xs transition-shadow duration-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-amber-50 dark:bg-amber-950/20 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  {t('Average Rating')}
                </p>
                <div className="flex items-baseline gap-2">
                  <p className="text-xl font-bold text-zinc-900 dark:text-white sm:text-2xl">
                    {(stats?.average_rating || 0).toFixed(1)}
                  </p>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    / 5.0
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  {renderStars(Math.round(stats?.average_rating || 0), 'h-3.5 w-3.5')}
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-amber-100 p-2.5 dark:bg-amber-900/40 sm:p-3">
                <Star className="h-6 w-6 fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400 sm:h-7 sm:w-7" />
              </div>
            </div>
          </div>

          {/* Card 3: Pending Reviews */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 shadow-xs transition-shadow duration-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-amber-50 dark:bg-amber-950/20 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  {t('Pending Reviews')}
                </p>
                <p className="text-xl font-bold text-zinc-900 dark:text-white sm:text-2xl">
                  {stats?.pending_reviews ?? 0}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    {t('Awaiting moderation')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-amber-100 p-2.5 dark:bg-amber-900/40 sm:p-3">
                <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400 sm:h-7 sm:w-7" />
              </div>
            </div>
          </div>

          {/* Card 4: Response Rate */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 shadow-xs transition-shadow duration-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-50 dark:bg-purple-950/20 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  {t('Response Rate')}
                </p>
                <p className="text-xl font-bold text-zinc-900 dark:text-white sm:text-2xl">
                  {stats?.response_rate ?? 0}%
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                    {t('Store response feedback')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-purple-100 p-2.5 dark:bg-purple-900/40 sm:p-3">
                <MessageCircle className="h-6 w-6 text-purple-600 dark:text-purple-400 sm:h-7 sm:w-7" />
              </div>
            </div>
          </div>
        </div>

        {/* 2. SEARCH, STATUS TABS & FILTER BAR */}
        <div className="rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900 w-full">
          <SearchAndFilterBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onSearch={() => setCurrentPage(1)}
            searchPlaceholder={t('Search reviews by customer, product, keywords...')}
            statusTabs={statusTabs}
            activeStatusTab={selectedStatus}
            onStatusTabChange={(value: string) => setSelectedStatus(value)}
            filters={[
              {
                name: 'rating',
                label: t('Star Rating'),
                type: 'select',
                value: selectedRating,
                onChange: (value: any) => setSelectedRating(value),
                options: ratingOptions,
              },
            ]}
            hasActiveFilters={hasActiveFilters}
            activeFilterCount={activeFilterCount}
            onResetFilters={handleResetFilters}
            showViewToggle={true}
            activeView={currentView}
            onViewChange={(view: string) => setCurrentView(view)}
            viewOptions={[
              { value: 'grid', label: t('Grid View'), icon: 'Grid3X3' },
              { value: 'list', label: t('List View'), icon: 'List' },
            ]}
          />
        </div>

        {/* 3. REVIEWS CONTENT DISPLAY (LIST TABLE OR CARD/GRID) */}
        {currentView === 'list' ? (
          /* Table View via CrudTable Component */
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900 w-full">
            <CrudTable
              columns={columns}
              actions={tableActions}
              data={paginatedReviews}
              from={from}
              onAction={(action: string, row: any) => handleTableAction(action, row)}
              permissions={permissions}
              entityPermissions={{
                view: 'view-reviews',
                edit: 'edit-reviews',
                delete: 'delete-reviews',
              }}
            />
            {total > 0 && (
              <Pagination
                from={from}
                to={to}
                total={total}
                links={paginationLinks}
                currentPage={safeCurrentPage}
                lastPage={totalPages}
                entityName={t('reviews')}
                currentPerPage={perPage.toString()}
                onPerPageChange={(val) => {
                  setPerPage(parseInt(val, 10));
                  setCurrentPage(1);
                }}
                onPageChange={(url) => {
                  const match = url?.match(/page=(\d+)/);
                  if (match) {
                    setCurrentPage(parseInt(match[1], 10));
                  }
                }}
              />
            )}
          </div>
        ) : (
          /* Card / Grid View */
          <div className="space-y-4 w-full">
            {paginatedReviews.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 w-full">
                {paginatedReviews.map((review) => {
                  const initials = review.customer_name
                    ? review.customer_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                    : 'U';

                  return (
                    <div
                      key={review.id}
                      className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 shadow-xs transition-all duration-200 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 space-y-3.5 w-full"
                    >
                      {/* Top Header Row: Customer Profile on Left, Actions on Right */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        {/* Customer Information with Avatar and BadgeUI */}
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 border border-zinc-200 dark:border-zinc-800">
                            <AvatarImage
                              src={review.customer_avatar ? getImageUrl(review.customer_avatar) : getImageUrl('/storage/media/avatars/avatar.png')}
                              alt={review.customer_name}
                              className="object-cover"
                            />
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs sm:text-sm">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-semibold text-base text-zinc-900 dark:text-white truncate">
                                {review.customer_name}
                              </h3>
                              {renderStatusBadge(review.status)}
                            </div>
                            <p className="text-xs text-muted-foreground truncate">
                              {review.customer_email || t('No email')}
                            </p>
                          </div>
                        </div>

                        {/* Action Buttons in exact format: (approve, reject, view, edit, delete) */}
                        <TooltipProvider delayDuration={150}>
                          <div className="flex items-center gap-1 shrink-0">
                            {/* 1. Approve Button: only when not approved */}
                            {review.status !== 'Approved' && (
                              <Permission permission="approve-reviews">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors"
                                      onClick={() => handleApprove(review.id)}
                                    >
                                      <CheckCircle className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>{t('Approve')}</TooltipContent>
                                </Tooltip>
                              </Permission>
                            )}

                            {/* 2. Reject Button: only when not approved; hidden once approved */}
                            {review.status !== 'Approved' && (
                              <Permission permission="approve-reviews">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors"
                                      onClick={() => handleReject(review.id)}
                                    >
                                      <XCircle className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>{t('Reject')}</TooltipContent>
                                </Tooltip>
                              </Permission>
                            )}

                            {/* 3. View Details */}
                            <Permission permission="view-reviews">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors"
                                    onClick={() => router.visit(route('reviews.show', review.id))}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('View')}</TooltipContent>
                              </Tooltip>
                            </Permission>

                            {/* 4. Edit Review */}
                            <Permission permission="edit-reviews">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors"
                                    onClick={() => router.visit(route('reviews.edit', review.id))}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('Edit')}</TooltipContent>
                              </Tooltip>
                            </Permission>

                            {/* 5. Delete Review */}
                            <Permission permission="delete-reviews">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white transition-colors"
                                    onClick={() => {
                                      setReviewToDelete(review);
                                      setDeleteDialogOpen(true);
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('Delete')}</TooltipContent>
                              </Tooltip>
                            </Permission>
                          </div>
                        </TooltipProvider>
                      </div>

                      {/* Product Reference & Metadata Row */}
                      <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-muted-foreground border-t border-zinc-100 dark:border-zinc-800/70">
                        {/* Product Thumbnail & Name */}
                        <div className="inline-flex items-center gap-2 text-zinc-800 dark:text-zinc-200 font-medium">
                          <div className="h-6 w-6 rounded-md overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shrink-0">
                            <img
                              src={review.product_image ? getImageUrl(review.product_image) : getImageUrl('/storage/media/product/product.png')}
                              alt={review.product_name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                const fallback = getImageUrl('/storage/media/product/product.png');
                                if (target.src !== fallback) {
                                  target.src = fallback;
                                }
                              }}
                            />
                          </div>
                          <span className="truncate max-w-[200px] sm:max-w-sm">{review.product_name}</span>
                        </div>

                        <span className="text-zinc-300 dark:text-zinc-700">•</span>

                        {/* Star Rating */}
                        <div className="flex items-center gap-1.5">
                          {renderStars(review.rating, 'h-3.5 w-3.5')}
                          <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                            {review.rating}.0 / 5.0
                          </span>
                        </div>

                        <span className="text-zinc-300 dark:text-zinc-700">•</span>

                        {/* Date */}
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDate(review.created_at)}</span>
                        </div>
                      </div>

                      {/* Review Title & Content Body */}
                      <div className="space-y-1">
                        <h4 className="font-semibold text-sm sm:text-base text-zinc-900 dark:text-white">
                          {review.title}
                        </h4>
                        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                          {review.content}
                        </p>
                      </div>

                      {/* Store Official Response Preview (If exists) */}
                      {review.store_response && (
                        <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-3 dark:border-blue-900/40 dark:bg-blue-950/20">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">
                            <MessageCircle className="h-3.5 w-3.5" />
                            {t('Store Official Response')}:
                          </div>
                          <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                            {review.store_response}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-white py-16 px-4 text-center dark:border-zinc-800 dark:bg-zinc-900">
                <div className="rounded-full bg-zinc-100 p-4 dark:bg-zinc-800 mb-3">
                  <Star className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="font-semibold text-base text-zinc-900 dark:text-white">
                  {t('No reviews found')}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground max-w-sm">
                  {hasActiveFilters()
                    ? t('Try adjusting your search or filters to find what you are looking for.')
                    : t('Customer reviews and ratings will show up here once submitted.')}
                </p>
                {hasActiveFilters() && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={handleResetFilters}
                  >
                    {t('Clear Filters')}
                  </Button>
                )}
              </div>
            )}

            {/* Pagination Component for Card / Grid View */}
            {total > 0 && (
              <div className="rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900 w-full">
                <Pagination
                  from={from}
                  to={to}
                  total={total}
                  links={paginationLinks}
                  currentPage={safeCurrentPage}
                  lastPage={totalPages}
                  entityName={t('reviews')}
                  currentPerPage={perPage.toString()}
                  onPerPageChange={(val) => {
                    setPerPage(parseInt(val, 10));
                    setCurrentPage(1);
                  }}
                  onPageChange={(url) => {
                    const match = url?.match(/page=(\d+)/);
                    if (match) {
                      setCurrentPage(parseInt(match[1], 10));
                    }
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal Component */}
      <CrudDeleteModal
        isOpen={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setReviewToDelete(null);
        }}
        onConfirm={handleDelete}
        itemName={reviewToDelete ? `${reviewToDelete.customer_name}'s review` : ''}
        entityName={t('Review')}
      />
    </PageTemplate>
  );
}
