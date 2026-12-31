import React, { useState, useMemo } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
  Plus,
  Download,
  Receipt,
  CheckCircle2,
  XCircle,
  Percent,
  Coins,
  Eye,
  Edit,
  Trash2,
  Layers,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  SearchX,
  RotateCcw,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import BadgeUI from '@/components/badge-ui';
import RandomBadgeUI from '@/components/random-badge-ui';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Pagination } from '@/components/ui/pagination';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';
import { formatCurrency } from '@/utils/helpers';
import { usePermissions } from '@/hooks/usePermissions';
import { toast } from '@/components/custom-toast';
import { cn } from '@/lib/utils';

interface TaxItem {
  id: number;
  name: string;
  rate: number | string;
  type: 'percentage' | 'fixed';
  region?: string | null;
  priority: number;
  compound: boolean;
  is_active: boolean;
  store_id?: number;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

interface TaxStats {
  total: number;
  active: number;
  averageRate: number;
  collected: number;
}

interface TaxPageProps {
  taxes?: TaxItem[];
  stats?: TaxStats;
  flash?: {
    success?: string;
    error?: string;
  };
  [key: string]: unknown;
}

interface PaginationLinkItem {
  url: string | null;
  label: string;
  active: boolean;
}

export default function Tax() {
  const { t } = useTranslation();
  const {
    taxes = [],
    stats = { total: 0, active: 0, averageRate: 0, collected: 0 }
  } = usePage<TaxPageProps>().props;

  const { hasPermission } = usePermissions();

  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedType, setSelectedType] = useState<string>('_empty_');
  const [selectedCompound, setSelectedCompound] = useState<string>('_empty_');

  // Sorting State
  const [sortField, setSortField] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Toggle status loading state
  const [togglingId, setTogglingId] = useState<number | null>(null);

  // Delete modal state
  const [taxToDelete, setTaxToDelete] = useState<TaxItem | null>(null);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    if (typeof window !== 'undefined' && window.appSettings) {
      if (window.appSettings.formatDateTimeSimple) {
        return window.appSettings.formatDateTimeSimple(dateString, false);
      }
      if (window.appSettings.formatDateTime) {
        const formatted = window.appSettings.formatDateTime(dateString, false);
        if (formatted) return formatted;
      }
    }
    return new Date(dateString).toLocaleDateString();
  };

  const handleToggleStatus = (id: number) => {
    setTogglingId(id);
    router.post(
      route('tax.toggle-status', id),
      {},
      {
        preserveState: true,
        preserveScroll: true,
        onSuccess: (page) => {
          const flash = (page.props as TaxPageProps)?.flash;
          if (flash?.success) {
            toast.success(t(flash.success));
          } else if (flash?.error) {
            toast.error(t(flash.error));
          } else {
            toast.success(t('Tax rule status updated successfully'));
          }
        },
        onError: () => {
          toast.error(t('Failed to update tax rule status'));
        },
        onFinish: () => {
          setTogglingId(null);
        },
      }
    );
  };

  const handleDeleteConfirm = () => {
    if (taxToDelete && hasPermission('delete-tax')) {
      const isDemo = (window as Window & { appSettings?: { is_demo?: boolean } }).appSettings?.is_demo;
      if (!isDemo) {
        toast.loading(t('Deleting tax rule...'));
      }
      router.delete(route('tax.destroy', taxToDelete.id), {
        onSuccess: (page) => {
          setTaxToDelete(null);
          if (!isDemo) {
            toast.dismiss();
            const flash = (page.props as TaxPageProps)?.flash;
            if (flash?.success) {
              toast.success(t(flash.success));
            } else if (flash?.error) {
              toast.error(t(flash.error));
            } else {
              toast.success(t('Tax rule deleted successfully'));
            }
          }
        },
        onError: () => {
          if (!isDemo) {
            toast.dismiss();
            toast.error(t('Failed to delete tax rule'));
          }
        },
      });
    }
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const renderSortIcon = (field: string) => {
    if (sortField !== field) {
      return <ArrowUpDown className="ms-1.5 h-3.5 w-3.5 text-muted-foreground/60" />;
    }
    return sortDirection === 'asc' ? (
      <ChevronUp className="ms-1.5 h-3.5 w-3.5 text-primary" />
    ) : (
      <ChevronDown className="ms-1.5 h-3.5 w-3.5 text-primary" />
    );
  };

  // Status Tabs
  const statusTabs = [
    {
      value: 'all',
      label: t('All'),
      icon: <Layers className="h-4 w-4" />,
      count: stats.total || taxes.length,
    },
    {
      value: 'active',
      label: t('Active'),
      icon: <CheckCircle2 className="h-4 w-4" />,
      count: stats.active || 0,
    },
    {
      value: 'inactive',
      label: t('Inactive'),
      icon: <XCircle className="h-4 w-4" />,
      count: (stats.total || taxes.length) - (stats.active || 0),
    },
  ];

  // Secondary Filter Options
  const filterOptions = [
    {
      name: 'type',
      label: t('Tax Type'),
      type: 'select' as const,
      options: [
        { value: '_empty_', label: t('All Types') },
        { value: 'percentage', label: t('Percentage') },
        { value: 'fixed', label: t('Fixed Amount') },
      ],
      value: selectedType,
      onChange: (value: string) => {
        setSelectedType(value);
        setCurrentPage(1);
      },
    },
    {
      name: 'compound',
      label: t('Calculation Type'),
      type: 'select' as const,
      options: [
        { value: '_empty_', label: t('All Calculations') },
        { value: 'compound', label: t('Compound Tax') },
        { value: 'simple', label: t('Standard Tax') },
      ],
      value: selectedCompound,
      onChange: (value: string) => {
        setSelectedCompound(value);
        setCurrentPage(1);
      },
    },
  ];

  const hasActiveFilters = () => {
    return (
      searchTerm !== '' ||
      selectedStatus !== 'all' ||
      selectedType !== '_empty_' ||
      selectedCompound !== '_empty_'
    );
  };

  const activeFilterCount = () => {
    let count = 0;
    if (searchTerm) count++;
    if (selectedStatus !== 'all') count++;
    if (selectedType !== '_empty_') count++;
    if (selectedCompound !== '_empty_') count++;
    return count;
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedType('_empty_');
    setSelectedCompound('_empty_');
    setCurrentPage(1);
  };

  // Client-side filtering
  const filteredTaxes = useMemo(() => {
    return taxes.filter((tax: TaxItem) => {
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        const matchesName = tax.name?.toLowerCase().includes(q);
        const matchesRate = String(tax.rate)?.includes(q);
        const matchesType = tax.type?.toLowerCase().includes(q);
        if (!matchesName && !matchesRate && !matchesType) return false;
      }

      if (selectedStatus === 'active' && !tax.is_active) return false;
      if (selectedStatus === 'inactive' && tax.is_active) return false;

      if (selectedType !== '_empty_' && tax.type !== selectedType) return false;

      if (selectedCompound === 'compound' && !tax.compound) return false;
      if (selectedCompound === 'simple' && tax.compound) return false;

      return true;
    });
  }, [taxes, searchTerm, selectedStatus, selectedType, selectedCompound]);

  // Client-side sorting
  const sortedTaxes = useMemo(() => {
    return [...filteredTaxes].sort((a: TaxItem, b: TaxItem) => {
      const valA = a[sortField];
      const valB = b[sortField];

      if (sortField === 'rate') {
        const numA = Number(valA) || 0;
        const numB = Number(valB) || 0;
        return sortDirection === 'asc' ? numA - numB : numB - numA;
      }

      if (sortField === 'is_active' || sortField === 'compound') {
        const boolA = valA ? 1 : 0;
        const boolB = valB ? 1 : 0;
        return sortDirection === 'asc' ? boolA - boolB : boolB - boolA;
      }

      if (typeof valA === 'string' || typeof valB === 'string') {
        return sortDirection === 'asc'
          ? String(valA || '').localeCompare(String(valB || ''))
          : String(valB || '').localeCompare(String(valA || ''));
      }

      if (Number(valA) < Number(valB)) return sortDirection === 'asc' ? -1 : 1;
      if (Number(valA) > Number(valB)) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredTaxes, sortField, sortDirection]);

  // Client-side pagination
  const total = sortedTaxes.length;
  const totalPages = Math.ceil(total / perPage) || 1;
  const paginatedTaxes = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return sortedTaxes.slice(start, start + perPage);
  }, [sortedTaxes, currentPage, perPage]);

  const from = total > 0 ? (currentPage - 1) * perPage + 1 : 0;
  const to = Math.min(currentPage * perPage, total);

  const paginationLinks: PaginationLinkItem[] = useMemo(() => {
    const links: PaginationLinkItem[] = [];
    links.push({
      url: currentPage > 1 ? `?page=${currentPage - 1}` : null,
      label: '&laquo; ' + t('Previous'),
      active: false,
    });
    for (let p = 1; p <= totalPages; p++) {
      links.push({
        url: `?page=${p}`,
        label: p.toString(),
        active: p === currentPage,
      });
    }
    links.push({
      url: currentPage < totalPages ? `?page=${currentPage + 1}` : null,
      label: t('Next') + ' &raquo;',
      active: false,
    });
    return links;
  }, [currentPage, totalPages, t]);

  const handlePageChange = (url: string) => {
    if (!url) return;
    const match = url.match(/page=(\d+)/);
    if (match && match[1]) {
      setCurrentPage(parseInt(match[1], 10));
    }
  };

  const handlePerPageChange = (val: string) => {
    setPerPage(parseInt(val, 10));
    setCurrentPage(1);
  };

  // Top Page Actions
  const pageActions = [];

  if (hasPermission('export-tax')) {
    pageActions.push({
      label: t('Export'),
      icon: <Download className="h-4 w-4" />,
      variant: 'outline' as const,
      onClick: () => window.open(route('tax.export'), '_blank'),
    });
  }

  if (hasPermission('create-tax')) {
    pageActions.push({
      label: t('Create Tax'),
      icon: <Plus className="h-4 w-4" />,
      variant: 'default' as const,
      onClick: () => router.visit(route('tax.create')),
    });
  }

  return (
    <PageTemplate
      title={t('Tax')}
      description={t('Manage your store tax rules, rates, and compound calculations')}
      url="/tax"
      actions={pageActions}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Product Management'), href: route('products.index') },
        { title: t('Tax') },
      ]}
    >
      <div className="space-y-6">
        {/* Top KPI Metric Cards */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Total Tax Rules */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-blue-900/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Tax Rules')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.total || taxes.length}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">{t('All configured tax rules')}</span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-blue-100 p-2.5 sm:p-3 dark:bg-blue-900/40">
                <Receipt className="h-6 w-6 text-blue-600 sm:h-7 sm:w-7 dark:text-blue-400" />
              </div>
            </div>
          </div>

          {/* Card 2: Active Rules */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-emerald-950/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Active Rules')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.active || 0}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {stats.total > 0
                      ? t('{{percent}}% active rate', {
                          percent: Math.round(((stats.active || 0) / stats.total) * 100),
                        })
                      : t('No active rules')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-emerald-100 p-2.5 sm:p-3 dark:bg-emerald-900/40">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 sm:h-7 sm:w-7 dark:text-emerald-400" />
              </div>
            </div>
          </div>

          {/* Card 3: Average Tax Rate */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-violet-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-violet-950/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Average Tax Rate')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.averageRate || 0}%</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-violet-600 dark:text-violet-400">{t('Across all tax rules')}</span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-violet-100 p-2.5 sm:p-3 dark:bg-violet-900/40">
                <Percent className="h-6 w-6 text-violet-600 sm:h-7 sm:w-7 dark:text-violet-400" />
              </div>
            </div>
          </div>

          {/* Card 4: Tax Collected */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-amber-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-amber-950/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Tax Collected')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">
                  {formatCurrency(stats.collected || 0)}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-amber-600 dark:text-amber-400">{t('Current month revenue')}</span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-amber-100 p-2.5 sm:p-3 dark:bg-amber-900/40">
                <Coins className="h-6 w-6 text-amber-600 sm:h-7 sm:w-7 dark:text-amber-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="rounded-2xl border border-border/80 bg-card shadow-xs">
          <SearchAndFilterBar
            searchTerm={searchTerm}
            onSearchChange={(value) => {
              setSearchTerm(value);
              setCurrentPage(1);
            }}
            onSearch={(e) => e.preventDefault()}
            searchPlaceholder={t('Search taxes by name, rate...')}
            statusTabs={statusTabs}
            activeStatusTab={selectedStatus}
            onStatusTabChange={(value: string) => {
              setSelectedStatus(value as 'all' | 'active' | 'inactive');
              setCurrentPage(1);
            }}
            filters={filterOptions}
            hasActiveFilters={hasActiveFilters}
            activeFilterCount={activeFilterCount}
            onResetFilters={handleResetFilters}
          />
        </div>

        {/* Taxes List Table */}
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs dark:border-zinc-800 dark:bg-zinc-900">
          <Table>
            <TableHeader className="bg-zinc-50/80 dark:bg-zinc-800/60">
              <TableRow className="border-b border-zinc-200 dark:border-zinc-800">
                <TableHead className="w-12 py-3 text-center text-xs font-semibold text-zinc-500 dark:text-zinc-400">#</TableHead>
                <TableHead
                  className="cursor-pointer select-none py-3 text-xs font-semibold text-zinc-700 dark:text-zinc-200"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center">
                    {t('Tax Rule Name')}
                    {renderSortIcon('name')}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none py-3 text-xs font-semibold text-zinc-700 dark:text-zinc-200"
                  onClick={() => handleSort('rate')}
                >
                  <div className="flex items-center">
                    {t('Tax Rate')}
                    {renderSortIcon('rate')}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none py-3 text-xs font-semibold text-zinc-700 dark:text-zinc-200"
                  onClick={() => handleSort('type')}
                >
                  <div className="flex items-center">
                    {t('Type')}
                    {renderSortIcon('type')}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none py-3 text-xs font-semibold text-zinc-700 dark:text-zinc-200"
                  onClick={() => handleSort('is_active')}
                >
                  <div className="flex items-center">
                    {t('Status')}
                    {renderSortIcon('is_active')}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none py-3 text-xs font-semibold text-zinc-700 dark:text-zinc-200"
                  onClick={() => handleSort('compound')}
                >
                  <div className="flex items-center">
                    {t('Compound')}
                    {renderSortIcon('compound')}
                  </div>
                </TableHead>
                <TableHead
                  className="cursor-pointer select-none py-3 text-xs font-semibold text-zinc-700 dark:text-zinc-200"
                  onClick={() => handleSort('created_at')}
                >
                  <div className="flex items-center">
                    {t('Created Date')}
                    {renderSortIcon('created_at')}
                  </div>
                </TableHead>
                <TableHead className="py-3 text-end text-xs font-semibold text-zinc-700 dark:text-zinc-200">{t('Actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedTaxes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-12 text-center sm:py-16">
                    {taxes.length === 0 ? (
                      <div>
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                          <Receipt className="h-7 w-7" />
                        </div>
                        <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-white">
                          {t('No tax rules found')}
                        </h3>
                        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                          {t('Get started by configuring your first tax rate for store products.')}
                        </p>
                        {hasPermission('create-tax') && (
                          <Button
                            className="mt-5 gap-2"
                            onClick={() => router.visit(route('tax.create'))}
                          >
                            <Plus className="h-4 w-4" />
                            {t('Create Tax Rule')}
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div>
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                          <SearchX className="h-7 w-7" />
                        </div>
                        <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-white">
                          {t('No matching tax rules')}
                        </h3>
                        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
                          {t('Try adjusting your search or filter criteria to find what you are looking for.')}
                        </p>
                        <Button
                          variant="outline"
                          className="mt-5 gap-2"
                          onClick={handleResetFilters}
                        >
                          <RotateCcw className="h-4 w-4" />
                          {t('Clear Filters')}
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedTaxes.map((tax: TaxItem, index: number) => (
                  <TableRow
                    key={tax.id}
                    className="border-b border-zinc-100 transition-colors hover:bg-zinc-50/70 dark:border-zinc-800 dark:hover:bg-zinc-800/40"
                  >
                    <TableCell className="py-3 text-center text-xs font-medium text-muted-foreground">
                      {from + index}
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Receipt className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              if (hasPermission('view-tax')) {
                                router.visit(route('tax.show', tax.id));
                              }
                            }}
                            className={cn(
                              'truncate block font-semibold text-left rtl:text-right text-zinc-900 dark:text-white text-sm',
                              hasPermission('view-tax') && 'hover:text-primary cursor-pointer transition-colors'
                            )}
                          >
                            {tax.name}
                          </button>
                          {tax.region && (
                            <span className="text-xs text-muted-foreground block truncate">
                              {tax.region}
                            </span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <span className="font-semibold text-zinc-900 dark:text-white text-sm">
                        {tax.type === 'percentage' ? `${tax.rate}%` : formatCurrency(tax.rate)}
                      </span>
                    </TableCell>
                    <TableCell className="py-3">
                      <BadgeUI
                        className={
                          tax.type === 'percentage'
                            ? 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400 font-medium text-xs'
                            : 'bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/40 dark:text-purple-400 font-medium text-xs'
                        }
                      >
                        {tax.type === 'percentage' ? t('Percentage') : t('Fixed Amount')}
                      </BadgeUI>
                    </TableCell>
                    <TableCell className="py-3">
                      {hasPermission('edit-tax') ? (
                        <div className="flex items-center">
                          <Switch
                            checked={!!tax.is_active}
                            disabled={togglingId === tax.id}
                            onCheckedChange={() => handleToggleStatus(tax.id)}
                            aria-label={t('Toggle Status')}
                          />
                        </div>
                      ) : (
                        <BadgeUI
                          className={
                            tax.is_active
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 dark:ring-emerald-500/20 font-medium text-xs'
                              : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/30 dark:text-red-400 dark:ring-red-500/20 font-medium text-xs'
                          }
                        >
                          {tax.is_active ? t('Active') : t('Inactive')}
                        </BadgeUI>
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <RandomBadgeUI
                        name={tax.compound ? t('Compound Tax') : t('Standard')}
                      />
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="flex items-center gap-2 whitespace-nowrap overflow-hidden text-ellipsis text-gray-500 dark:text-gray-400 text-sm">
                        <Calendar className="h-4 w-4 shrink-0" />
                        <span>{formatDate(tax.created_at)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 text-end">
                      <div className="flex items-center justify-end gap-1">
                        {hasPermission('view-tax') && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                  onClick={() => router.visit(route('tax.show', tax.id))}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>{t('View Details')}</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}

                        {hasPermission('edit-tax') && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                  onClick={() => router.visit(route('tax.edit', tax.id))}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>{t('Edit Tax Rule')}</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}

                        {hasPermission('delete-tax') && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                                  onClick={() => setTaxToDelete(tax)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>{t('Delete')}</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {total > 0 && (
            <Pagination
              from={from}
              to={to}
              total={total}
              links={paginationLinks}
              entityName={t('tax rules')}
              onPageChange={handlePageChange}
              currentPerPage={perPage.toString()}
              onPerPageChange={handlePerPageChange}
            />
          )}
        </div>

        {/* Delete Confirmation Modal */}
        <CrudDeleteModal
          isOpen={!!taxToDelete}
          onClose={() => setTaxToDelete(null)}
          onConfirm={handleDeleteConfirm}
          itemName={taxToDelete?.name || ''}
          entityName={t('Tax Rule')}
        />
      </div>
    </PageTemplate>
  );
}