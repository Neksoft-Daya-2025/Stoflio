import React, { useState } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
  Globe,
  Eye,
  Calendar,
  FileText,
  ExternalLink,
  FolderTree,
  GitFork,
  CornerDownRight,
  Copy,
  Check,
  Code,
  Layout,
  Scale,
  Phone,
  HelpCircle as FaqIcon,
  Compass,
  Search,
  CheckCircle2,
  Clock,
  Lock,
  ArrowUpRight,
  Layers,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import BadgeUI from '@/components/badge-ui';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';
import { toast } from '@/components/custom-toast';
import { cn } from '@/lib/utils';

export default function ShowCustomPage() {
  const { t } = useTranslation();
  const { page, auth } = usePage().props as any;

  const [copiedSlug, setCopiedSlug] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [contentView, setContentView] = useState<'preview' | 'html'>('preview');

  const currentStore = auth?.user?.current_store;
  const storefrontHost = typeof window !== 'undefined' ? window.location.origin : '';
  const pageStoreUrl = `${storefrontHost}${currentStore?.slug ? `/${currentStore.slug}` : ''}/page/${page?.slug}`;

  const isRootPage = !page?.parent_id;
  const children = page?.children || [];

  // Copy slug helper
  const handleCopySlug = () => {
    if (page?.slug) {
      navigator.clipboard.writeText(`/page/${page.slug}`);
      setCopiedSlug(true);
      toast.success(t('Page slug copied to clipboard!'));
      setTimeout(() => setCopiedSlug(false), 2000);
    }
  };

  // Copy HTML helper
  const handleCopyHtml = () => {
    if (page?.content) {
      navigator.clipboard.writeText(page.content);
      setCopiedHtml(true);
      toast.success(t('HTML content copied to clipboard!'));
      setTimeout(() => setCopiedHtml(false), 2000);
    }
  };

  // Date formatter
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
    try {
      return new Date(dateString).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  // Template icon helper
  const renderTemplateIcon = (tpl?: string) => {
    switch (tpl) {
      case 'legal':
        return <Scale className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
      case 'contact':
        return <Phone className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'faq':
        return <FaqIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
      default:
        return <Layout className="h-4 w-4 text-primary" />;
    }
  };

  const getTemplateHeroIcon = (tpl?: string) => {
    switch (tpl) {
      case 'legal':
        return <Scale className="h-10 w-10 text-amber-600 dark:text-amber-400" />;
      case 'contact':
        return <Phone className="h-10 w-10 text-blue-600 dark:text-blue-400" />;
      case 'faq':
        return <FaqIcon className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />;
      default:
        return <FileText className="h-10 w-10 text-primary" />;
    }
  };

  const getTemplateLabel = (tpl?: string) => {
    switch (tpl) {
      case 'legal':
        return t('Legal / Policy');
      case 'contact':
        return t('Contact Form');
      case 'faq':
        return t('FAQ Page');
      default:
        return t('Default Template');
    }
  };

  return (
    <PageTemplate
      title={page?.title || t('Page Details')}
      description={t('Detailed overview, content layout, hierarchy structure, and SEO configuration.')}
      url="/custom-pages/show"
      backUrl={route('custom-pages.index')}
      actions={[]}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Custom Pages'), href: route('custom-pages.index') },
        { title: page?.title || t('Page Details') },
      ]}
    >
      <div className="space-y-6">
        {/* 1. HERO SHOWCASE CARD (Matching Standard Design in categories/show.tsx) */}
        <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-r from-card via-card to-primary/5 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="flex min-w-0 items-start sm:items-center gap-4">
              {/* Page Icon Container */}
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-primary/10 shadow-xs sm:h-24 sm:w-24">
                {getTemplateHeroIcon(page?.template)}
              </div>

              {/* Page Header Info */}
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground truncate">
                    {page?.title}
                  </h1>

                  {/* Status Badge */}
                  {page?.status === 'published' ? (
                    <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="h-3 w-3 me-1 inline" />
                      {t('Published')}
                    </BadgeUI>
                  ) : page?.status === 'draft' ? (
                    <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400 font-medium">
                      <Clock className="h-3 w-3 me-1 inline" />
                      {t('Draft')}
                    </BadgeUI>
                  ) : (
                    <BadgeUI className="bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-950/30 dark:text-purple-400 font-medium">
                      <Lock className="h-3 w-3 me-1 inline" />
                      {t('Private')}
                    </BadgeUI>
                  )}

                  {/* Hierarchy Badge */}
                  {isRootPage ? (
                    <BadgeUI className="gap-1.5 bg-sky-50 font-medium text-sky-700 ring-sky-600/20 dark:bg-sky-950/30 dark:text-sky-300">
                      <Layers className="h-3 w-3" />
                      {t('Root Page')}
                    </BadgeUI>
                  ) : (
                    <BadgeUI className="gap-1.5 bg-amber-50 font-medium text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400">
                      <GitFork className="h-3 w-3" />
                      {t('Subpage')}
                    </BadgeUI>
                  )}

                  {/* Template Badge */}
                  <BadgeUI className="gap-1.5 bg-muted font-medium text-foreground ring-border/50">
                    {renderTemplateIcon(page?.template)}
                    <span>{getTemplateLabel(page?.template)}</span>
                  </BadgeUI>

                  {/* Navigation Badge */}
                  {page?.show_in_navigation && (
                    <BadgeUI className="gap-1.5 bg-teal-50 text-teal-700 ring-teal-600/20 dark:bg-teal-950/30 dark:text-teal-300 font-medium">
                      <Compass className="h-3 w-3" />
                      {t('In Navigation')}
                    </BadgeUI>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
                  {/* Copyable Slug */}
                  <div className="flex items-center gap-1">
                    <BadgeUI className="bg-zinc-100 font-mono text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400">
                      /page/{page?.slug}
                    </BadgeUI>
                    <button
                      type="button"
                      onClick={handleCopySlug}
                      className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                      title={t('Copy slug')}
                    >
                      {copiedSlug ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Parent Page Indicator */}
                  {page?.parent && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <CornerDownRight className="h-3.5 w-3.5 text-muted-foreground/60 rtl:scale-x-[-1]" />
                      <span>{t('Parent')}:</span>
                      <button
                        type="button"
                        onClick={() => router.visit(route('custom-pages.show', page.parent.id))}
                        className="font-medium text-primary hover:underline cursor-pointer"
                      >
                        {page.parent.title}
                      </button>
                    </div>
                  )}

                  {/* Sort Order */}
                  <span title={t('Display sort order')}>
                    <BadgeUI className="bg-zinc-100 font-mono text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400">
                      #{page?.order ?? 0}
                    </BadgeUI>
                  </span>

                  {/* View on Store Link */}
                  {page?.status === 'published' && currentStore?.slug && (
                    <a
                      href={`/${currentStore.slug}/page/${page.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                    >
                      <span>{t('View on Store')}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right Side: Meta timestamps */}
            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 text-xs text-muted-foreground pt-3 sm:pt-0 border-t sm:border-t-0 border-border/50">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                <span>{t('Created')}:</span>
                <span className="font-medium text-foreground">{formatDate(page?.created_at)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground/70" />
                <span>{t('Updated')}:</span>
                <span className="font-medium text-foreground">{formatDate(page?.updated_at)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. TOP KPI STATS CARDS (Matching Standard Design from Categories & Dashboard) */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Total Views */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-blue-900/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Total Views')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">
                  {page?.views || 0}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    {t('Storefront visits')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-blue-100 p-2.5 sm:p-3 dark:bg-blue-900/40">
                <Eye className="h-6 w-6 text-blue-600 sm:h-7 sm:w-7 dark:text-blue-400" />
              </div>
            </div>
          </div>

          {/* Card 2: Status */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-emerald-900/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Status')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white capitalize">
                  {page?.status || 'published'}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {page?.status === 'published' ? t('Live on storefront') : t('Hidden / Inactive')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-emerald-100 p-2.5 sm:p-3 dark:bg-emerald-900/40">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 sm:h-7 sm:w-7 dark:text-emerald-400" />
              </div>
            </div>
          </div>

          {/* Card 3: In Navigation */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-purple-900/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Navigation')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">
                  {page?.show_in_navigation ? t('Visible') : t('Hidden')}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                    {page?.show_in_navigation ? t('Linked in header menu') : t('Direct URL access only')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-purple-100 p-2.5 sm:p-3 dark:bg-purple-900/40">
                <Compass className="h-6 w-6 text-purple-600 sm:h-7 sm:w-7 dark:text-purple-400" />
              </div>
            </div>
          </div>

          {/* Card 4: Subpages Count */}
          <div className="relative overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-amber-50 rtl:right-auto rtl:left-0 rtl:rounded-br-full rtl:rounded-bl-none dark:bg-amber-900/20" />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="mb-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('Subpages')}</p>
                <p className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-white">
                  {children.length}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    {children.length > 0 ? t('Direct child subpages') : t('No child subpages')}
                  </span>
                </div>
              </div>
              <div className="relative z-10 rounded-xl bg-amber-100 p-2.5 sm:p-3 dark:bg-amber-900/40">
                <FolderTree className="h-6 w-6 text-amber-600 sm:h-7 sm:w-7 dark:text-amber-400" />
              </div>
            </div>
          </div>
        </div>

        {/* 3. MAIN CONTENT & SIDEBAR DETAILS GRID (Using standard lg:grid-cols-12 from categories/show) */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Main Content Column (Left - 8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            {/* Page Body Content Card */}
            <Card className="border border-border/80 shadow-xs">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 sm:pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold">{t('Page Body Content')}</CardTitle>
                    <CardDescription className="text-xs">{t('Formatted HTML storefront preview')}</CardDescription>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* View Switcher */}
                  <div className="flex items-center gap-1 border rounded-md p-0.5 bg-muted/40">
                    <Button
                      type="button"
                      variant={contentView === 'preview' ? 'default' : 'ghost'}
                      size="sm"
                      className="h-7 px-2.5 text-xs gap-1 cursor-pointer"
                      onClick={() => setContentView('preview')}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{t('Rendered Preview')}</span>
                    </Button>
                    <Button
                      type="button"
                      variant={contentView === 'html' ? 'default' : 'ghost'}
                      size="sm"
                      className="h-7 px-2.5 text-xs gap-1 cursor-pointer"
                      onClick={() => setContentView('html')}
                    >
                      <Code className="h-3.5 w-3.5" />
                      <span>{t('HTML Source')}</span>
                    </Button>
                  </div>

                  {/* Copy HTML Button */}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyHtml}
                    className="h-7 px-2.5 text-xs gap-1 cursor-pointer"
                    title={t('Copy raw HTML')}
                  >
                    {copiedHtml ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedHtml ? t('Copied') : t('Copy HTML')}</span>
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="pt-1">
                {contentView === 'preview' ? (
                  <div className="border border-border/70 rounded-xl p-5 sm:p-6 bg-card shadow-xs min-h-[350px]">
                    {page?.content ? (
                      <div
                        className="prose prose-slate dark:prose-invert max-w-none break-words [&_img]:h-auto [&_img]:max-w-full [&_table]:max-w-full [&_pre]:overflow-x-auto"
                        dangerouslySetInnerHTML={{ __html: page.content }}
                      />
                    ) : (
                      <div className="h-48 flex flex-col items-center justify-center text-muted-foreground gap-2">
                        <FileText className="h-10 w-10 opacity-30" />
                        <p className="text-sm">{t('This page has no content.')}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative border border-input rounded-xl overflow-hidden bg-zinc-950 text-zinc-100 p-4 font-mono text-xs max-h-[500px] overflow-auto leading-relaxed">
                    <pre className="whitespace-pre-wrap break-all">
                      {page?.content || '<!-- ' + t('Empty content') + ' -->'}
                    </pre>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Nested Subpages Card (Only shown if page has subpages) */}
            {children.length > 0 && (
              <Card className="border border-border/80 shadow-xs">
                <CardHeader className="flex flex-row items-center justify-between pb-3 sm:pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FolderTree className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold">
                        {t('Subpages')} ({children.length})
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {t('Nested child pages organized under this page')}
                      </CardDescription>
                    </div>
                  </div>

                  <BadgeUI className="bg-purple-50 font-medium text-purple-700 ring-purple-600/20 dark:bg-purple-950/30 dark:text-purple-300">
                    {t('{{count}} Total', { count: children.length })}
                  </BadgeUI>
                </CardHeader>

                <CardContent className="pt-1">
                  <div className="space-y-3">
                    {children.map((child: any) => (
                      <div
                        key={child.id}
                        className="group border border-border/80 bg-card hover:border-primary/40 flex flex-wrap items-center justify-between gap-3 rounded-xl p-3 transition-all duration-200 hover:shadow-xs sm:p-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl border bg-muted/40 shrink-0">
                            <GitFork className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm text-foreground truncate">
                                {child.title}
                              </span>
                              <BadgeUI
                                className={
                                  child.status === 'published'
                                    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 text-[10px]'
                                    : 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400 text-[10px]'
                                }
                              >
                                {child.status}
                              </BadgeUI>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                              <span>/page/{child.slug}</span>
                              <span>•</span>
                              <span>{child.views || 0} {t('views')}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => router.visit(route('custom-pages.show', child.id))}
                                  className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>{t('View Subpage')}</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar Column (Right - 4 cols) */}
          <div className="space-y-6 lg:col-span-4">
            {/* Card 1: Configuration & Hierarchy */}
            <Card className="border border-border/80 shadow-xs">
              <CardHeader className="pb-3 sm:pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <SlidersHorizontal className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold">{t('Configuration & Hierarchy')}</CardTitle>
                    <CardDescription className="text-xs">{t('Page settings, template, and taxonomy')}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 pt-1 text-xs">
                {/* Template */}
                <div className="border-border/50 flex items-center justify-between border-b py-2">
                  <span className="text-muted-foreground">{t('Template')}</span>
                  <div className="flex items-center gap-1.5 font-medium text-foreground">
                    {renderTemplateIcon(page?.template)}
                    <span>{getTemplateLabel(page?.template)}</span>
                  </div>
                </div>

                {/* Status */}
                <div className="border-border/50 flex items-center justify-between border-b py-2">
                  <span className="text-muted-foreground">{t('Publication')}</span>
                  <BadgeUI
                    className={
                      page?.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 font-medium'
                        : 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400 font-medium'
                    }
                  >
                    {page?.status}
                  </BadgeUI>
                </div>

                {/* Hierarchy Level */}
                <div className="border-border/50 flex items-center justify-between border-b py-2">
                  <span className="text-muted-foreground">{t('Hierarchy Level')}</span>
                  <span className="font-medium text-foreground">
                    {isRootPage ? t('Root Page (Top Level)') : t('Subpage (Nested)')}
                  </span>
                </div>

                {/* Parent Page */}
                <div className="border-border/50 flex items-center justify-between border-b py-2">
                  <span className="text-muted-foreground">{t('Parent Page')}</span>
                  {page?.parent ? (
                    <button
                      type="button"
                      onClick={() => router.visit(route('custom-pages.show', page.parent.id))}
                      className="font-medium text-primary hover:underline cursor-pointer truncate max-w-[150px]"
                    >
                      {page.parent.title}
                    </button>
                  ) : (
                    <span className="text-muted-foreground italic">{t('None (Root Page)')}</span>
                  )}
                </div>

                {/* Display Sort Order */}
                <div className="border-border/50 flex items-center justify-between border-b py-2">
                  <span className="text-muted-foreground">{t('Display Sort Order')}</span>
                  <BadgeUI className="bg-zinc-100 font-mono text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400">
                    #{page?.order ?? 0}
                  </BadgeUI>
                </div>

                {/* Show in Navigation */}
                <div className="border-border/50 flex items-center justify-between border-b py-2">
                  <span className="text-muted-foreground">{t('Show in Navigation')}</span>
                  <BadgeUI
                    className={
                      page?.show_in_navigation
                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400'
                        : 'bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400'
                    }
                  >
                    {page?.show_in_navigation ? t('Enabled') : t('Disabled')}
                  </BadgeUI>
                </div>

                {/* Allow Comments */}
                <div className="border-border/50 flex items-center justify-between border-b py-2">
                  <span className="text-muted-foreground">{t('Customer Comments')}</span>
                  <span className="font-medium text-foreground">
                    {page?.allow_comments ? t('Allowed') : t('Disabled')}
                  </span>
                </div>

                {/* Created Date */}
                <div className="border-border/50 flex items-center justify-between border-b py-2">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {t('Created At')}
                  </span>
                  <span className="font-medium text-foreground">{formatDate(page?.created_at)}</span>
                </div>

                {/* Updated Date */}
                <div className="flex items-center justify-between py-2">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {t('Updated At')}
                  </span>
                  <span className="font-medium text-foreground">{formatDate(page?.updated_at)}</span>
                </div>
              </CardContent>
            </Card>

            {/* Card 2: SEO Snippet & Search Engine Preview */}
            <Card className="border border-border/80 shadow-xs">
              <CardHeader className="pb-3 sm:pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-semibold">{t('Search Engine Optimization (SEO)')}</CardTitle>
                    <CardDescription className="text-xs">{t('Search snippet preview and metadata tags')}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-1 text-xs">
                {/* Google Search Mockup Snippet */}
                <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 shadow-xs space-y-1.5 text-start">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground truncate">
                    <div className="w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Globe className="h-2.5 w-2.5 text-primary" />
                    </div>
                    <span className="truncate font-mono text-[11px]">{pageStoreUrl}</span>
                  </div>

                  <h4 className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer truncate">
                    {page?.meta_title || page?.title}
                  </h4>

                  <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                    {page?.meta_description ||
                      t('No custom meta description configured. Search engines will automatically generate one.')}
                  </p>
                </div>

                {/* SEO Parameters Details */}
                <div className="space-y-2 pt-1">
                  {page?.meta_keywords && (
                    <div className="space-y-1">
                      <span className="text-muted-foreground block text-[11px]">{t('Keywords')}</span>
                      <div className="flex flex-wrap gap-1">
                        {page.meta_keywords.split(',').map((kw: string, i: number) => (
                          <BadgeUI key={i} className="text-[10px] bg-muted font-normal">
                            {kw.trim()}
                          </BadgeUI>
                        ))}
                      </div>
                    </div>
                  )}

                  {page?.canonical_url && (
                    <div className="space-y-0.5">
                      <span className="text-muted-foreground block text-[11px]">{t('Canonical URL')}</span>
                      <span className="font-mono text-[11px] text-foreground truncate block">
                        {page.canonical_url}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/40">
                    <div>
                      <span className="text-muted-foreground block text-[11px]">{t('Index in Search')}</span>
                      <span className="font-semibold text-foreground">
                        {page?.index_in_search ? t('Yes (Index)') : t('No (NoIndex)')}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[11px]">{t('Follow Links')}</span>
                      <span className="font-semibold text-foreground">
                        {page?.follow_links ? t('Yes (Follow)') : t('No (NoFollow)')}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageTemplate>
  );
}