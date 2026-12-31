import React, { useState } from 'react';
import { usePage, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/custom-toast';
import { Pagination } from '@/components/ui/pagination';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Plus } from 'lucide-react';
import { PageTemplate } from '@/components/page-template';
import { CrudTable } from '@/components/CrudTable';
import { Toaster } from '@/components/ui/toaster';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';

interface CustomPage {
  id: number;
  title: string;
  slug: string;
  content: string;
  meta_title?: string;
  meta_description?: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

interface CustomPagesProps {
  pages: {
    data: CustomPage[];
    from: number;
    to: number;
    total: number;
    links: Array<{ url: string | null; label: string; active: boolean }>;
  };
  filters?: {
    search?: string;
    sort_field?: string;
    sort_direction?: string;
    per_page?: number;
  };
  auth?: {
    permissions?: string[];
  };
}

export default function CustomPagesIndex() {
  const { t } = useTranslation();
  const { pages, filters: pageFilters = {}, auth } = usePage<CustomPagesProps>().props;
  const permissions = auth?.permissions || [];
  const [searchTerm, setSearchTerm] = useState(pageFilters.search || '');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<CustomPage | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const handleToggleStatus = (id: number) => {
    setTogglingId(id);

    router.post(
      route('landing-page.custom-pages.toggle-status', id),
      {},
      {
        preserveState: true,
        preserveScroll: true,
        onSuccess: (page) => {
          const flash = (page.props as { flash?: { success?: string; error?: string } })?.flash;
          if (flash?.success) {
            toast.success(t(flash.success));
          } else if (flash?.error) {
            toast.error(t(flash.error));
          } else {
            toast.success(t('Page status updated successfully!'));
          }
        },
        onError: () => {
          toast.error(t('Failed to update page status.'));
        },
        onFinish: () => {
          setTogglingId(null);
        },
      }
    );
  };

  const handleDeleteClick = (page: CustomPage) => {
    setPageToDelete(page);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (pageToDelete) {
      router.delete(route('landing-page.custom-pages.destroy', pageToDelete.id), {
        onSuccess: () => {
          setIsDeleteModalOpen(false);
          setPageToDelete(null);
        },
      });
    }
  };

  const applyFilters = (newSearch = searchTerm, perPage = pageFilters.per_page || 10) => {
    const params: Record<string, string | number> = { page: 1 };

    if (newSearch) {
      params.search = newSearch;
    }

    if (perPage) {
      params.per_page = perPage;
    }

    if (pageFilters.sort_field) {
      params.sort_field = pageFilters.sort_field;
    }

    if (pageFilters.sort_direction) {
      params.sort_direction = pageFilters.sort_direction;
    }

    router.get(route('landing-page.custom-pages.index'), params, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters(searchTerm);
  };

  const handleResetFilters = () => {
    setSearchTerm('');

    const params: Record<string, string | number> = {
      page: 1,
      per_page: pageFilters.per_page,
    };

    if (pageFilters.sort_field) {
      params.sort_field = pageFilters.sort_field;
    }

    if (pageFilters.sort_direction) {
      params.sort_direction = pageFilters.sort_direction;
    }

    router.get(route('landing-page.custom-pages.index'), params, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  const handleAction = (action: string, item: CustomPage) => {
    if (action === 'edit') {
      router.get(route('landing-page.custom-pages.edit', item.id));
    } else if (action === 'delete') {
      handleDeleteClick(item);
    }
  };

  const handlePageChange = (url: string) => {
    const pageNum = new URL(url).searchParams.get('page') || '1';
    const params: Record<string, string | number> = {
      page: pageNum,
    };

    if (searchTerm) {
      params.search = searchTerm;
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

    router.get(route('landing-page.custom-pages.index'), params, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  const handleSort = (field: string) => {
    const direction =
      pageFilters.sort_field === field && pageFilters.sort_direction === 'asc' ? 'desc' : 'asc';
    const params: Record<string, string | number> = {
      sort_field: field,
      sort_direction: direction,
      page: 1,
    };
    if (searchTerm) {
      params.search = searchTerm;
    }
    if (pageFilters.per_page) {
      params.per_page = pageFilters.per_page;
    }
    router.get(route('landing-page.custom-pages.index'), params, {
      preserveState: true,
      preserveScroll: true,
    });
  };

  const columns = [
    {
      key: 'title',
      label: t('Title'),
      sortable: true,
      render: (value: string) => <div className="font-medium text-gray-900 dark:text-gray-100">{value}</div>,
    },
    {
      key: 'slug',
      label: t('Slug'),
      render: (value: string) => (
        <div className="font-mono text-sm text-blue-600 dark:text-blue-400">
          /page/{value}
        </div>
      ),
    },
    {
      key: 'is_active',
      label: t('Status'),
      render: (value: boolean, row: CustomPage) => {
        const isUpdating = togglingId === row.id;

        return (
          <div className="flex items-center">
            <Switch
              checked={!!value}
              disabled={isUpdating}
              onCheckedChange={() => handleToggleStatus(row.id)}
              aria-label={t('Toggle Status')}
            />
          </div>
        );
      },
    },
    {
      key: 'created_at',
      label: t('Created'),
      sortable: true,
      type: 'date',
    },
  ];

  const actions = [
    {
      label: t('Edit'),
      icon: 'Edit',
      action: 'edit',
      className: 'text-amber-500 hover:text-amber-700',
    },
    {
      label: t('Delete'),
      icon: 'Trash2',
      action: 'delete',
      className: 'text-red-500 hover:text-red-700',
    },
  ];

  const breadcrumbs = [
    { title: t('Dashboard'), href: route('dashboard') },
    { title: t('Landing Page'), href: route('landing-page.settings') },
    { title: t('Custom Pages') },
  ];

  return (
    <PageTemplate
      title={t('Custom Pages')}
      description={t("Manage custom pages for your landing page.")}
      url="/landing-page/custom-pages"
      breadcrumbs={breadcrumbs}
      actions={[
        {
          label: t('Add Page'),
          icon: <Plus className="w-4 h-4 mr-2" />,
          variant: 'default',
          onClick: () => router.get(route('landing-page.custom-pages.create')),
        },
      ]}
      noPadding
    >
      {/* Search section */}
      <div className="mb-4 rounded-lg border bg-white shadow-xs dark:bg-gray-900 border-gray-200 dark:border-gray-800">
        <SearchAndFilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          searchPlaceholder={t('Search pages...')}
          filters={[]}
          hasActiveFilters={() => !!searchTerm}
          activeFilterCount={() => (searchTerm ? 1 : 0)}
          onResetFilters={handleResetFilters}
        />
      </div>

      {/* Table section */}
      <div className="bg-white rounded-lg shadow-xs overflow-hidden dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
        <CrudTable
          columns={columns}
          actions={actions}
          data={pages?.data || []}
          from={pages?.from || 1}
          onAction={handleAction}
          sortField={pageFilters.sort_field}
          sortDirection={pageFilters.sort_direction}
          onSort={handleSort}
          permissions={permissions}
        />

        {/* Pagination section */}
        <Pagination
          from={pages?.from || 0}
          to={pages?.to || 0}
          total={pages?.total || 0}
          links={pages?.links}
          entityName={t('pages')}
          currentPerPage={pageFilters.per_page?.toString() || '10'}
          onPerPageChange={(value) => {
            applyFilters(searchTerm, parseInt(value));
          }}
          onPageChange={handlePageChange}
        />
      </div>

      <CrudDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        itemName={pageToDelete?.title || ''}
        entityName={t('Custom Page')}
      />

      <Toaster />
    </PageTemplate>
  );
}