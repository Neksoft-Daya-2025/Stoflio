import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { CrudFormModal } from '@/components/CrudFormModal';
import { CrudTable } from '@/components/CrudTable';
import { toast } from '@/components/custom-toast';
import { PageTemplate } from '@/components/page-template';
import { Pagination } from '@/components/ui/pagination';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Dialog } from '@/components/ui/dialog';
import { currenciesConfig } from '@/config/crud/currencies';
import { router, usePage } from '@inertiajs/react';
import { PlusIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ViewPopup from './view';

export default function CurrenciesPage() {
    const { t } = useTranslation();
    const { currencys, filters: pageFilters = {}, auth } = usePage().props as any;
    const permissions = auth?.permissions || [];

    const [config, setConfig] = useState(currenciesConfig);
    const [searchTerm, setSearchTerm] = useState(pageFilters.search || '');

    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState<any>(null);
    const [formMode, setFormMode] = useState<'create' | 'edit' | 'view'>('create');

    // Customize the config with translations
    useEffect(() => {
        setConfig({
            ...currenciesConfig,
            table: {
                ...currenciesConfig.table,
                columns: currenciesConfig.table.columns.map((col) => ({
                    ...col,
                    label: t(col.label),
                })),
                actions: currenciesConfig.table.actions.map((act) => ({
                    ...act,
                    label: t(act.label),
                })),
            },
            form: {
                ...currenciesConfig.form,
                fields: currenciesConfig.form.fields.map((field) => ({
                    ...field,
                    label: t(field.label),
                    placeholder: field.placeholder ? t(field.placeholder) : undefined,
                })),
            },
        });
    }, [t]);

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

        router.get(route('currencies.index'), params, { preserveState: true, preserveScroll: true });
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
            page: 1,
        };

        if (searchTerm) {
            params.search = searchTerm;
        }

        if (pageFilters.per_page) {
            params.per_page = pageFilters.per_page;
        }

        router.get(route('currencies.index'), params, { preserveState: true, preserveScroll: true });
    };

    const handleAction = (action: string, item: any) => {
        setCurrentItem(item);

        switch (action) {
            case 'view':
                setIsViewModalOpen(true);
                break;
            case 'edit':
                setFormMode('edit');
                setIsFormModalOpen(true);
                break;
            case 'delete':
                setIsDeleteModalOpen(true);
                break;
            default:
                break;
        }
    };

    const handleAddNew = () => {
        setCurrentItem(null);
        setFormMode('create');
        setIsFormModalOpen(true);
    };

    const handleFormSubmit = (formData: any) => {
        let processedFormData = { ...formData };

        // Convert checkbox/boolean correctly if needed
        if (processedFormData.is_default === undefined) {
            processedFormData.is_default = false;
        }

        if (formMode === 'create') {
            toast.loading(t('Creating...'));

            router.post(route('currencies.store'), processedFormData, {
                onSuccess: () => {
                    setIsFormModalOpen(false);
                    toast.dismiss();
                    toast.success(t('Currency created successfully!'));
                },
                onError: (errors) => {
                    toast.dismiss();
                    toast.error(t(`Failed to create currency: ${Object.values(errors).join(', ')}`));
                },
            });
        } else if (formMode === 'edit') {
            toast.loading(t('Updating...'));

            router.put(route('currencies.update', currentItem.id), processedFormData, {
                onSuccess: () => {
                    setIsFormModalOpen(false);
                    toast.dismiss();
                    toast.success(t('Currency updated successfully!'));
                },
                onError: (errors) => {
                    toast.dismiss();
                    toast.error(t(`Failed to update currency: ${Object.values(errors).join(', ')}`));
                },
            });
        }
    };

    const handleDeleteConfirm = () => {
        toast.loading(t('Deleting...'));

        router.delete(route('currencies.destroy', currentItem.id), {
            onSuccess: () => {
                setIsDeleteModalOpen(false);
                toast.dismiss();
                toast.success(t('Currency deleted successfully!'));
            },
            onError: (errors: any) => {
                toast.dismiss();
                toast.error(errors?.error || t('Failed to delete currency'));
            },
        });
    };

    const handleResetFilters = () => {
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

        router.get(route('currencies.index'), params, { preserveState: true, preserveScroll: true });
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

        router.get(route('currencies.index'), params, { preserveState: true, preserveScroll: true });
    };

    const breadcrumbs = [{ title: t('Dashboard'), href: route('dashboard') }, { title: t('Currencies') }];

    // Actions for page actions list
    const pageActions = [];
    if (permissions.includes('create-currencies') || permissions.includes('manage-currencies')) {
        pageActions.push({
            label: t('Add Currency'),
            icon: <PlusIcon className="mr-2 h-4 w-4" />,
            variant: 'default' as const,
            onClick: handleAddNew,
        });
    }

    return (
        <PageTemplate title={t('Currencies')} description={t("Manage your currencies.")} url="/currencies" actions={pageActions} breadcrumbs={breadcrumbs} noPadding>
            {/* Search and filters */}
            <div className="mb-4 rounded-lg border bg-white shadow dark:bg-gray-900">
                <SearchAndFilterBar
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onSearch={handleSearch}
                    searchPlaceholder={t('Search currencies...')}
                    filters={[]}
                    hasActiveFilters={() => searchTerm !== ''}
                    activeFilterCount={() => (searchTerm ? 1 : 0)}
                    onResetFilters={handleResetFilters}
                />
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-900">
                <CrudTable
                    columns={config.table.columns}
                    actions={config.table.actions}
                    data={currencys?.data || []}
                    from={currencys?.from || 1}
                    onAction={handleAction}
                    sortField={pageFilters.sort_field}
                    sortDirection={pageFilters.sort_direction}
                    onSort={handleSort}
                    permissions={permissions}
                    entityPermissions={config.entity.permissions}
                />

                {/* Pagination */}
                <Pagination
                    from={currencys?.from || 0}
                    to={currencys?.to || 0}
                    total={currencys?.total || 0}
                    links={currencys?.links}
                    entityName={t('currencies')}
                    currentPerPage={pageFilters.per_page?.toString() || '10'}
                    onPerPageChange={(value) => {
                        applyFilters(searchTerm, parseInt(value));
                    }}
                    onPageChange={handlePageChange}
                />
            </div>

            {/* View Modal */}
            <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
                {currentItem && <ViewPopup record={currentItem} />}
            </Dialog>

            <CrudFormModal
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                onSubmit={handleFormSubmit}
                formConfig={{
                    ...config.form,
                    modalSize: config.modalSize || config.form.modalSize,
                }}
                initialData={currentItem}
                title={formMode === 'create' ? t('Add New Currency') : formMode === 'edit' ? t('Edit Currency') : t('View Currency')}
                mode={formMode}
                description={config.description}
            />

            <CrudDeleteModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteConfirm}
                itemName={currentItem?.name || ''}
                entityName={t('currency')}
            />
        </PageTemplate>
    );
}