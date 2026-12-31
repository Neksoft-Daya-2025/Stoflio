import { useState } from 'react';
import { PageTemplate } from '@/components/page-template';
import { usePage, router } from '@inertiajs/react';
import { Download, Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { toast } from '@/components/custom-toast';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { CrudTable } from '@/components/CrudTable';
import { Pagination } from '@/components/ui/pagination';
import UserInitials from '@/components/user-initials';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function ContactsIndex() {
  const { t } = useTranslation();
  const { contacts, filters: pageFilters = {}, auth } = usePage().props as any;
  const permissions = auth?.permissions || [];
  
  const [searchTerm, setSearchTerm] = useState(pageFilters.search || '');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [currentContact, setCurrentContact] = useState<any>(null);
  
  const applyFilters = (newSearch = searchTerm, perPage = pageFilters.per_page || 10) => {
    const params: any = { page: 1 };
    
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
    
    router.get(route('landing-page.contacts.index'), params, { preserveState: true, preserveScroll: true });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters(searchTerm);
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
    
    if (pageFilters.per_page) {
      params.per_page = pageFilters.per_page;
    }
    
    router.get(route('landing-page.contacts.index'), params, { preserveState: true, preserveScroll: true });
  };
  
  const handleAction = (action: string, contact: any) => {
    setCurrentContact(contact);
    if (action === 'delete') {
      setIsDeleteModalOpen(true);
    } else if (action === 'view') {
      setShowViewDialog(true);
    }
  };
  
  const handleDeleteConfirm = () => {
    toast.loading(t('Deleting contact...'));
    router.delete(route('landing-page.contacts.destroy', currentContact.id), {
      onSuccess: () => {
        setIsDeleteModalOpen(false);
        toast.dismiss();
      },
      onError: () => {
        toast.dismiss();
        toast.error(t('Failed to delete contact'));
      }
    });
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    
    const params: any = {
      page: 1,
      per_page: pageFilters.per_page
    };

    if (pageFilters.sort_field) {
      params.sort_field = pageFilters.sort_field;
    }

    if (pageFilters.sort_direction) {
      params.sort_direction = pageFilters.sort_direction;
    }

    router.get(route('landing-page.contacts.index'), params, { preserveState: true, preserveScroll: true });
  };

  const handlePageChange = (url: string) => {
    const pageNum = new URL(url).searchParams.get('page') || '1';
    const params: any = {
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

    router.get(route('landing-page.contacts.index'), params, { preserveState: true, preserveScroll: true });
  };

  const handleExport = () => {
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    window.location.href = route('landing-page.contacts.export') + '?' + params.toString();
  };

  const breadcrumbs = [
    { title: t('Dashboard'), href: route('dashboard') },
    { title: t('Landing Page'), href: route('landing-page') },
    { title: t('Contacts') }
  ];

  const pageActions = [
    {
      label: t('Export'),
      icon: <Download className="h-4 w-4 mr-2" />,
      variant: 'outline' as const,
      onClick: () => handleExport()
    }
  ];

  const columns = [
    { 
      key: 'name', 
      label: t('Name'),
      sortable: true,
      render: (value: string, row: any) => (
        <div className="flex items-center gap-3">
          <UserInitials name={row.name} />
          <div>
            <div className="font-semibold">{row.name}</div>
            <div className="text-sm text-muted-foreground">{row.email}</div>
          </div>
        </div>
      )
    },
    { 
      key: 'subject', 
      label: t('Subject'),
      sortable: true,
      render: (value: string) => <span className="font-medium">{value}</span>
    },
    { 
      key: 'created_at', 
      label: t('Date'),
      sortable: true,
      type: 'date'
    }
  ];

  const actions = [
    { 
      label: t('View'), 
      icon: 'Eye', 
      action: 'view', 
      className: 'text-blue-500 hover:text-blue-700'
    },
    { 
      label: t('Delete'), 
      icon: 'Trash2', 
      action: 'delete', 
      className: 'text-red-500 hover:text-red-700'
    }
  ];

  return (
    <PageTemplate 
      title={t("Contacts")} 
      description={t("View and manage landing page contact inquiries.")}
      url="/landing-page/contacts"
      actions={pageActions}
      breadcrumbs={breadcrumbs}
      noPadding
    >
      {/* Search and filters */}
      <div className="mb-4 rounded-lg border bg-white shadow dark:bg-gray-900">
        <SearchAndFilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSearch={handleSearch}
          searchPlaceholder={t("Search contacts...")}
          filters={[]}
          hasActiveFilters={() => searchTerm !== ''}
          activeFilterCount={() => searchTerm ? 1 : 0}
          onResetFilters={handleResetFilters}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden dark:bg-gray-900">
        <CrudTable
          columns={columns}
          actions={actions}
          data={contacts?.data || []}
          from={contacts?.from || 1}
          onAction={handleAction}
          sortField={pageFilters.sort_field}
          sortDirection={pageFilters.sort_direction}
          onSort={handleSort}
          permissions={permissions}
        />

        {/* Pagination */}
        <Pagination
          from={contacts?.from || 0}
          to={contacts?.to || 0}
          total={contacts?.total || 0}
          links={contacts?.links}
          entityName={t("contacts")}
          currentPerPage={pageFilters.per_page?.toString() || "10"}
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
        itemName={currentContact?.name || ''}
        entityName={t("contact")}
      />

      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col overflow-hidden dark:bg-gray-900">
          <DialogHeader className="shrink-0">
            <DialogTitle>{t('Contact Message Details')}</DialogTitle>
          </DialogHeader>

          {currentContact && (
            <div className="flex flex-col min-h-0 h-full">
              <div className="flex-1 overflow-y-auto pr-1 sm:pr-2 space-y-6 py-4 min-h-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-muted-foreground">{t('Name')}</Label>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">{currentContact.name}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground">{t('Email')}</Label>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    <a href={`mailto:${currentContact.email}`} className="text-blue-600 hover:underline break-all">
                      {currentContact.email}
                    </a>
                  </p>
                </div>
                <div className="space-y-1 col-span-1 sm:col-span-2">
                  <Label className="text-muted-foreground">{t('Subject')}</Label>
                  <p className="font-medium text-gray-900 dark:text-gray-100 break-words">{currentContact.subject}</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {t('Date')}
                  </Label>
                  <p className="text-gray-900 dark:text-gray-100">
                    {window.appSettings?.formatDateTimeSimple ? window.appSettings.formatDateTimeSimple(currentContact.created_at, false) : (window.appSettings?.formatDateTime(currentContact.created_at, false) || new Date(currentContact.created_at).toLocaleDateString([], { dateStyle: 'long' }))}
                  </p>
                </div>
              </div>

              <div className="border rounded-md overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 border-b dark:bg-gray-800 dark:border-gray-700">
                  <h4 className="text-sm font-semibold">{t('Message')}</h4>
                </div>
                <div className="p-4 bg-white dark:bg-gray-900 min-h-[100px] whitespace-pre-wrap text-gray-700 dark:text-gray-300 text-sm break-words">
                  {currentContact.message}
                </div>
              </div>

              </div>
              <div className="shrink-0 flex justify-end pt-4 border-t">
                <Button type="button" variant="outline" onClick={() => setShowViewDialog(false)}>
                  {t('Close')}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </PageTemplate>
  );
}