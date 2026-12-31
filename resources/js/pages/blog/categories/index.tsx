import BadgeUI from '@/components/badge-ui';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { CrudTable } from '@/components/CrudTable';
import InputError from '@/components/input-error';
import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pagination } from '@/components/ui/pagination';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { TableAction, TableColumn } from '@/types/crud';
import { router, usePage } from '@inertiajs/react';
import { Calendar, CheckCircle2, FileText, FolderTree, LayoutGrid, Plus, TrendingUp, XCircle } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ViewPopup from './view';

export default function BlogCategories() {
    const { t } = useTranslation();
    const { categories: backendCategories, stats, errors, auth } = usePage().props as any;
    const permissions = auth?.permissions || [];

    // Dialog states
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<any>(null);

    // Filter, Search & Pagination states
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive'>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [sortField, setSortField] = useState<string>('created_at');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        description: '',
        is_active: true,
        parent_id: null,
    });

    // Use categories from backend
    const allCategories = backendCategories || [];

    // Filter categories based on search term and status
    const filteredCategories = useMemo(() => {
        let list = [...allCategories];

        if (searchTerm.trim()) {
            const q = searchTerm.toLowerCase().trim();
            list = list.filter((c: any) => c.name?.toLowerCase().includes(q) || c.slug?.toLowerCase().includes(q));
        }

        if (selectedStatus === 'active') {
            list = list.filter((c: any) => c.is_active);
        } else if (selectedStatus === 'inactive') {
            list = list.filter((c: any) => !c.is_active);
        }

        return list;
    }, [allCategories, searchTerm, selectedStatus]);

    // Sorting
    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const sortedCategories = useMemo(() => {
        const list = [...filteredCategories];
        list.sort((a: any, b: any) => {
            let aVal = a[sortField];
            let bVal = b[sortField];

            if (sortField === 'post_count') {
                aVal = Number(a.post_count || 0);
                bVal = Number(b.post_count || 0);
            } else if (sortField === 'is_active') {
                aVal = a.is_active ? 1 : 0;
                bVal = b.is_active ? 1 : 0;
            } else if (sortField === 'name') {
                return sortDirection === 'asc' ? (a.name || '').localeCompare(b.name || '') : (b.name || '').localeCompare(a.name || '');
            } else if (sortField === 'created_at') {
                aVal = new Date(a.created_at).getTime();
                bVal = new Date(b.created_at).getTime();
            }

            if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
        return list;
    }, [filteredCategories, sortField, sortDirection]);

    // Pagination calculations
    const total = sortedCategories.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

    const paginatedCategories = useMemo(() => {
        const start = (safeCurrentPage - 1) * perPage;
        return sortedCategories.slice(start, start + perPage);
    }, [sortedCategories, safeCurrentPage, perPage]);

    const from = total > 0 ? (safeCurrentPage - 1) * perPage + 1 : 0;
    const to = Math.min(safeCurrentPage * perPage, total);

    // Reset pagination to page 1 on filter/search change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedStatus, perPage]);

    // Generate pagination links
    const paginationLinks = useMemo(() => {
        const links: any[] = [];

        links.push({
            url: safeCurrentPage > 1 ? `?page=${safeCurrentPage - 1}` : null,
            label: '&laquo; ' + t('Previous'),
            active: false,
        });

        for (let p = 1; p <= totalPages; p++) {
            if (totalPages <= 7 || p === 1 || p === totalPages || (p >= safeCurrentPage - 1 && p <= safeCurrentPage + 1)) {
                links.push({
                    url: `?page=${p}`,
                    label: String(p),
                    active: p === safeCurrentPage,
                });
            } else if ((p === safeCurrentPage - 2 && p > 1) || (p === safeCurrentPage + 2 && p < totalPages)) {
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

    // Page Actions (No Back Button)
    const pageActions = [
        {
            label: t('Create Category'),
            icon: <Plus className="h-4 w-4" />,
            variant: 'default' as const,
            onClick: () => {
                setFormData({
                    name: '',
                    slug: '',
                    description: '',
                    is_active: true,
                    parent_id: null,
                });
                setIsCreateDialogOpen(true);
            },
        },
    ];

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSwitchChange = (checked: boolean) => {
        setFormData((prev) => ({
            ...prev,
            is_active: checked,
        }));
    };

    // Toggle status directly from table row switch
    const toggleCategoryStatus = (category: any) => {
        router.put(
            route('blog.categories.update', category.id),
            {
                name: category.name,
                slug: category.slug,
                description: category.description,
                is_active: !category.is_active,
            },
            {
                preserveScroll: true,
                preserveState: true,
            },
        );
    };

    const handleView = (category: any) => {
        setSelectedCategory(category);
        setIsViewDialogOpen(true);
    };

    const handleEdit = (category: any) => {
        setSelectedCategory(category);
        setFormData({
            name: category.name || '',
            slug: category.slug || '',
            description: category.description || '',
            is_active: !!category.is_active,
            parent_id: category.parent_id || null,
        });
        setIsEditDialogOpen(true);
    };

    const handleDelete = (category: any) => {
        setSelectedCategory(category);
        setIsDeleteDialogOpen(true);
    };

    const handleCreateSubmit = () => {
        router.post(route('blog.categories.store'), formData, {
            onSuccess: () => {
                setIsCreateDialogOpen(false);
            },
        });
    };

    const handleEditSubmit = () => {
        router.put(route('blog.categories.update', selectedCategory.id), formData, {
            onSuccess: () => {
                setIsEditDialogOpen(false);
            },
        });
    };

    const handleDeleteConfirm = () => {
        if (!selectedCategory) return;
        router.delete(route('blog.categories.destroy', selectedCategory.id), {
            onSuccess: () => {
                setIsDeleteDialogOpen(false);
                setSelectedCategory(null);
            },
            onError: () => {
                setIsDeleteDialogOpen(false);
            },
        });
    };

    // Generate slug from name
    const generateSlug = () => {
        const slug = formData.name
            .toLowerCase()
            .replace(/[^\w\s-]/g, '')
            .replace(/\s+/g, '-');

        setFormData((prev) => ({
            ...prev,
            slug,
        }));
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        if ((window as any).appSettings?.formatDate) {
            return (window as any).appSettings.formatDate(dateString);
        }
        if ((window as any).appSettings?.formatDateTimeSimple) {
            return (window as any).appSettings.formatDateTimeSimple(dateString, false);
        }
        if ((window as any).appSettings?.formatDateTime) {
            return (window as any).appSettings.formatDateTime(dateString, false);
        }
        return new Date(dateString).toLocaleDateString();
    };

    // Filter helpers
    const hasActiveFilters = () => {
        return selectedStatus !== 'all' || searchTerm.trim() !== '';
    };

    const activeFilterCount = () => {
        return (selectedStatus !== 'all' ? 1 : 0) + (searchTerm.trim() !== '' ? 1 : 0);
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setSelectedStatus('all');
        setCurrentPage(1);
    };

    // Status Tabs
    const statusTabs = [
        {
            value: 'all',
            label: t('All'),
            icon: <LayoutGrid className="h-4 w-4" />,
            count: allCategories.length,
        },
        {
            value: 'active',
            label: t('Active'),
            icon: <CheckCircle2 className="h-4 w-4" />,
            count: allCategories.filter((c: any) => c.is_active).length,
        },
        {
            value: 'inactive',
            label: t('Inactive'),
            icon: <XCircle className="h-4 w-4" />,
            count: allCategories.filter((c: any) => !c.is_active).length,
        },
    ];

    // CrudTable Columns - Slug & Description removed, Switch for Status, Calendar for Date
    const columns: TableColumn[] = [
        {
            key: 'name',
            label: t('Category'),
            sortable: true,
            render: (value: string, row: any) => (
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                        <FolderTree className="h-4 w-4" />
                    </div>
                    <span className="font-medium text-zinc-900 dark:text-white">{row.name}</span>
                </div>
            ),
        },
        {
            key: 'post_count',
            label: t('Posts'),
            sortable: true,
            render: (value: any, row: any) => (
                <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/35">
                    {t('{{count}} posts', { count: row.post_count ?? 0 })}
                </BadgeUI>
            ),
        },
        {
            key: 'is_active',
            label: t('Status'),
            sortable: true,
            render: (value: any, row: any) => (
                <div className="flex items-center gap-2">
                    <Switch checked={!!row.is_active} onCheckedChange={() => toggleCategoryStatus(row)} aria-label={t('Toggle Status')} />
                    <span className="text-muted-foreground text-xs font-medium">{row.is_active ? t('Active') : t('Inactive')}</span>
                </div>
            ),
        },
        {
            key: 'created_at',
            label: t('Created At'),
            sortable: true,
            type: 'date',
        },
    ];

    // CrudTable Actions
    const tableActions: TableAction[] = [
        {
            action: 'view',
            label: t('View'),
            icon: 'Eye',
        },
        {
            action: 'edit',
            label: t('Edit'),
            icon: 'Edit',
        },
        {
            action: 'delete',
            label: t('Delete'),
            icon: 'Trash2',
            className: 'text-destructive hover:bg-destructive/10 dark:text-red-400',
        },
    ];

    const handleTableAction = (action: string, row: any) => {
        switch (action) {
            case 'view':
                handleView(row);
                break;
            case 'edit':
                handleEdit(row);
                break;
            case 'delete':
                handleDelete(row);
                break;
        }
    };

    return (
        <PageTemplate
            title={t('Blog Categories')}
            description={t('Organize and manage categories for your blog posts.')}
            url="/blog/categories"
            actions={pageActions}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Blog System'), href: route('blog.index') },
                { title: t('Blog Categories') },
            ]}
        >
            <div className="space-y-4 sm:space-y-6">
                {/* 1. TOP KPI STATS CARDS - Exact Global STOFLIO SaaS Style */}
                <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {/* Card 1: Total Categories */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-blue-900/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Categories')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats?.total ?? allCategories.length}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">{t('All blog categories')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-blue-100 p-2.5 sm:p-3 dark:bg-blue-900/40">
                                <FolderTree className="h-6 w-6 text-blue-600 sm:h-7 sm:w-7 dark:text-blue-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Active Categories */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-emerald-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Active Categories')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">
                                    {stats?.active ?? allCategories.filter((c: any) => c.is_active).length}
                                </p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        {t('{{percent}}% active rate', {
                                            percent:
                                                (stats?.total || allCategories.length) > 0
                                                    ? Math.round(
                                                          (((stats?.active ?? allCategories.filter((c: any) => c.is_active).length) || 0) /
                                                              (stats?.total || allCategories.length)) *
                                                              100,
                                                      )
                                                    : 0,
                                        })}
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-emerald-100 p-2.5 sm:p-3 dark:bg-emerald-900/40">
                                <CheckCircle2 className="h-6 w-6 text-emerald-600 sm:h-7 sm:w-7 dark:text-emerald-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Most Popular */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-amber-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-amber-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Most Popular')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats?.mostPopular || 0}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400">{t('Max posts in category')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-amber-100 p-2.5 sm:p-3 dark:bg-amber-900/40">
                                <TrendingUp className="h-6 w-6 text-amber-600 sm:h-7 sm:w-7 dark:text-amber-400" />
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Avg Posts */}
                    <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-purple-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Avg. Posts')}</p>
                                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats?.avgPosts || 0}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-purple-600 dark:text-purple-400">{t('Per category average')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-purple-100 p-2.5 sm:p-3 dark:bg-purple-900/40">
                                <FileText className="h-6 w-6 text-purple-600 sm:h-7 sm:w-7 dark:text-purple-400" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. SEARCH, STATUS TABS & FILTER BAR IN GLOBAL CARD CONTAINER */}
                <div className="mb-4 rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <SearchAndFilterBar
                        searchTerm={searchTerm}
                        onSearchChange={setSearchTerm}
                        onSearch={(e) => e.preventDefault()}
                        searchPlaceholder={t('Search categories by name...')}
                        statusTabs={statusTabs}
                        activeStatusTab={selectedStatus}
                        onStatusTabChange={(value: any) => setSelectedStatus(value)}
                        hasActiveFilters={hasActiveFilters}
                        activeFilterCount={activeFilterCount}
                        onResetFilters={handleResetFilters}
                    />
                </div>

                {/* 3. CRUD TABLE & PAGINATION CONTAINER */}
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <CrudTable
                        columns={columns}
                        actions={tableActions}
                        data={paginatedCategories}
                        from={from}
                        onAction={handleTableAction}
                        sortField={sortField}
                        sortDirection={sortDirection}
                        onSort={handleSort}
                        permissions={permissions}
                    />
                    <Pagination
                        from={from}
                        to={to}
                        total={total}
                        links={paginationLinks}
                        entityName={t('categories')}
                        perPageOptions={[10, 25, 50, 100]}
                        currentPerPage={perPage.toString()}
                        onPerPageChange={(val) => {
                            setPerPage(parseInt(val, 10));
                            setCurrentPage(1);
                        }}
                        onPageChange={(url) => {
                            if (url) {
                                const match = url.match(/[?&]page=(\d+)/);
                                if (match && match[1]) {
                                    setCurrentPage(parseInt(match[1], 10));
                                }
                            }
                        }}
                    />
                </div>
            </div>

            {/* Category View Modal (Show popup) */}
            <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
                {selectedCategory && <ViewPopup record={selectedCategory} />}
            </Dialog>

            {/* Create Category Dialog */}
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>{t('Create Category')}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="grid gap-1.5">
                            <Label htmlFor="name" required>
                                {t('Category Name')}
                            </Label>
                            <Input
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                onBlur={generateSlug}
                                placeholder={t('e.g. Technology, Lifestyle')}
                                aria-invalid={!!errors.name}
                            />
                            <InputError message={errors.name} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="slug">{t('Slug')}</Label>
                            <Input
                                id="slug"
                                name="slug"
                                value={formData.slug}
                                onChange={handleInputChange}
                                placeholder={t('auto-generated-slug')}
                                className="font-mono text-sm"
                                aria-invalid={!!errors.slug}
                            />
                            <InputError message={errors.slug} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="description">{t('Description')}</Label>
                            <Textarea
                                id="description"
                                name="description"
                                rows={3}
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder={t('Brief description of this category...')}
                                aria-invalid={!!errors.description}
                            />
                            <InputError message={errors.description} />
                        </div>
                        <div className="flex items-center justify-between rounded-lg border p-3">
                            <div className="space-y-0.5">
                                <Label htmlFor="is_active">{t('Active Status')}</Label>
                                <p className="text-muted-foreground text-xs">{t('Enable this category for blog posts')}</p>
                            </div>
                            <Switch id="is_active" checked={formData.is_active} onCheckedChange={handleSwitchChange} />
                        </div>
                    </div>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                            {t('Cancel')}
                        </Button>
                        <Button onClick={handleCreateSubmit}>{t('Create')}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Category Dialog - No Switch as requested */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>{t('Edit Category')}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        <div className="grid gap-1.5">
                            <Label htmlFor="edit-name" required>
                                {t('Category Name')}
                            </Label>
                            <Input id="edit-name" name="name" value={formData.name} onChange={handleInputChange} aria-invalid={!!errors.name} />
                            <InputError message={errors.name} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="edit-slug">{t('Slug')}</Label>
                            <Input
                                id="edit-slug"
                                name="slug"
                                value={formData.slug}
                                onChange={handleInputChange}
                                className="font-mono text-sm"
                                aria-invalid={!!errors.slug}
                            />
                            <InputError message={errors.slug} />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="edit-description">{t('Description')}</Label>
                            <Textarea
                                id="edit-description"
                                name="description"
                                rows={3}
                                value={formData.description}
                                onChange={handleInputChange}
                                aria-invalid={!!errors.description}
                            />
                            <InputError message={errors.description} />
                        </div>
                    </div>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                            {t('Cancel')}
                        </Button>
                        <Button onClick={handleEditSubmit}>{t('Update')}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Modal using Global CrudDeleteModal */}
            <CrudDeleteModal
                isOpen={isDeleteDialogOpen}
                onClose={() => setIsDeleteDialogOpen(false)}
                onConfirm={handleDeleteConfirm}
                itemName={selectedCategory?.name || ''}
                entityName={t('Blog Category')}
            />
        </PageTemplate>
    );
}
