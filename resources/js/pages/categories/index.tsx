import React, { useState, useMemo, useEffect } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
  Plus,
  Download,
  Folder,
  FolderTree,
  Eye,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Layers,
  Tag,
  GitFork,
  ArrowUpRight,
  Package,
  Calendar,
  Sparkles,
  ChevronRight,
  ChevronDown,
  ChevronsUpDown,
  FolderPlus,
  CornerDownRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import BadgeUI from '@/components/badge-ui';
import { CrudDeleteModal } from '@/components/CrudDeleteModal';
import { SearchAndFilterBar } from '@/components/ui/search-and-filter-bar';
import { Pagination } from '@/components/ui/pagination';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { usePermissions } from '@/hooks/usePermissions';
import { toast } from '@/components/custom-toast';
import { cn } from '@/lib/utils';

interface SubcategoryTreeNodeProps {
  node: any;
  parentName: string;
  depth: number;
  onAddSubcategory: (parentId: number) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (item: any) => void;
  t: (key: string, options?: any) => string;
  hasPermission: (perm: string) => boolean;
}

function SubcategoryTreeNode({
  node,
  parentName,
  depth,
  onAddSubcategory,
  onView,
  onEdit,
  onDelete,
  t,
  hasPermission,
}: SubcategoryTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasNestedChildren = node.children && node.children.length > 0;
  const isNested = depth > 1;

  return (
    <div className="relative group">
      {/* Horizontal elbow tree connector */}
      <div
        className={cn(
          "absolute -left-6 rtl:-right-6 rtl:left-auto top-5 sm:top-6 w-6 h-px border-t-2 border-dashed",
          isNested
            ? "border-amber-500/40 dark:border-amber-500/50"
            : "border-primary/30 dark:border-primary/40"
        )}
      />

      {/* Subcategory Row Card */}
      <div
        className={cn(
          "rounded-xl border shadow-2xs transition-all duration-200 hover:shadow-xs flex flex-wrap items-center justify-between gap-3",
          isNested
            ? "border-amber-500/30 bg-card/90 dark:bg-zinc-900/80 p-2.5 sm:p-3 hover:border-amber-500/60"
            : "border-border/80 bg-card p-3 sm:p-3.5 hover:border-primary/40"
        )}
      >
        {/* Subcategory Info */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Subcategory Icon / Image */}
          <div
            className={cn(
              "relative shrink-0 overflow-hidden rounded-lg border flex items-center justify-center shadow-2xs",
              isNested
                ? "h-9 w-9 border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                : "h-10 w-10 border-border/80 bg-amber-500/10 text-amber-600 dark:text-amber-400"
            )}
          >
            {node.image ? (
              <img
                src={getImageUrl(node.image)}
                alt={node.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <GitFork className={isNested ? "h-4 w-4" : "h-4.5 w-4.5"} />
            )}
          </div>

          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onView(node.id)}
                className="text-sm font-semibold text-foreground hover:text-primary transition-colors text-left rtl:text-right truncate block"
              >
                {node.name}
              </button>

              <BadgeUI
                className={cn(
                  "font-medium gap-1.5",
                  isNested
                    ? "bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/30 dark:text-purple-400 text-[11px]"
                    : "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400 text-xs"
                )}
              >
                <GitFork className="h-3 w-3" />
                {isNested ? t('Child Subcategory') : t('Subcategory')}
              </BadgeUI>

              {parentName && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <CornerDownRight className="h-3 w-3 text-muted-foreground/60" />
                  <span className="font-medium text-muted-foreground">{parentName}</span>
                </span>
              )}

              {hasNestedChildren && (
                <button
                  type="button"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-50 text-sky-700 hover:bg-sky-100 ring-1 ring-sky-600/20 dark:bg-sky-950/30 dark:text-sky-300 dark:hover:bg-sky-900/40 transition-colors cursor-pointer"
                  title={t('Toggle nested subcategories')}
                >
                  {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                  <span>{t('{{count}} Nested', { count: node.children.length })}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <BadgeUI className="font-mono bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400 text-[11px]">
                /{node.slug}
              </BadgeUI>
            </div>
          </div>
        </div>

        {/* Subcategory Metrics & Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 ms-auto">
          <BadgeUI className="bg-zinc-100 text-zinc-700 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-300 gap-1.5 font-medium text-xs">
            <Package className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{t('{{count}} Products', { count: node.products_count || 0 })}</span>
          </BadgeUI>

          <span title={t('Display sort order')}>
            <BadgeUI className="font-mono bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400 hidden sm:inline-flex text-xs">
              #{node.sort_order ?? 0}
            </BadgeUI>
          </span>

          <BadgeUI
            className={
              node.is_active
                ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 font-medium text-xs'
                : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/30 dark:text-red-400 font-medium text-xs'
            }
          >
            {node.is_active ? t('Active') : t('Inactive')}
          </BadgeUI>

          {/* Add Subcategory Shortcut Button for this subcategory */}
          {hasPermission('create-categories') && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddSubcategory(node.id)}
              className="h-7 gap-1 px-2 text-xs font-medium border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
              title={t('Add child category under "{{name}}"', { name: node.name })}
            >
              <Plus className="h-3 w-3" />
              <span className="hidden md:inline">{t('Add Child')}</span>
            </Button>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-1 border-l border-border/70 pl-1.5 rtl:border-r rtl:border-l-0 rtl:pr-1.5 rtl:pl-0">
            {hasPermission('view-categories') && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                      onClick={() => onView(node.id)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{t('View Details')}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}

            {hasPermission('edit-categories') && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                      onClick={() => onEdit(node.id)}
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{t('Edit Subcategory')}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}

            {hasPermission('delete-categories') && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                      onClick={() => onDelete(node)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{t('Delete')}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>
      </div>

      {/* Recursive Nested Children Branch */}
      {hasNestedChildren && isExpanded && (
        <div className="relative ml-4 pl-6 rtl:mr-4 rtl:ml-0 rtl:pr-6 border-l-2 border-dashed border-amber-500/30 dark:border-amber-500/40 space-y-2.5 mt-2.5 rtl:border-r-2 rtl:border-l-0">
          {node.children.map((childNode: any) => (
            <SubcategoryTreeNode
              key={childNode.id}
              node={childNode}
              parentName={node.name}
              depth={depth + 1}
              onAddSubcategory={onAddSubcategory}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
              t={t}
              hasPermission={hasPermission}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Categories() {
  const { t } = useTranslation();
  const { categories = [], stats = { total: 0, active: 0, parent: 0, sub: 0 }, auth, globalSettings } = usePage().props as any;
  const { hasPermission } = usePermissions();

  const [categoryToDelete, setCategoryToDelete] = useState<any | null>(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('_empty_');
  const [selectedParent, setSelectedParent] = useState<string>('_empty_');

  // Pagination state (paginates by Root categories)
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Expanded root categories state
  const [expandedCategories, setExpandedCategories] = useState<Record<number, boolean>>({});

  // Expand all by default on load
  useEffect(() => {
    const initialExpanded: Record<number, boolean> = {};
    categories.forEach((cat: any) => {
      if (!cat.parent_id) {
        initialExpanded[cat.id] = true;
      }
    });
    setExpandedCategories(initialExpanded);
  }, [categories]);

  const toggleExpand = (id: number) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleExpandAll = () => {
    const allExpanded: Record<number, boolean> = {};
    categories.forEach((cat: any) => {
      if (!cat.parent_id) {
        allExpanded[cat.id] = true;
      }
    });
    setExpandedCategories(allExpanded);
  };

  const handleCollapseAll = () => {
    setExpandedCategories({});
  };

  // List of unique parent categories for filter dropdown
  const parentOptions = useMemo(() => {
    return [
      { value: '_empty_', label: t('All Parent Categories') },
      ...categories.map((c: any) => ({
        value: String(c.id),
        label: c.parent_id ? `— ${c.name}` : c.name,
      })),
    ];
  }, [categories, t]);

  // Construct full hierarchical tree with arbitrary depth support
  const categoryTreeData = useMemo(() => {
    // 1. Build a map of all categories with empty children arrays
    const categoryMap = new Map<number, any>();
    categories.forEach((cat: any) => {
      categoryMap.set(cat.id, {
        ...cat,
        children: [],
      });
    });

    // 2. Separate into root nodes and true orphan nodes (whose parent_id is missing from categoryMap)
    const allRoots: any[] = [];
    const trueOrphans: any[] = [];

    categoryMap.forEach((node) => {
      if (!node.parent_id) {
        allRoots.push(node);
      } else {
        const parent = categoryMap.get(node.parent_id);
        if (parent) {
          node.parentCategory = parent;
          parent.children.push(node);
        } else {
          trueOrphans.push(node);
        }
      }
    });

    // 3. Helper to count all descendants recursively
    const countTotalDescendants = (node: any): number => {
      if (!node.children || node.children.length === 0) return 0;
      return node.children.reduce((acc: number, child: any) => acc + 1 + countTotalDescendants(child), 0);
    };

    // 4. Recursive sort by sort_order then name
    const sortTree = (nodes: any[]) => {
      nodes.sort((a, b) => {
        const orderA = a.sort_order ?? 0;
        const orderB = b.sort_order ?? 0;
        if (orderA !== orderB) return orderA - orderB;
        return (a.name || '').localeCompare(b.name || '');
      });
      nodes.forEach((n) => {
        if (n.children && n.children.length > 0) {
          sortTree(n.children);
        }
      });
    };
    sortTree(allRoots);
    sortTree(trueOrphans);

    // 5. Filter helpers
    const matchesSearch = (item: any) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase().trim();
      return (
        item.name?.toLowerCase().includes(q) ||
        item.slug?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
      );
    };

    const matchesStatus = (item: any) => {
      if (selectedStatus === 'all') return true;
      if (selectedStatus === 'active') return Boolean(item.is_active);
      if (selectedStatus === 'inactive') return !item.is_active;
      return true;
    };

    const matchesLevel = (item: any) => {
      if (selectedLevel === '_empty_') return true;
      const isRoot = !item.parent_id;
      if (selectedLevel === 'root') return isRoot;
      if (selectedLevel === 'sub') return !isRoot;
      return true;
    };

    // Recursive node filter
    const filterNode = (node: any): any | null => {
      const filteredChildren = (node.children || [])
        .map((child: any) => filterNode(child))
        .filter(Boolean);

      const directMatch = matchesSearch(node) && matchesStatus(node) && matchesLevel(node);

      if (directMatch || filteredChildren.length > 0) {
        return {
          ...node,
          children: filteredChildren,
          hasDirectMatch: directMatch,
          totalDescendants: countTotalDescendants(node),
        };
      }
      return null;
    };

    // Filter by selected parent if applicable
    let rootsToFilter = allRoots;
    if (selectedParent && selectedParent !== '_empty_') {
      const parentIdNum = Number(selectedParent);
      const targetRoot = allRoots.find((r: any) => Number(r.id) === parentIdNum);
      if (targetRoot) {
        rootsToFilter = [targetRoot];
      } else {
        // Find which root tree contains this selectedParent
        const targetNode = categoryMap.get(parentIdNum);
        if (targetNode) {
          let rootAncestor = targetNode;
          while (rootAncestor.parent_id && categoryMap.get(rootAncestor.parent_id)) {
            rootAncestor = categoryMap.get(rootAncestor.parent_id);
          }
          rootsToFilter = [rootAncestor];
        }
      }
    }

    const tree: any[] = rootsToFilter
      .map((root: any) => filterNode(root))
      .filter(Boolean);

    // True orphan subcategories (missing parent entirely from database)
    const filteredOrphans = trueOrphans.filter((orphan: any) => {
      return matchesSearch(orphan) && matchesStatus(orphan) && matchesLevel(orphan);
    });

    const countAllSubs = (nodes: any[]): number => {
      return nodes.reduce((acc: number, node: any) => {
        return acc + (node.parent_id ? 1 : 0) + countAllSubs(node.children || []);
      }, 0);
    };

    return {
      tree,
      orphanSubs: filteredOrphans,
      totalRoots: tree.length,
      totalSubs: countAllSubs(tree) + filteredOrphans.length,
    };
  }, [categories, searchTerm, selectedStatus, selectedLevel, selectedParent]);

  // Paginate by Root categories
  const totalRoots = categoryTreeData.tree.length;
  const totalPages = Math.ceil(totalRoots / perPage) || 1;
  const paginatedRoots = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return categoryTreeData.tree.slice(start, start + perPage);
  }, [categoryTreeData.tree, currentPage, perPage]);

  const from = totalRoots > 0 ? (currentPage - 1) * perPage + 1 : 0;
  const to = Math.min(currentPage * perPage, totalRoots);

  // Pagination links structure
  const paginationLinks = useMemo(() => {
    const links = [];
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

  // Delete category handler
  const handleDeleteConfirm = () => {
    if (categoryToDelete && hasPermission('delete-categories')) {
      if (!globalSettings?.is_demo) {
        toast.loading(t('Deleting category...'));
      }

      router.delete(route('categories.destroy', categoryToDelete.id), {
        onSuccess: (page: any) => {
          setCategoryToDelete(null);
          if (!globalSettings?.is_demo) {
            toast.dismiss();
            if (page.props.flash?.success) {
              toast.success(t(page.props.flash.success));
            } else if (page.props.flash?.error) {
              toast.error(t(page.props.flash.error));
            } else {
              toast.success(t('Category deleted successfully'));
            }
          }
        },
        onError: () => {
          if (!globalSettings?.is_demo) {
            toast.dismiss();
            toast.error(t('Failed to delete category'));
          }
        },
      });
    }
  };

  // Status tabs configuration
  const statusTabs = [
    {
      value: 'all',
      label: t('All'),
      icon: <Layers className="h-4 w-4" />,
      count: stats.total || categories.length,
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
      count: (stats.total || categories.length) - (stats.active || 0),
    },
  ];

  // Secondary filters for SearchAndFilterBar
  const filterOptions = [
    {
      name: 'level',
      label: t('Category Level'),
      type: 'select' as const,
      options: [
        { value: '_empty_', label: t('All Levels') },
        { value: 'root', label: t('Root Categories') },
        { value: 'sub', label: t('Sub Categories') },
      ],
      value: selectedLevel,
      onChange: (value: string) => {
        setSelectedLevel(value);
        setCurrentPage(1);
      },
    },
    {
      name: 'parent_id',
      label: t('Parent Category'),
      type: 'select' as const,
      options: parentOptions,
      value: selectedParent,
      onChange: (value: string) => {
        setSelectedParent(value);
        setCurrentPage(1);
      },
    },
  ];

  const hasActiveFilters = () => {
    return (
      searchTerm !== '' ||
      selectedStatus !== 'all' ||
      selectedLevel !== '_empty_' ||
      selectedParent !== '_empty_'
    );
  };

  const activeFilterCount = () => {
    let count = 0;
    if (searchTerm) count++;
    if (selectedStatus !== 'all') count++;
    if (selectedLevel !== '_empty_') count++;
    if (selectedParent !== '_empty_') count++;
    return count;
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedLevel('_empty_');
    setSelectedParent('_empty_');
    setCurrentPage(1);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  // Top Page Actions
  const pageActions = [];

  if (hasPermission('export-categories')) {
    pageActions.push({
      label: t('Export'),
      icon: <Download className="h-4 w-4" />,
      variant: 'outline' as const,
      onClick: () => window.open(route('categories.export'), '_blank'),
    });
  }

  if (hasPermission('create-categories')) {
    pageActions.push({
      label: t('Create Category'),
      icon: <Plus className="h-4 w-4" />,
      variant: 'default' as const,
      onClick: () => router.visit(route('categories.create')),
    });
  }

  const allAreExpanded = totalRoots > 0 && paginatedRoots.every((root: any) => expandedCategories[root.id]);

  return (
    <PageTemplate
      title={t('Categories')}
      description={t('Organize and manage your product catalog hierarchy with root and nested categories')}
      url="/categories"
      actions={pageActions}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Product Management'), href: route('products.index') },
        { title: t('Categories') },
      ]}
    >
      <div className="space-y-6">
        {/* Top KPI Metric Cards */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Total Categories */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-blue-900/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Categories')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.total || categories.length}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">{t('Complete store taxonomy')}</span>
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
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.active || 0}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {categories.length > 0
                      ? t('{{percent}}% active rate', {
                          percent: Math.round(((stats.active || 0) / categories.length) * 100),
                        })
                      : t('No categories yet')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-emerald-100 p-2.5 sm:p-3 dark:bg-emerald-900/40">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 sm:h-7 sm:w-7 dark:text-emerald-400" />
              </div>
            </div>
          </div>

          {/* Card 3: Root Categories */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-sky-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-sky-950/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Root Categories')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.parent || 0}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-sky-600 dark:text-sky-400">{t('Top-level navigation anchors')}</span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-sky-100 p-2.5 sm:p-3 dark:bg-sky-900/40">
                <Layers className="h-6 w-6 text-sky-600 sm:h-7 sm:w-7 dark:text-sky-400" />
              </div>
            </div>
          </div>

          {/* Card 4: Subcategories */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-purple-950/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Subcategories')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.sub || 0}</p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-purple-600 dark:text-purple-400">{t('Nested child collections')}</span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-purple-100 p-2.5 sm:p-3 dark:bg-purple-900/40">
                <GitFork className="h-6 w-6 text-purple-600 sm:h-7 sm:w-7 dark:text-purple-400" />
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
            onSearch={handleSearch}
            searchPlaceholder={t('Search categories by name, slug...')}
            statusTabs={statusTabs}
            activeStatusTab={selectedStatus}
            onStatusTabChange={(value: any) => {
              setSelectedStatus(value);
              setCurrentPage(1);
            }}
            filters={filterOptions}
            hasActiveFilters={hasActiveFilters}
            activeFilterCount={activeFilterCount}
            onResetFilters={handleResetFilters}
          />
        </div>

        {/* Tree Controls & Summary Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FolderTree className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">
              {t('Category Hierarchy Tree')}
            </span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline text-xs">
              {t('{{roots}} Root Categories, {{subs}} Subcategories', {
                roots: categoryTreeData.totalRoots,
                subs: categoryTreeData.totalSubs,
              })}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={allAreExpanded ? handleCollapseAll : handleExpandAll}
              className="h-8 gap-1.5 text-xs font-medium"
            >
              <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
              {allAreExpanded ? t('Collapse All') : t('Expand All')}
            </Button>
          </div>
        </div>

        {/* Main Tree Structure View */}
        <div className="space-y-4">
          {paginatedRoots.length > 0 ? (
            paginatedRoots.map((root: any) => {
              const isExpanded = !!expandedCategories[root.id];
              const hasChildren = root.children && root.children.length > 0;

              return (
                <div
                  key={root.id}
                  className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-all duration-200 hover:shadow-sm"
                >
                  {/* Root Category Header Node */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5 bg-card hover:bg-muted/20 transition-colors">
                    {/* Left: Expand Button, Thumbnail & Category Info */}
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      {/* Expand / Collapse Toggle Button */}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleExpand(root.id)}
                        className="h-8 w-8 p-0 rounded-lg border border-border/80 bg-background hover:bg-accent shrink-0 text-muted-foreground hover:text-foreground"
                        title={isExpanded ? t('Collapse Subcategories') : t('Expand Subcategories')}
                      >
                        <ChevronRight
                          className={cn(
                            'h-4 w-4 transition-transform duration-200 rtl:rotate-180',
                            isExpanded && 'rotate-90 rtl:rotate-90'
                          )}
                        />
                      </Button>

                      {/* Image Thumbnail */}
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border/80 bg-muted/40 flex items-center justify-center shadow-2xs">
                        {root.image ? (
                          <img
                            src={getImageUrl(root.image)}
                            alt={root.name}
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-primary/10 text-primary">
                            <Layers className="h-5 w-5" />
                          </div>
                        )}
                      </div>

                      {/* Category Identity */}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => router.visit(route('categories.show', root.id))}
                            className="text-base font-bold text-foreground hover:text-primary transition-colors text-left rtl:text-right truncate block"
                          >
                            {root.name}
                          </button>

                          <BadgeUI className="bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/30 dark:text-sky-300 font-medium gap-1.5">
                            <Layers className="h-3.5 w-3.5" />
                            {t('Root Category')}
                          </BadgeUI>

                          {hasChildren ? (
                            <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/30 dark:text-purple-300 font-medium gap-1.5">
                              <GitFork className="h-3 w-3" />
                              {t('{{count}} Subcategories', { count: root.totalDescendants || root.children.length })}
                            </BadgeUI>
                          ) : (
                            <BadgeUI className="bg-zinc-50 text-zinc-500 ring-zinc-500/20 dark:bg-zinc-800/60 dark:text-zinc-400 text-xs italic">
                              {t('No subcategories')}
                            </BadgeUI>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <BadgeUI className="font-mono bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400">
                            /{root.slug}
                          </BadgeUI>
                          {root.description && (
                            <span className="truncate max-w-xs text-muted-foreground/80 hidden md:inline">
                              • {root.description}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Metrics, Status & Actions */}
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 ms-auto">
                      {/* Product Count Badge */}
                      <BadgeUI className="bg-zinc-100 text-zinc-700 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-300 gap-1.5 font-medium">
                        <Package className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{t('{{count}} Products', { count: root.products_count || 0 })}</span>
                      </BadgeUI>

                      {/* Sort Order */}
                      <span title={t('Display sort order')}>
                        <BadgeUI className="font-mono bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400 hidden sm:inline-flex">
                          #{root.sort_order ?? 0}
                        </BadgeUI>
                      </span>

                      {/* Status Badge */}
                      <BadgeUI
                        className={
                          root.is_active
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 font-medium'
                            : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/30 dark:text-red-400 font-medium'
                        }
                      >
                        {root.is_active ? t('Active') : t('Inactive')}
                      </BadgeUI>

                      {/* Add Subcategory Shortcut Button */}
                      {hasPermission('create-categories') && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.visit(route('categories.create') + '?parent_id=' + root.id)}
                          className="h-8 gap-1.5 text-xs font-medium border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">{t('Add Subcategory')}</span>
                        </Button>
                      )}

                      {/* Quick Action Buttons */}
                      <div className="flex items-center gap-1 border-l border-border/70 pl-2 rtl:border-r rtl:border-l-0 rtl:pr-2 rtl:pl-0">
                        {hasPermission('view-categories') && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                  onClick={() => router.visit(route('categories.show', root.id))}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>{t('View Details')}</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}

                        {hasPermission('edit-categories') && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                  onClick={() => router.visit(route('categories.edit', root.id))}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>{t('Edit Category')}</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}

                        {hasPermission('delete-categories') && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                  onClick={() => setCategoryToDelete(root)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>{t('Delete Category')}</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Subcategories Branch Container (Expandable Tree Node) */}
                  {isExpanded && (
                    <div className="border-t border-border/70 bg-muted/20 p-4 sm:p-5">
                      {hasChildren ? (
                        <div className="relative ml-4 pl-6 rtl:mr-4 rtl:ml-0 rtl:pr-6 border-l-2 border-dashed border-primary/30 dark:border-primary/40 space-y-2.5 rtl:border-r-2 rtl:border-l-0">
                          {root.children.map((child: any) => (
                            <SubcategoryTreeNode
                              key={child.id}
                              node={child}
                              parentName={root.name}
                              depth={1}
                              onAddSubcategory={(parentId) => router.visit(route('categories.create') + '?parent_id=' + parentId)}
                              onView={(id) => router.visit(route('categories.show', id))}
                              onEdit={(id) => router.visit(route('categories.edit', id))}
                              onDelete={(item) => setCategoryToDelete(item)}
                              t={t}
                              hasPermission={hasPermission}
                            />
                          ))}
                        </div>
                      ) : (
                        /* Empty State inside Root Category */
                        <div className="rounded-xl border border-dashed border-border/90 bg-card/60 p-4 text-center sm:flex sm:items-center sm:justify-between sm:text-left rtl:sm:text-right gap-3">
                          <div className="flex items-center gap-2.5">
                            <FolderPlus className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              {t('No subcategories created under "{{name}}" yet.', { name: root.name })}
                            </span>
                          </div>
                          {hasPermission('create-categories') && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => router.visit(route('categories.create') + '?parent_id=' + root.id)}
                              className="mt-2 sm:mt-0 text-xs font-semibold text-primary hover:text-primary hover:bg-primary/10 gap-1"
                            >
                              <Plus className="h-3 w-3" />
                              {t('Add First Subcategory')}
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            /* Complete Empty State when no categories match search/filters */
            <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
              <FolderTree className="mx-auto h-12 w-12 text-muted-foreground/40 mb-3" />
              <h3 className="text-base font-semibold text-foreground">
                {t('No Categories Found')}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">
                {hasActiveFilters()
                  ? t('No categories matched your active filters or search terms. Try resetting your filters.')
                  : t('Get started by creating your first root category to organize your products.')}
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                {hasActiveFilters() && (
                  <Button variant="outline" size="sm" onClick={handleResetFilters}>
                    {t('Clear Filters')}
                  </Button>
                )}
                {hasPermission('create-categories') && (
                  <Button size="sm" onClick={() => router.visit(route('categories.create'))} className="gap-1.5">
                    <Plus className="h-4 w-4" />
                    {t('Create Category')}
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Orphan Subcategories (if any subcategory exists with an unlinked parent) */}
          {categoryTreeData.orphanSubs.length > 0 && (
            <div className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-3">
                <GitFork className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <h4 className="text-sm font-bold text-foreground">
                  {t('Direct / Unlinked Subcategories ({{count}})', { count: categoryTreeData.orphanSubs.length })}
                </h4>
              </div>
              <div className="space-y-2">
                {categoryTreeData.orphanSubs.map((orphan: any) => (
                  <div
                    key={orphan.id}
                    className="rounded-xl border border-border/80 bg-card p-3 shadow-2xs flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <GitFork className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="truncate">
                        <span className="text-sm font-semibold text-foreground block truncate">
                          {orphan.name}
                        </span>
                        <BadgeUI className="font-mono bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400">
                          /{orphan.slug}
                        </BadgeUI>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <BadgeUI
                        className={
                          orphan.is_active
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 font-medium'
                            : 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/30 dark:text-red-400 font-medium'
                        }
                      >
                        {orphan.is_active ? t('Active') : t('Inactive')}
                      </BadgeUI>
                      {hasPermission('edit-categories') && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => router.visit(route('categories.edit', orphan.id))}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pagination Section */}
        {totalRoots > perPage && (
          <div className="mt-4 rounded-xl border border-border/80 bg-card overflow-hidden shadow-xs">
            <Pagination
              from={from}
              to={to}
              total={totalRoots}
              currentPage={currentPage}
              lastPage={totalPages}
              entityName={t('root categories')}
              hidePerPage={true}
              onPageChange={handlePageChange}
              links={paginationLinks}
            />
          </div>
        )}
      </div>

      {/* Delete Category Modal */}
      <CrudDeleteModal
        isOpen={!!categoryToDelete}
        onClose={() => setCategoryToDelete(null)}
        onConfirm={handleDeleteConfirm}
        itemName={categoryToDelete?.name || ''}
        entityName={t('Category')}
      />
    </PageTemplate>
  );
}