import React, { useState, useMemo } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
  Plus,
  Download,
  BookOpen,
  Eye,
  Calendar,
  User,
  CheckCircle2,
  TrendingUp,
  Star,
  FileText,
  LayoutGrid,
  FileEdit,
  Clock
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { usePermissions } from '@/hooks/usePermissions';
import { CrudTable } from '@/components/CrudTable';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Pagination } from '@/components/ui/pagination';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import BadgeUI from '@/components/badge-ui';
import RandomBadgeUI from '@/components/random-badge-ui';
import { TableColumn, TableAction } from '@/types/crud';

interface BlogPost {
  id: number;
  title: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  featured_image?: string;
  status: string;
  is_featured?: boolean;
  views?: number;
  published_at?: string;
  created_at?: string;
  category_id?: number | string;
  category?: {
    id: number;
    name: string;
  };
  author?: {
    id: number;
    name: string;
  };
  [key: string]: unknown;
}

interface BlogStats {
  total_posts?: number;
  published_posts?: number;
  total_views?: number;
  avg_views_per_post?: number;
}

interface BlogPageProps {
  blogs?: BlogPost[];
  stats?: BlogStats;
  auth?: {
    permissions?: string[];
  };
  [key: string]: unknown;
}

interface PaginationLinkItem {
  url: string | null;
  label: string;
  active: boolean;
}

export default function Blog() {
  const { t } = useTranslation();
  const { blogs = [], stats = {}, auth } = usePage<BlogPageProps>().props;
  const { hasPermission } = usePermissions();
  const permissions = auth?.permissions || [];

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('_empty_');
  const [selectedCategory, setSelectedCategory] = useState('_empty_');
  const [selectedFeatured, setSelectedFeatured] = useState('_empty_');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Sorting State
  const [sortField, setSortField] = useState('created_at');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Page Header Actions
  const pageActions = [];

  if (hasPermission('view-blog')) {
    pageActions.push({
      label: t('Export'),
      icon: <Download className="h-4 w-4" />,
      variant: 'outline' as const,
      onClick: () => window.open(route('blog.export'), '_blank')
    });
  }

  if (hasPermission('create-blog')) {
    pageActions.push({
      label: t('Create Blog'),
      icon: <Plus className="h-4 w-4" />,
      variant: 'default' as const,
      onClick: () => router.visit(route('blog.create'))
    });
  }

  // Extract unique categories for filter
  const categoryOptions = useMemo(() => {
    const map = new Map<string, string>();
    blogs.forEach((post: BlogPost) => {
      if (post.category?.id && post.category?.name) {
        map.set(String(post.category.id), post.category.name);
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [blogs]);

  // Compute status counts
  const statusCounts = useMemo(() => {
    let published = 0;
    let draft = 0;
    let scheduled = 0;
    blogs.forEach((post: BlogPost) => {
      if (post.status === 'published') published++;
      else if (post.status === 'draft') draft++;
      else if (post.status === 'scheduled') scheduled++;
    });
    return {
      all: blogs.length,
      published,
      draft,
      scheduled,
    };
  }, [blogs]);

  // Filtered & Sorted Blogs
  const filteredBlogs = useMemo(() => {
    return blogs.filter((post: BlogPost) => {
      // Search term
      if (searchTerm) {
        const query = searchTerm.toLowerCase();
        const titleMatch = post.title?.toLowerCase().includes(query);
        const excerptMatch = post.excerpt?.toLowerCase().includes(query);
        const authorMatch = post.author?.name?.toLowerCase().includes(query);
        const categoryMatch = post.category?.name?.toLowerCase().includes(query);
        if (!titleMatch && !excerptMatch && !authorMatch && !categoryMatch) {
          return false;
        }
      }

      // Status Filter
      if (selectedStatus !== '_empty_' && post.status !== selectedStatus) {
        return false;
      }

      // Category Filter
      if (selectedCategory !== '_empty_' && String(post.category_id) !== selectedCategory) {
        return false;
      }

      // Featured Filter
      if (selectedFeatured !== '_empty_') {
        const isFeatured = Boolean(post.is_featured);
        if (selectedFeatured === 'featured' && !isFeatured) return false;
        if (selectedFeatured === 'standard' && isFeatured) return false;
      }

      return true;
    }).sort((a: BlogPost, b: BlogPost) => {
      const valA = a[sortField];
      const valB = b[sortField];

      if (sortField === 'title') {
        const strA = typeof valA === 'string' ? valA.toLowerCase() : '';
        const strB = typeof valB === 'string' ? valB.toLowerCase() : '';
        return sortDirection === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
      } else if (sortField === 'views') {
        const numA = Number(valA || 0);
        const numB = Number(valB || 0);
        return sortDirection === 'asc' ? numA - numB : numB - numA;
      } else if (sortField === 'created_at' || sortField === 'published_at') {
        const timeA = new Date((valA as string) || 0).getTime();
        const timeB = new Date((valB as string) || 0).getTime();
        return sortDirection === 'asc' ? timeA - timeB : timeB - timeA;
      }

      return 0;
    });
  }, [blogs, searchTerm, selectedStatus, selectedCategory, selectedFeatured, sortField, sortDirection]);

  // Paginated Data
  const totalItems = filteredBlogs.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const paginatedBlogs = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return filteredBlogs.slice(start, start + perPage);
  }, [filteredBlogs, currentPage, perPage]);

  const from = totalItems > 0 ? (currentPage - 1) * perPage + 1 : 0;
  const to = Math.min(currentPage * perPage, totalItems);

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

  // Status Tab Definitions
  const statusTabs = [
    {
      label: t('All'),
      value: '_empty_',
      icon: <LayoutGrid className="h-4 w-4" />,
      count: statusCounts.all,
    },
    {
      label: t('Published'),
      value: 'published',
      icon: <CheckCircle2 className="h-4 w-4" />,
      count: statusCounts.published,
    },
    {
      label: t('Draft'),
      value: 'draft',
      icon: <FileEdit className="h-4 w-4" />,
      count: statusCounts.draft,
    },
    {
      label: t('Scheduled'),
      value: 'scheduled',
      icon: <Clock className="h-4 w-4" />,
      count: statusCounts.scheduled,
    },
  ];

  // Additional Filter Options
  const filterOptions = [
    {
      name: 'category',
      label: t('Category'),
      type: 'select' as const,
      value: selectedCategory,
      options: [
        { value: '_empty_', label: t('All Categories') },
        ...categoryOptions,
      ],
      onChange: (val: string) => {
        setSelectedCategory(val);
        setCurrentPage(1);
      },
    },
    {
      name: 'featured',
      label: t('Type'),
      type: 'select' as const,
      value: selectedFeatured,
      options: [
        { value: '_empty_', label: t('All Posts') },
        { value: 'featured', label: t('Featured Only') },
        { value: 'standard', label: t('Standard Only') },
      ],
      onChange: (val: string) => {
        setSelectedFeatured(val);
        setCurrentPage(1);
      },
    },
  ];

  // Check if any filters are active
  const hasActiveFilters = () => {
    return (
      searchTerm !== '' ||
      selectedStatus !== '_empty_' ||
      selectedCategory !== '_empty_' ||
      selectedFeatured !== '_empty_'
    );
  };

  // Count active filters
  const activeFilterCount = () => {
    return (
      (searchTerm ? 1 : 0) +
      (selectedStatus !== '_empty_' ? 1 : 0) +
      (selectedCategory !== '_empty_' ? 1 : 0) +
      (selectedFeatured !== '_empty_' ? 1 : 0)
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    if (e) e.preventDefault();
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('_empty_');
    setSelectedCategory('_empty_');
    setSelectedFeatured('_empty_');
    setCurrentPage(1);
  };

  const handleStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return (
          <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 font-medium text-xs">
            {t('Published')}
          </BadgeUI>
        );
      case 'scheduled':
        return (
          <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400 font-medium text-xs">
            {t('Scheduled')}
          </BadgeUI>
        );
      case 'draft':
      default:
        return (
          <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400 font-medium text-xs">
            {t('Draft')}
          </BadgeUI>
        );
    }
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return '-';
    if (typeof window !== 'undefined' && window.appSettings) {
      if (window.appSettings.formatDateTimeSimple) {
        return window.appSettings.formatDateTimeSimple(dateString, false) || dateString;
      }
      if (window.appSettings.formatDateTime) {
        return window.appSettings.formatDateTime(dateString, false) || dateString;
      }
    }
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return String(dateString);
    }
  };

  // Table Columns
  const columns: TableColumn[] = [
    {
      key: 'title',
      label: t('Article'),
      sortable: true,
      render: (value: string, row: BlogPost) => {
        const imageUrl = row.featured_image ? getImageUrl(row.featured_image) : null;
        return (
          <div className="flex items-center gap-3">
            <div className="relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-xl overflow-hidden border border-border/80 bg-muted/30 flex items-center justify-center">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={value}
                  className="h-full w-full object-cover"
                />
              ) : (
                <FileText className="h-5 w-5 text-muted-foreground opacity-60" />
              )}
              {row.is_featured && (
                <div className="absolute top-1 right-1 p-0.5 rounded-full bg-amber-500 text-white shadow-xs">
                  <Star className="h-2.5 w-2.5 fill-current" />
                </div>
              )}
            </div>
            <div className="min-w-0 max-w-xs sm:max-w-sm md:max-w-md">
              <span className="font-semibold text-zinc-900 dark:text-white truncate block text-sm">
                {value}
              </span>
              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {row.author?.name || t('Unknown')}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(row.published_at || row.created_at)}
                </span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'category',
      label: t('Category'),
      sortable: false,
      render: (_: unknown, row: BlogPost) => {
        return row.category ? (
          <RandomBadgeUI name={row.category.name} />
        ) : (
          <span className="text-xs text-muted-foreground">{t('Uncategorized')}</span>
        );
      },
    },
    {
      key: 'status',
      label: t('Status'),
      sortable: false,
      render: (value: string) => handleStatusBadge(value),
    },
    {
      key: 'views',
      label: t('Views'),
      sortable: true,
      render: (value: unknown) => (
        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-foreground">
          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
          <span>{Number(value || 0).toLocaleString()}</span>
        </div>
      ),
    },
    {
      key: 'published_at',
      label: t('Publish Date'),
      sortable: true,
      type: 'date',
    },
  ];

  // Table Actions
  const tableActions: TableAction[] = [
    {
      label: t('View'),
      icon: 'Eye',
      action: 'view',
    },
    {
      label: t('Edit'),
      icon: 'Edit',
      action: 'edit',
    },
    {
      label: t('Delete'),
      icon: 'Trash2',
      action: 'delete',
      danger: true,
    },
  ];

  const handleTableAction = (action: string, row: BlogPost) => {
    if (action === 'view') {
      router.visit(route('blog.show', row.id));
    } else if (action === 'edit') {
      router.visit(route('blog.edit', row.id));
    } else if (action === 'delete') {
      setSelectedPost(row);
      setIsDeleteDialogOpen(true);
    }
  };

  const handleDeleteConfirm = () => {
    if (!selectedPost?.id) return;
    router.delete(route('blog.destroy', selectedPost.id), {
      onSuccess: () => {
        setIsDeleteDialogOpen(false);
        setSelectedPost(null);
      },
    });
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  return (
    <PageTemplate
      title={t('Blog System')}
      description={t('Publish compelling articles, manage post categories, and monitor readership metrics')}
      url="/blog"
      actions={pageActions}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Blog System') },
      ]}
    >
      <div className="space-y-6">
        {/* KPI Metrics Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Total Posts */}
          <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs transition-shadow duration-200 hover:shadow-md dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-primary/10 dark:bg-primary/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">{t('Total Posts')}</p>
                <p className="text-xl font-bold text-foreground sm:text-2xl">
                  {stats?.totalPosts ?? blogs.length}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-primary">
                    {t('All created articles')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-primary/10 p-2.5 text-primary dark:bg-primary/20 sm:p-3">
                <BookOpen className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
            </div>
          </div>

          {/* Card 2: Published Posts */}
          <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs transition-shadow duration-200 hover:shadow-md dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-50 dark:bg-emerald-950/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">{t('Published Posts')}</p>
                <p className="text-xl font-bold text-foreground sm:text-2xl">
                  {stats?.publishedPosts ?? statusCounts.published}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {stats?.totalPosts > 0
                      ? `${Math.round(((stats.publishedPosts || 0) / stats.totalPosts) * 100)}% ${t('published rate')}`
                      : t('Live on storefront')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-emerald-100 p-2.5 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400 sm:p-3">
                <CheckCircle2 className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
            </div>
          </div>

          {/* Card 3: Total Views */}
          <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs transition-shadow duration-200 hover:shadow-md dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 dark:bg-blue-900/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">{t('Total Views')}</p>
                <p className="text-xl font-bold text-foreground sm:text-2xl">
                  {stats?.totalViews ? Number(stats.totalViews).toLocaleString() : '0'}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    {t('All-time readership views')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-blue-100 p-2.5 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 sm:p-3">
                <Eye className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
            </div>
          </div>

          {/* Card 4: Avg. Views / Post */}
          <div className="relative overflow-hidden rounded-xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs transition-shadow duration-200 hover:shadow-md dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-50 dark:bg-purple-950/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-muted-foreground">{t('Avg. Views / Post')}</p>
                <p className="text-xl font-bold text-foreground sm:text-2xl">
                  {stats?.avgViews ?? 0}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                    {t('Average reads per article')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-purple-100 p-2.5 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400 sm:p-3">
                <TrendingUp className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="rounded-lg border bg-white shadow-sm dark:bg-gray-900">
          <SearchAndFilterBar
            searchTerm={searchTerm}
            onSearchChange={(val) => {
              setSearchTerm(val);
              setCurrentPage(1);
            }}
            onSearch={handleSearch}
            searchPlaceholder={t('Search posts by title, excerpt, or author...')}
            statusTabs={statusTabs}
            activeStatusTab={selectedStatus}
            onStatusTabChange={(tab) => {
              setSelectedStatus(tab);
              setCurrentPage(1);
            }}
            filters={filterOptions}
            hasActiveFilters={hasActiveFilters}
            activeFilterCount={activeFilterCount}
            onResetFilters={handleResetFilters}
          />
        </div>

        {/* List Table Section */}
        <div className="bg-white rounded-lg shadow-sm border border-border overflow-hidden dark:bg-gray-900">
          <CrudTable
            columns={columns}
            actions={tableActions}
            data={paginatedBlogs}
            from={from}
            onAction={handleTableAction}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            permissions={permissions}
            entityPermissions={{
              view: 'view-blog',
              create: 'create-blog',
              edit: 'edit-blog',
              delete: 'delete-blog',
            }}
          />

          {/* Pagination */}
          <Pagination
            from={from}
            to={to}
            total={totalItems}
            currentPage={currentPage}
            lastPage={totalPages}
            links={paginationLinks}
            entityName={t('articles')}
            currentPerPage={perPage.toString()}
            onPerPageChange={(value) => {
              setPerPage(parseInt(value, 10));
              setCurrentPage(1);
            }}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <CrudDeleteModal
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setSelectedPost(null);
        }}
        onConfirm={handleDeleteConfirm}
        entityName={t('blog post')}
      />
    </PageTemplate>
  );
}