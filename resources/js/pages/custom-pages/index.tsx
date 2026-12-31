import React, { useState, useMemo, useEffect } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
  Plus,
  FileText,
  Globe,
  Eye,
  Edit,
  Trash2,
  ExternalLink,
  FolderTree,
  GitFork,
  CornerDownRight,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Calendar,
  Layers,
  CheckCircle2,
  Clock,
  Lock,
  XCircle,
  Compass,
  MessageSquare,
  Sparkles,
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
import { usePermissions } from '@/hooks/usePermissions';
import { toast } from '@/components/custom-toast';
import { cn } from '@/lib/utils';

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

interface SubpageTreeNodeProps {
  node: any;
  parentName: string;
  depth: number;
  onAddSubpage: (parentId: number) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (item: any) => void;
  currentStoreSlug?: string;
  t: (key: string, options?: any) => string;
  hasPermission: (perm: string) => boolean;
}

function SubpageTreeNode({
  node,
  parentName,
  depth,
  onAddSubpage,
  onView,
  onEdit,
  onDelete,
  currentStoreSlug,
  t,
  hasPermission,
}: SubpageTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasNestedChildren = node.children && node.children.length > 0;
  const isNested = depth > 1;

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return (
          <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 font-medium text-xs gap-1">
            <CheckCircle2 className="h-3 w-3" />
            {t('Published')}
          </BadgeUI>
        );
      case 'draft':
        return (
          <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400 font-medium text-xs gap-1">
            <Clock className="h-3 w-3" />
            {t('Draft')}
          </BadgeUI>
        );
      case 'private':
        return (
          <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/30 dark:text-purple-400 font-medium text-xs gap-1">
            <Lock className="h-3 w-3" />
            {t('Private')}
          </BadgeUI>
        );
      default:
        return (
          <BadgeUI className="bg-zinc-100 text-zinc-700 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-300 font-medium text-xs">
            {status}
          </BadgeUI>
        );
    }
  };

  const renderTemplateBadge = (template: string) => {
    const formatted = template ? template.charAt(0).toUpperCase() + template.slice(1) : t('Default');
    return (
      <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/30 dark:text-blue-300 font-medium text-[11px] gap-1">
        <Layers className="h-3 w-3" />
        {formatted}
      </BadgeUI>
    );
  };

  return (
    <div className="relative group">
      {/* Horizontal elbow tree connector */}
      <div
        className={cn(
          'absolute -left-6 rtl:-right-6 rtl:left-auto top-5 sm:top-6 w-6 h-px border-t-2 border-dashed',
          isNested
            ? 'border-amber-500/40 dark:border-amber-500/50'
            : 'border-primary/30 dark:border-primary/40'
        )}
      />

      {/* Subpage Row Card */}
      <div
        className={cn(
          'rounded-xl border shadow-2xs transition-all duration-200 hover:shadow-xs flex flex-wrap items-center justify-between gap-3',
          isNested
            ? 'border-amber-500/30 bg-card/90 dark:bg-zinc-900/80 p-2.5 sm:p-3 hover:border-amber-500/60'
            : 'border-border/80 bg-card p-3 sm:p-3.5 hover:border-primary/40'
        )}
      >
        {/* Left: Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={cn(
              'relative shrink-0 overflow-hidden rounded-lg border flex items-center justify-center shadow-2xs',
              isNested
                ? 'h-9 w-9 border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                : 'h-10 w-10 border-border/80 bg-amber-500/10 text-amber-600 dark:text-amber-400'
            )}
          >
            <GitFork className={isNested ? 'h-4 w-4' : 'h-4.5 w-4.5'} />
          </div>

          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onView(node.id)}
                className="text-sm font-semibold text-foreground hover:text-primary transition-colors text-left rtl:text-right truncate block cursor-pointer"
              >
                {node.title}
              </button>

              <BadgeUI
                className={cn(
                  'font-medium gap-1.5',
                  isNested
                    ? 'bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/30 dark:text-purple-400 text-[11px]'
                    : 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400 text-xs'
                )}
              >
                <GitFork className="h-3 w-3" />
                {isNested ? t('Child Subpage') : t('Subpage')}
              </BadgeUI>

              {parentName && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <CornerDownRight className="h-3 w-3 text-muted-foreground/60" />
                  <span className="font-medium text-muted-foreground">{parentName}</span>
                </span>
              )}

              {renderStatusBadge(node.status)}
              {renderTemplateBadge(node.template)}

              {node.show_in_navigation && (
                <span title={t('In Navigation Menu')}>
                  <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 text-[11px] gap-1">
                    <Compass className="h-3 w-3" />
                    {t('In Nav')}
                  </BadgeUI>
                </span>
              )}

              {hasNestedChildren && (
                <button
                  type="button"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-50 text-sky-700 hover:bg-sky-100 ring-1 ring-sky-600/20 dark:bg-sky-950/30 dark:text-sky-300 dark:hover:bg-sky-900/40 transition-colors cursor-pointer"
                  title={t('Toggle nested subpages')}
                >
                  {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                  <span>{t('{{count}} Nested', { count: node.children.length })}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <BadgeUI className="font-mono bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400 text-[11px]">
                /page/{node.slug}
              </BadgeUI>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {t('{{count}} views', { count: node.views || 0 })}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(node.updated_at)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Metrics & Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 ms-auto shrink-0">
          <span title={t('Display sort order')}>
            <BadgeUI className="font-mono bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400 hidden sm:inline-flex text-xs">
              #{node.order ?? 0}
            </BadgeUI>
          </span>

          {/* Add Subpage Shortcut Button */}
          {hasPermission('create-custom-pages') && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAddSubpage(node.id)}
              className="h-7 gap-1 px-2 text-xs font-medium border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
              title={t('Add child page under "{{title}}"', { title: node.title })}
            >
              <Plus className="h-3 w-3" />
              <span className="hidden md:inline">{t('Add Child')}</span>
            </Button>
          )}

          <div className="flex items-center gap-1">
            {hasPermission('view-custom-pages') && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onView(node.id)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{t('View Details')}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}

            {hasPermission('edit-custom-pages') && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(node.id)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{t('Edit Page')}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}

            {node.status === 'published' && currentStoreSlug && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(`/${currentStoreSlug}/page/${node.slug}`, '_blank')}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{t('View on Store')}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}

            {hasPermission('delete-custom-pages') && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDelete(node)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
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
            <SubpageTreeNode
              key={childNode.id}
              node={childNode}
              parentName={node.title}
              depth={depth + 1}
              onAddSubpage={onAddSubpage}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
              currentStoreSlug={currentStoreSlug}
              t={t}
              hasPermission={hasPermission}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CustomPages() {
  const { t } = useTranslation();
  const { pages = [], stats = { totalPages: 0, publishedPages: 0, draftPages: 0, totalViews: 0 }, auth } = usePage().props as any;
  const { hasPermission } = usePermissions();

  const [pageToDelete, setPageToDelete] = useState<any | null>(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('_empty_');
  const [selectedLevel, setSelectedLevel] = useState<string>('_empty_');

  // Pagination state (paginates by Root pages)
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Expanded root pages state
  const [expandedPages, setExpandedPages] = useState<Record<number, boolean>>({});

  // Expand all by default on load
  useEffect(() => {
    const initialExpanded: Record<number, boolean> = {};
    pages.forEach((p: any) => {
      if (!p.parent_id) {
        initialExpanded[p.id] = true;
      }
    });
    setExpandedPages(initialExpanded);
  }, [pages]);

  const toggleExpand = (id: number) => {
    setExpandedPages((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleExpandAll = () => {
    const allExpanded: Record<number, boolean> = {};
    pages.forEach((p: any) => {
      if (!p.parent_id) {
        allExpanded[p.id] = true;
      }
    });
    setExpandedPages(allExpanded);
  };

  const handleCollapseAll = () => {
    setExpandedPages({});
  };

  // Construct full hierarchical tree with arbitrary depth support
  const pageTreeData = useMemo(() => {
    const pageMap = new Map<number, any>();
    pages.forEach((p: any) => {
      pageMap.set(p.id, {
        ...p,
        children: [],
      });
    });

    const allRoots: any[] = [];
    const trueOrphans: any[] = [];

    pageMap.forEach((node) => {
      if (!node.parent_id) {
        allRoots.push(node);
      } else {
        const parent = pageMap.get(node.parent_id);
        if (parent) {
          node.parentPage = parent;
          parent.children.push(node);
        } else {
          trueOrphans.push(node);
        }
      }
    });

    const countTotalDescendants = (node: any): number => {
      if (!node.children || node.children.length === 0) return 0;
      return node.children.reduce((acc: number, child: any) => acc + 1 + countTotalDescendants(child), 0);
    };

    const sortTree = (nodes: any[]) => {
      nodes.sort((a, b) => {
        const orderA = a.order ?? 0;
        const orderB = b.order ?? 0;
        if (orderA !== orderB) return orderA - orderB;
        return (a.title || '').localeCompare(b.title || '');
      });
      nodes.forEach((n) => {
        if (n.children && n.children.length > 0) {
          sortTree(n.children);
        }
      });
    };
    sortTree(allRoots);
    sortTree(trueOrphans);

    const matchesSearch = (item: any) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase().trim();
      return item.title?.toLowerCase().includes(q) || item.slug?.toLowerCase().includes(q);
    };

    const matchesStatus = (item: any) => {
      if (selectedStatus === 'all') return true;
      return item.status === selectedStatus;
    };

    const matchesTemplate = (item: any) => {
      if (selectedTemplate === '_empty_') return true;
      return item.template === selectedTemplate;
    };

    const matchesLevel = (item: any) => {
      if (selectedLevel === '_empty_') return true;
      const isRoot = !item.parent_id;
      if (selectedLevel === 'root') return isRoot;
      if (selectedLevel === 'sub') return !isRoot;
      return true;
    };

    const filterNode = (node: any): any | null => {
      const filteredChildren = (node.children || [])
        .map((child: any) => filterNode(child))
        .filter(Boolean);

      const directMatch = matchesSearch(node) && matchesStatus(node) && matchesTemplate(node) && matchesLevel(node);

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

    const rootsToFilter = allRoots;

    const filteredRoots = rootsToFilter.map((r: any) => filterNode(r)).filter(Boolean);
    const filteredOrphans = trueOrphans.map((o: any) => filterNode(o)).filter(Boolean);

    let totalSubs = 0;
    filteredRoots.forEach((r: any) => {
      totalSubs += r.totalDescendants || 0;
    });

    return {
      roots: filteredRoots,
      orphans: filteredOrphans,
      totalRoots: filteredRoots.length,
      totalSubs,
      totalVisible: filteredRoots.length + totalSubs + filteredOrphans.length,
    };
  }, [pages, searchTerm, selectedStatus, selectedTemplate, selectedLevel]);

  // Paginate root pages
  const totalRoots = pageTreeData.roots.length;
  const totalPages = Math.max(1, Math.ceil(totalRoots / perPage));
  const paginatedRoots = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return pageTreeData.roots.slice(start, start + perPage);
  }, [pageTreeData.roots, currentPage, perPage]);

  const allAreExpanded = useMemo(() => {
    if (pageTreeData.roots.length === 0) return false;
    return pageTreeData.roots.every((r: any) => expandedPages[r.id]);
  }, [pageTreeData.roots, expandedPages]);

  // Pagination links
  const paginationLinks = useMemo(() => {
    const links: any[] = [];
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

  // Delete page handler
  const handleDeleteConfirm = () => {
    if (!pageToDelete || !hasPermission('delete-custom-pages')) return;

    router.delete(route('custom-pages.destroy', pageToDelete.id), {
      preserveScroll: true,
      onSuccess: () => {
        setPageToDelete(null);
        toast.success(t('Page deleted successfully!'));
      },
      onError: () => {
        toast.error(t('Failed to delete page'));
      },
    });
  };

  // Status tabs configuration for SearchAndFilterBar
  const statusTabs = [
    {
      value: 'all',
      label: t('All Pages'),
      icon: <Layers className="h-4 w-4" />,
      count: stats.totalPages || pages.length,
    },
    {
      value: 'published',
      label: t('Published'),
      icon: <CheckCircle2 className="h-4 w-4" />,
      count: stats.publishedPages || 0,
    },
    {
      value: 'draft',
      label: t('Draft'),
      icon: <Clock className="h-4 w-4" />,
      count: stats.draftPages || 0,
    },
    {
      value: 'private',
      label: t('Private'),
      icon: <Lock className="h-4 w-4" />,
      count: pages.filter((p: any) => p.status === 'private').length,
    },
  ];

  // Secondary filter dropdowns for SearchAndFilterBar
  const filterOptions = [
    {
      name: 'level',
      label: t('Page Level'),
      type: 'select' as const,
      options: [
        { value: '_empty_', label: t('All Levels') },
        { value: 'root', label: t('Root Pages') },
        { value: 'sub', label: t('Subpages') },
      ],
      value: selectedLevel,
      onChange: (value: string) => {
        setSelectedLevel(value);
        setCurrentPage(1);
      },
    },
    {
      name: 'template',
      label: t('Template'),
      type: 'select' as const,
      options: [
        { value: '_empty_', label: t('All Templates') },
        { value: 'default', label: t('Default Template') },
        { value: 'legal', label: t('Legal Template') },
        { value: 'contact', label: t('Contact Template') },
        { value: 'faq', label: t('FAQ Template') },
      ],
      value: selectedTemplate,
      onChange: (value: string) => {
        setSelectedTemplate(value);
        setCurrentPage(1);
      },
    },
  ];

  const hasActiveFilters = () => {
    return (
      searchTerm !== '' ||
      selectedStatus !== 'all' ||
      selectedTemplate !== '_empty_' ||
      selectedLevel !== '_empty_'
    );
  };

  const activeFilterCount = () => {
    let count = 0;
    if (searchTerm) count++;
    if (selectedStatus !== 'all') count++;
    if (selectedTemplate !== '_empty_') count++;
    if (selectedLevel !== '_empty_') count++;
    return count;
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedTemplate('_empty_');
    setSelectedLevel('_empty_');
    setCurrentPage(1);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const pageActions = [];
  if (hasPermission('create-custom-pages')) {
    pageActions.push({
      label: t('Create Page'),
      icon: <Plus className="h-4 w-4" />,
      variant: 'default' as const,
      onClick: () => router.visit(route('custom-pages.create')),
    });
  }

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return (
          <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 font-medium text-xs gap-1">
            <CheckCircle2 className="h-3 w-3" />
            {t('Published')}
          </BadgeUI>
        );
      case 'draft':
        return (
          <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400 font-medium text-xs gap-1">
            <Clock className="h-3 w-3" />
            {t('Draft')}
          </BadgeUI>
        );
      case 'private':
        return (
          <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/30 dark:text-purple-400 font-medium text-xs gap-1">
            <Lock className="h-3 w-3" />
            {t('Private')}
          </BadgeUI>
        );
      default:
        return (
          <BadgeUI className="bg-zinc-100 text-zinc-700 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-300 font-medium text-xs">
            {status}
          </BadgeUI>
        );
    }
  };

  const renderTemplateBadge = (template: string) => {
    const formatted = template ? template.charAt(0).toUpperCase() + template.slice(1) : t('Default');
    return (
      <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/30 dark:text-blue-300 font-medium text-[11px] gap-1">
        <Layers className="h-3 w-3" />
        {formatted}
      </BadgeUI>
    );
  };

  const currentStoreSlug = auth?.user?.current_store?.slug;

  // Root Page counts
  const rootCount = useMemo(() => pages.filter((p: any) => !p.parent_id).length, [pages]);
  const subCount = useMemo(() => pages.filter((p: any) => Boolean(p.parent_id)).length, [pages]);

  return (
    <>
      <PageTemplate
        title={t('Custom Pages')}
        description={t('Create and organize storefront content pages, legal policies, FAQs, and contact forms with full tree hierarchy.')}
        url="/custom-pages"
        actions={pageActions}
        breadcrumbs={[
          { title: t('Dashboard'), href: route('dashboard') },
          { title: t('Custom Pages') },
        ]}
      >
        <div className="space-y-6">
          {/* Top KPI Metric Cards (Identical style to Categories page) */}
          <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Total Pages */}
            <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-blue-900/20" />
              <div className="relative flex items-start justify-between">
                <div>
                  <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Pages')}</p>
                  <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.totalPages || pages.length}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">{t('All storefront content')}</span>
                  </div>
                </div>
                <div className="relative z-10 rounded-xl bg-blue-100 p-2.5 sm:p-3 dark:bg-blue-900/40">
                  <FileText className="h-6 w-6 text-blue-600 sm:h-7 sm:w-7 dark:text-blue-400" />
                </div>
              </div>
            </div>

            {/* Card 2: Published Pages */}
            <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-emerald-950/20" />
              <div className="relative flex items-start justify-between">
                <div>
                  <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Published Pages')}</p>
                  <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{stats.publishedPages || 0}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {pages.length > 0
                        ? t('{{percent}}% active rate', {
                            percent: Math.round(((stats.publishedPages || 0) / pages.length) * 100),
                          })
                        : t('No pages yet')}
                    </span>
                  </div>
                </div>
                <div className="relative z-10 rounded-xl bg-emerald-100 p-2.5 sm:p-3 dark:bg-emerald-900/40">
                  <CheckCircle2 className="h-6 w-6 text-emerald-600 sm:h-7 sm:w-7 dark:text-emerald-400" />
                </div>
              </div>
            </div>

            {/* Card 3: Root Pages */}
            <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-sky-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-sky-950/20" />
              <div className="relative flex items-start justify-between">
                <div>
                  <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Root Pages')}</p>
                  <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{rootCount}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="text-xs font-medium text-sky-600 dark:text-sky-400">{t('Top-level navigation anchors')}</span>
                  </div>
                </div>
                <div className="relative z-10 rounded-xl bg-sky-100 p-2.5 sm:p-3 dark:bg-sky-900/40">
                  <FolderTree className="h-6 w-6 text-sky-600 sm:h-7 sm:w-7 dark:text-sky-400" />
                </div>
              </div>
            </div>

            {/* Card 4: Subpages */}
            <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-purple-950/20" />
              <div className="relative flex items-start justify-between">
                <div>
                  <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Subpages')}</p>
                  <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">{subCount}</p>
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

          {/* Search & Filter Bar (Identical component as Categories page) */}
          <div className="rounded-2xl border border-border/80 bg-card shadow-xs">
            <SearchAndFilterBar
              searchTerm={searchTerm}
              onSearchChange={(value) => {
                setSearchTerm(value);
                setCurrentPage(1);
              }}
              onSearch={handleSearch}
              searchPlaceholder={t('Search pages by title, slug...')}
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
                {t('Page Hierarchy Tree')}
              </span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline text-xs">
                {t('{{roots}} Root Pages, {{subs}} Subpages', {
                  roots: pageTreeData.totalRoots,
                  subs: pageTreeData.totalSubs,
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
                <span>{allAreExpanded ? t('Collapse All') : t('Expand All')}</span>
              </Button>
            </div>
          </div>

          {/* Hierarchical Tree Cards List */}
          {pageTreeData.roots.length === 0 && pageTreeData.orphans.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
                <FileText className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-zinc-900 dark:text-white">
                {hasActiveFilters() ? t('No matching pages found') : t('No custom pages yet')}
              </h3>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                {hasActiveFilters()
                  ? t('Try adjusting your search terms or filters.')
                  : t('Get started by creating your first storefront custom page.')}
              </p>
              {hasActiveFilters() ? (
                <Button variant="outline" size="sm" onClick={handleResetFilters} className="mt-4">
                  {t('Clear Filters')}
                </Button>
              ) : (
                hasPermission('create-custom-pages') && (
                  <Button
                    onClick={() => router.visit(route('custom-pages.create'))}
                    className="mt-4 gap-1.5"
                  >
                    <Plus className="h-4 w-4" />
                    {t('Create Page')}
                  </Button>
                )
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedRoots.map((rootNode: any) => {
                const hasChildren = rootNode.children && rootNode.children.length > 0;
                const isExpanded = expandedPages[rootNode.id];

                return (
                  <div
                    key={rootNode.id}
                    className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 shadow-xs transition-all duration-200 hover:border-primary/40 hover:shadow-sm"
                  >
                    {/* Root Page Header Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      {/* Left: Expand toggle, Icon, Title, Badges */}
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Expand / Collapse Toggle Button */}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExpand(rootNode.id)}
                          disabled={!hasChildren}
                          className={cn(
                            'h-8 w-8 p-0 rounded-lg border border-border/80 bg-background hover:bg-accent shrink-0 text-muted-foreground hover:text-foreground',
                            !hasChildren && 'opacity-30 cursor-not-allowed hover:bg-background hover:text-muted-foreground'
                          )}
                          title={hasChildren ? (isExpanded ? t('Collapse subpages') : t('Expand subpages')) : t('No subpages')}
                        >
                          <ChevronRight
                            className={cn(
                              'h-4 w-4 transition-transform duration-200 rtl:rotate-180',
                              isExpanded && hasChildren && 'rotate-90 rtl:rotate-90'
                            )}
                          />
                        </Button>

                        {/* Page Icon */}
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-primary/20 bg-primary/10 text-primary flex items-center justify-center shadow-xs">
                          <FileText className="h-5 w-5" />
                        </div>

                        {/* Title, Badges & Metadata */}
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => router.visit(route('custom-pages.show', rootNode.id))}
                              className="text-base font-bold text-foreground hover:text-primary transition-colors text-left rtl:text-right truncate block cursor-pointer"
                            >
                              {rootNode.title}
                            </button>

                            <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/30 dark:text-blue-300 font-medium text-xs gap-1">
                              <FolderTree className="h-3 w-3" />
                              {t('Root Page')}
                            </BadgeUI>

                            {hasChildren ? (
                              <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/30 dark:text-purple-300 font-medium gap-1.5">
                                <GitFork className="h-3 w-3" />
                                {t('{{count}} Subpages', { count: rootNode.children.length })}
                              </BadgeUI>
                            ) : (
                              <BadgeUI className="bg-zinc-50 text-zinc-500 ring-zinc-500/20 dark:bg-zinc-800/60 dark:text-zinc-400 text-xs italic">
                                {t('No subpages')}
                              </BadgeUI>
                            )}

                            {renderStatusBadge(rootNode.status)}
                            {renderTemplateBadge(rootNode.template)}

                            {rootNode.show_in_navigation && (
                              <span title={t('In Navigation Menu')}>
                                <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 text-[11px] gap-1">
                                  <Compass className="h-3 w-3" />
                                  {t('In Nav')}
                                </BadgeUI>
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-muted-foreground">
                            <BadgeUI className="font-mono bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400 text-xs">
                              /page/{rootNode.slug}
                            </BadgeUI>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Eye className="h-3 w-3" />
                              {t('{{count}} views', { count: rootNode.views || 0 })}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(rootNode.updated_at)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 ms-auto shrink-0">
                        <span title={t('Display sort order')}>
                          <BadgeUI className="font-mono bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400 hidden sm:inline-flex text-xs">
                            #{rootNode.order ?? 0}
                          </BadgeUI>
                        </span>

                        {/* Add Subpage Shortcut Button */}
                        {hasPermission('create-custom-pages') && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.visit(route('custom-pages.create') + `?parent_id=${rootNode.id}`)}
                            className="h-8 gap-1.5 px-3 text-xs font-medium border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>{t('Add Subpage')}</span>
                          </Button>
                        )}

                        <div className="flex items-center gap-1">
                          {hasPermission('view-custom-pages') && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => router.visit(route('custom-pages.show', rootNode.id))}
                                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('View Details')}</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}

                          {hasPermission('edit-custom-pages') && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => router.visit(route('custom-pages.edit', rootNode.id))}
                                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('Edit Page')}</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}

                          {rootNode.status === 'published' && currentStoreSlug && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => window.open(`/${currentStoreSlug}/page/${rootNode.slug}`, '_blank')}
                                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('View on Store')}</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}

                          {hasPermission('delete-custom-pages') && (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setPageToDelete(rootNode)}
                                    className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>{t('Delete')}</TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Subpages Branch (Dashed elbow tree connection exactly like Categories) */}
                    {hasChildren && isExpanded && (
                      <div className="relative ml-4 pl-6 rtl:mr-4 rtl:ml-0 rtl:pr-6 border-l-2 border-dashed border-primary/30 dark:border-primary/40 space-y-2.5 mt-3 rtl:border-r-2 rtl:border-l-0">
                        {rootNode.children.map((childNode: any) => (
                          <SubpageTreeNode
                            key={childNode.id}
                            node={childNode}
                            parentName={rootNode.title}
                            depth={1}
                            onAddSubpage={(pid) => router.visit(route('custom-pages.create') + `?parent_id=${pid}`)}
                            onView={(id) => router.visit(route('custom-pages.show', id))}
                            onEdit={(id) => router.visit(route('custom-pages.edit', id))}
                            onDelete={(item) => setPageToDelete(item)}
                            currentStoreSlug={currentStoreSlug}
                            t={t}
                            hasPermission={hasPermission}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Orphan Pages (if any subpage parent was filtered out) */}
              {pageTreeData.orphans.length > 0 && (
                <div className="mt-8 pt-6 border-t border-dashed">
                  <div className="flex items-center gap-2 mb-3">
                    <GitFork className="h-4 w-4 text-amber-600" />
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {t('Other Subpages')}
                    </h4>
                  </div>
                  <div className="space-y-2.5">
                    {pageTreeData.orphans.map((orphan: any) => (
                      <SubpageTreeNode
                        key={orphan.id}
                        node={orphan}
                        parentName={orphan.parent?.title || ''}
                        depth={1}
                        onAddSubpage={(pid) => router.visit(route('custom-pages.create') + `?parent_id=${pid}`)}
                        onView={(id) => router.visit(route('custom-pages.show', id))}
                        onEdit={(id) => router.visit(route('custom-pages.edit', id))}
                        onDelete={(item) => setPageToDelete(item)}
                        currentStoreSlug={currentStoreSlug}
                        t={t}
                        hasPermission={hasPermission}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/80 pt-4">
                  <p className="text-xs text-muted-foreground">
                    {t('Showing {{from}} to {{to}} of {{total}} root pages', {
                      from: (currentPage - 1) * perPage + 1,
                      to: Math.min(currentPage * perPage, totalRoots),
                      total: totalRoots,
                    })}
                  </p>
                  <Pagination links={paginationLinks} onPageChange={handlePageChange} />
                </div>
              )}
            </div>
          )}
        </div>
      </PageTemplate>

      {/* Delete Confirmation Modal */}
      <CrudDeleteModal
        isOpen={Boolean(pageToDelete)}
        onClose={() => setPageToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title={t('Delete Custom Page')}
        description={t('Are you sure you want to delete "{{title}}"? Any subpages will be converted to root pages. This action cannot be undone.', {
          title: pageToDelete?.title,
        })}
        itemName={pageToDelete?.title}
      />
    </>
  );
}