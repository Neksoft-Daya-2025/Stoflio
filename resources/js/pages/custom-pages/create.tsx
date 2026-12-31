import React, { useState, useEffect, useMemo } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
  FileText,
  SlidersHorizontal,
  Sparkles,
  FolderTree,
  GitFork,
  Globe,
  Compass,
  MessageSquare,
  RotateCcw,
  Layout,
  Scale,
  Phone,
  HelpCircle as FaqIcon,
  Search,
  CheckCircle2,
  Clock,
  Lock,
  Check,
  Code,
  Eye,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import BadgeUI from '@/components/badge-ui';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';
import { toast } from '@/components/custom-toast';
import InputError from '@/components/input-error';
import { cn } from '@/lib/utils';

interface HierarchicalPageOption {
  id: number;
  title: string;
  parent_id: number | null;
  depth: number;
}

function buildHierarchicalPageOptions(pagesList: any[]): HierarchicalPageOption[] {
  const allIds = new Set<number>();
  const childrenMap = new Map<number, any[]>();

  pagesList.forEach((p) => {
    allIds.add(Number(p.id));
  });

  const rootItems: any[] = [];
  pagesList.forEach((p) => {
    const parentId = p.parent_id ? Number(p.parent_id) : null;
    if (!parentId || !allIds.has(parentId)) {
      rootItems.push(p);
    } else {
      if (!childrenMap.has(parentId)) {
        childrenMap.set(parentId, []);
      }
      childrenMap.get(parentId)!.push(p);
    }
  });

  rootItems.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || (a.title || '').localeCompare(b.title || ''));

  const result: HierarchicalPageOption[] = [];

  function traverse(item: any, depth: number) {
    result.push({
      ...item,
      depth,
    });
    const children = childrenMap.get(Number(item.id)) || [];
    children.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || (a.title || '').localeCompare(b.title || ''));
    children.forEach((child) => traverse(child, depth + 1));
  }

  rootItems.forEach((r) => traverse(r, 0));
  return result;
}

export default function CreateCustomPage() {
  const { t } = useTranslation();
  const { parentPages = [], selectedParentId, errors = {}, auth } = usePage().props as any;

  const [currentStep, setCurrentStep] = useState(0);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [contentView, setContentView] = useState<'editor' | 'preview'>('editor');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState(() => {
    let initialParent = 'none';
    if (selectedParentId) {
      initialParent = String(selectedParentId);
    } else if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const p = urlParams.get('parent_id');
      if (p) initialParent = String(p);
    }
    return {
      title: '',
      slug: '',
      content: '',
      template: 'default',
      status: 'draft',
      parent_id: initialParent,
      order: 0,
      show_in_navigation: false,
      allow_comments: false,
      meta_title: '',
      meta_description: '',
      meta_keywords: '',
      canonical_url: '',
      index_in_search: true,
      follow_links: true,
    };
  });

  // Keep parent_id synced if selectedParentId prop changes or URL updates
  useEffect(() => {
    if (selectedParentId && formData.parent_id !== String(selectedParentId)) {
      setFormData((prev) => ({ ...prev, parent_id: String(selectedParentId) }));
    } else if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const p = urlParams.get('parent_id');
      if (p && formData.parent_id !== String(p)) {
        setFormData((prev) => ({ ...prev, parent_id: String(p) }));
      }
    }
  }, [selectedParentId]);

  const hierarchicalParentOptions = useMemo(
    () => buildHierarchicalPageOptions(parentPages),
    [parentPages]
  );

  const STEPS = [
    { key: 'content', label: t('General & Content'), icon: FileText },
    { key: 'settings', label: t('Settings & Hierarchy'), icon: SlidersHorizontal },
    { key: 'seo', label: t('SEO Optimization'), icon: Sparkles },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'slug') {
      setSlugManuallyEdited(true);
    }

    if (clientErrors[name]) {
      setClientErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Auto-generate slug from title
  useEffect(() => {
    if (!slugManuallyEdited && formData.title) {
      const generatedSlug = formData.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '');

      setFormData((prev) => ({
        ...prev,
        slug: generatedSlug,
      }));
    }
  }, [formData.title, slugManuallyEdited]);

  const handleRegenerateSlug = () => {
    if (!formData.title) return;
    const generated = formData.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');

    setFormData((prev) => ({ ...prev, slug: generated }));
    setSlugManuallyEdited(false);
    toast.success(t('Slug regenerated from title'));
  };

  const validateStep = (stepIndex: number): boolean => {
    const errs: Record<string, string> = {};
    if (stepIndex === 0) {
      if (!formData.title.trim()) {
        errs.title = t('Page title is required');
      }
    }
    setClientErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.error(Object.values(errs)[0]);
      return false;
    }
    return true;
  };

  const insertSampleHTML = (type: 'about' | 'faq' | 'legal') => {
    let sample = '';
    if (type === 'about') {
      sample = `<div class="space-y-6">
  <div class="border-b pb-4">
    <h1 class="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">About Our Store</h1>
    <p class="text-lg text-gray-600 dark:text-gray-400 mt-2">Delivering quality products and exceptional customer experiences.</p>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-6 my-8">
    <div class="p-6 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
      <h3 class="text-xl font-semibold mb-2">Our Mission</h3>
      <p class="text-sm text-gray-600 dark:text-gray-300">To make quality and style accessible to everyone with reliable service.</p>
    </div>
    <div class="p-6 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
      <h3 class="text-xl font-semibold mb-2">Fast Delivery</h3>
      <p class="text-sm text-gray-600 dark:text-gray-300">Quick dispatch with worldwide shipping and real-time tracking.</p>
    </div>
    <div class="p-6 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
      <h3 class="text-xl font-semibold mb-2">24/7 Support</h3>
      <p class="text-sm text-gray-600 dark:text-gray-300">Our dedicated team is always here to assist with any questions.</p>
    </div>
  </div>
</div>`;
    } else if (type === 'faq') {
      sample = `<div class="space-y-6 max-w-4xl mx-auto">
  <h1 class="text-3xl font-bold mb-4">Frequently Asked Questions</h1>
  <div class="space-y-4">
    <div class="p-5 bg-gray-50 dark:bg-gray-800 rounded-xl border">
      <h3 class="font-semibold text-lg mb-2">What are the shipping options?</h3>
      <p class="text-gray-600 dark:text-gray-300 text-sm">We provide standard and express shipping across all major regions.</p>
    </div>
    <div class="p-5 bg-gray-50 dark:bg-gray-800 rounded-xl border">
      <h3 class="font-semibold text-lg mb-2">How can I track my order?</h3>
      <p class="text-gray-600 dark:text-gray-300 text-sm">Once shipped, you will receive a tracking link via email and SMS.</p>
    </div>
  </div>
</div>`;
    } else {
      sample = `<div class="space-y-6 max-w-4xl">
  <h1 class="text-3xl font-bold mb-2">Terms and Conditions</h1>
  <p class="text-sm text-gray-500">Last updated: ${new Date().toLocaleDateString()}</p>
  <div class="space-y-4 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
    <h2 class="text-xl font-semibold mt-6 mb-2">1. Overview</h2>
    <p>By visiting our site or purchasing something from us, you engage in our "Service" and agree to be bound by the following terms.</p>
    <h2 class="text-xl font-semibold mt-6 mb-2">2. Products & Services</h2>
    <p>We reserve the right to limit sales to any person, geographic region or jurisdiction on a case-by-case basis.</p>
  </div>
</div>`;
    }

    setFormData((prev) => ({ ...prev, content: sample }));
    toast.success(t('Sample template inserted'));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validateStep(0)) {
      setCurrentStep(0);
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);

    router.post(route('custom-pages.store'), formData, {
      preserveScroll: true,
      onSuccess: () => {
        setIsSubmitting(false);
        toast.success(t('Page created successfully!'));
      },
      onError: (errs) => {
        setIsSubmitting(false);
        const errorMessage = errs.error || Object.values(errs)[0] || t('Failed to create page');
        toast.error(errorMessage as string);
      },
    });
  };

  const getCounterColor = (current: number, max: number) => {
    if (current === 0) return 'text-muted-foreground';
    if (current >= max) return 'text-red-500 font-semibold';
    if (current >= max * 0.85) return 'text-amber-500 font-medium';
    return 'text-emerald-600 dark:text-emerald-400 font-medium';
  };

  const currentStore = auth?.user?.current_store;
  const storefrontHost = typeof window !== 'undefined' ? window.location.origin : '';
  const previewPageUrl = `${storefrontHost}${currentStore?.slug ? `/${currentStore.slug}` : ''}/page/${formData.slug || 'page-slug'}`;
  const selectedParent = parentPages.find((p: any) => String(p.id) === String(formData.parent_id));

  return (
    <PageTemplate
      title={t('Create Custom Page')}
      description={t('Create a new custom storefront page and fill in the required details.')}
      url="/custom-pages/create"
      actions={[]}
      backUrl={route('custom-pages.index')}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Custom Pages'), href: route('custom-pages.index') },
        { title: t('Create Page') },
      ]}
    >
      <div className="space-y-6">
        {/* Step Indicator Header (Identical design to products/create.tsx) */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl p-4 shadow-xs">
          <div className="flex items-center w-full overflow-x-auto pb-1 sm:pb-0">
            {STEPS.map((s, i) => {
              const done = i < currentStep;
              const active = i === currentStep;
              return (
                <div key={s.key} className="flex items-center flex-1 last:flex-none">
                  <button
                    type="button"
                    onClick={() => {
                      if (i < currentStep || validateStep(currentStep)) {
                        setCurrentStep(i);
                      }
                    }}
                    className="flex items-center gap-2 shrink-0 cursor-pointer text-start focus:outline-none"
                  >
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors ${
                        done
                          ? 'bg-primary border-primary text-white'
                          : active
                          ? 'border-primary text-primary bg-white dark:bg-zinc-900'
                          : 'border-zinc-300 dark:border-zinc-600 text-zinc-400 bg-white dark:bg-zinc-900'
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : i + 1}
                    </div>
                    <span
                      className={`text-xs sm:text-sm font-medium whitespace-nowrap ${
                        active
                          ? 'text-primary font-semibold'
                          : done
                          ? 'text-zinc-700 dark:text-zinc-300'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                    >
                      {s.label}
                    </span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-px mx-3 min-w-[20px] transition-colors ${
                        done ? 'bg-primary' : 'bg-zinc-200 dark:bg-zinc-800'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <form noValidate onSubmit={handleSubmit} className="space-y-6">
          {/* STEP 0: GENERAL & CONTENT */}
          {currentStep === 0 && (
            <div className="space-y-6 animate-in fade-in-50 duration-200">
              {/* Card 1: Page Identity */}
              <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800">
                <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base sm:text-lg">{t('Page Information')}</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">
                        {t('Core identification, title, and public URL slug')}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-4 sm:p-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    {/* Page Title */}
                    <div className="space-y-1.5">
                      <Label htmlFor="title" required className="text-sm font-medium">
                        {t('Page Title')}
                      </Label>
                      <Input
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder={t('e.g. About Our Brand, Return Policy, FAQ')}
                        className="h-10 text-sm"
                        aria-invalid={!!clientErrors.title || !!errors.title}
                      />
                      <InputError message={clientErrors.title || errors.title} />
                    </div>

                    {/* Slug */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="slug" className="text-sm font-medium">
                          {t('URL Slug')}
                        </Label>
                        {formData.title && (
                          <button
                            type="button"
                            onClick={handleRegenerateSlug}
                            className="text-xs text-primary hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            {t('Reset Slug')}
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <span className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-mono">
                          /page/
                        </span>
                        <Input
                          id="slug"
                          name="slug"
                          value={formData.slug}
                          onChange={handleInputChange}
                          placeholder={t('about-us')}
                          className="ps-16 h-10 text-sm font-mono"
                          aria-invalid={!!errors.slug}
                        />
                      </div>
                      <InputError message={errors.slug} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Card 2: Page Body Content */}
              <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800">
                <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary">
                        <Code className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-base sm:text-lg">{t('Page Content')}</CardTitle>
                        <CardDescription className="text-xs sm:text-sm">
                          {t('Write HTML content styled with Tailwind CSS')}
                        </CardDescription>
                      </div>
                    </div>

                    {/* View Switcher & Samples */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-1 border rounded-md p-0.5 bg-muted/40">
                        <Button
                          type="button"
                          variant={contentView === 'editor' ? 'default' : 'ghost'}
                          size="sm"
                          className="h-7 px-2.5 text-xs gap-1"
                          onClick={() => setContentView('editor')}
                        >
                          <Code className="h-3.5 w-3.5" />
                          <span>{t('HTML Source')}</span>
                        </Button>
                        <Button
                          type="button"
                          variant={contentView === 'preview' ? 'default' : 'ghost'}
                          size="sm"
                          className="h-7 px-2.5 text-xs gap-1"
                          onClick={() => setContentView('preview')}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>{t('Live Preview')}</span>
                        </Button>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => insertSampleHTML('about')}
                        className="h-7 px-2 text-xs"
                      >
                        {t('Sample About')}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => insertSampleHTML('faq')}
                        className="h-7 px-2 text-xs"
                      >
                        {t('Sample FAQ')}
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-4 sm:p-6 space-y-3">
                  {contentView === 'editor' ? (
                    <div className="relative border border-input rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-primary/20 bg-background">
                      <textarea
                        name="content"
                        value={formData.content}
                        onChange={handleInputChange}
                        placeholder={t('Write your custom page HTML and content here... (Supports Tailwind CSS classes)')}
                        rows={14}
                        className="w-full p-4 text-sm font-mono leading-relaxed bg-transparent outline-none resize-y min-h-[320px] text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                  ) : (
                    <div className="border border-border/80 rounded-xl p-4 sm:p-8 min-h-[320px] bg-card overflow-auto">
                      {formData.content ? (
                        <div
                          className="prose prose-slate dark:prose-invert max-w-none break-words [&_img]:h-auto [&_img]:max-w-full [&_table]:max-w-full [&_pre]:overflow-x-auto"
                          dangerouslySetInnerHTML={{ __html: formData.content }}
                        />
                      ) : (
                        <div className="h-48 flex flex-col items-center justify-center text-muted-foreground gap-2">
                          <Eye className="h-8 w-8 opacity-40" />
                          <p className="text-sm">{t('Nothing to preview yet. Add some HTML content in the editor.')}</p>
                        </div>
                      )}
                    </div>
                  )}

                  <InputError message={errors.content} />
                </CardContent>
              </Card>
            </div>
          )}

          {/* STEP 1: SETTINGS & HIERARCHY */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in-50 duration-200">
              {/* Card 1: Template & Publication */}
              <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800">
                <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <SlidersHorizontal className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base sm:text-lg">{t('Layout & Publication')}</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">
                        {t('Choose layout template and store visibility status')}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-4 sm:p-6 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    {/* Template */}
                    <div className="space-y-1.5">
                      <Label htmlFor="template" required className="text-sm font-medium">
                        {t('Page Template')}
                      </Label>
                      <Select value={formData.template} onValueChange={(val) => handleSelectChange('template', val)}>
                        <SelectTrigger className="h-10 text-sm">
                          <SelectValue placeholder={t('Select page template')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="default">
                            <div className="flex items-center gap-2">
                              <Layout className="h-4 w-4 text-primary" />
                              <span>{t('Default Template')}</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="legal">
                            <div className="flex items-center gap-2">
                              <Scale className="h-4 w-4 text-amber-600" />
                              <span>{t('Legal / Policy Template')}</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="contact">
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-blue-600" />
                              <span>{t('Contact Template')}</span>
                            </div>
                          </SelectItem>
                          <SelectItem value="faq">
                            <div className="flex items-center gap-2">
                              <FaqIcon className="h-4 w-4 text-emerald-600" />
                              <span>{t('FAQ Template')}</span>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <InputError message={errors.template} />
                    </div>

                    {/* Status */}
                    <div className="space-y-1.5">
                      <Label htmlFor="status" required className="text-sm font-medium">
                        {t('Publication Status')}
                      </Label>
                      <Select value={formData.status} onValueChange={(val) => handleSelectChange('status', val)}>
                        <SelectTrigger className="h-10 text-sm">
                          <SelectValue placeholder={t('Select status')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="published">
                            {t('Published (Live on Store)')}
                          </SelectItem>
                          <SelectItem value="draft">
                            {t('Draft (Hidden / In Progress)')}
                          </SelectItem>
                          <SelectItem value="private">
                            {t('Private (Internal Access Only)')}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <InputError message={errors.status} />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Card 2: Hierarchy & Navigation */}
              <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800">
                <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <FolderTree className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-base sm:text-lg">{t('Hierarchy & Placement')}</CardTitle>
                      <CardDescription className="text-xs sm:text-sm">
                        {t('Configure parent-child tree structure and navigation toggles')}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-4 sm:p-6 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    {/* Parent Page with Hierarchical Tree Indentation (Matches Category Create) */}
                    <div className="space-y-1.5">
                      <Label htmlFor="parent_id" className="text-sm font-medium flex items-center gap-1.5">
                        <FolderTree className="h-4 w-4 text-primary" />
                        <span>{t('Parent Page (Hierarchy)')}</span>
                      </Label>
                      <Select
                        value={formData.parent_id}
                        onValueChange={(val) => handleSelectChange('parent_id', val)}
                      >
                        <SelectTrigger id="parent_id" className="h-10 text-sm" aria-invalid={!!errors.parent_id}>
                          <SelectValue placeholder={t('Select parent page')}>
                            {formData.parent_id === 'none' || formData.parent_id === 'null' ? (
                              <div className="flex items-center gap-2">
                                <FolderTree className="text-primary h-3.5 w-3.5 shrink-0" />
                                <span className="font-medium">{t('None (Root Page)')}</span>
                              </div>
                            ) : selectedParent ? (
                              <div className="flex items-center gap-2">
                                <div className="border-border/80 bg-muted/40 relative flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded border">
                                  {selectedParent.parent_id ? (
                                    <GitFork className="h-2.5 w-2.5 text-amber-600 dark:text-amber-400" />
                                  ) : (
                                    <FolderTree className="h-2.5 w-2.5 text-sky-600 dark:text-sky-400" />
                                  )}
                                </div>
                                <span className="truncate font-medium">{selectedParent.title}</span>
                              </div>
                            ) : undefined}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent className="max-h-[300px]">
                          <SelectItem value="none">
                            <div className="flex items-center gap-2 py-0.5">
                              <div className="border-border/80 bg-muted/40 relative flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded border border-dashed">
                                <FolderTree className="text-primary h-3 w-3" />
                              </div>
                              <span className="text-foreground font-semibold">{t('None (Root Page)')}</span>
                            </div>
                          </SelectItem>
                          {hierarchicalParentOptions.map((pPage: any) => (
                            <SelectItem key={pPage.id} value={String(pPage.id)}>
                              <div
                                className="flex items-center gap-2 py-0.5"
                                style={{ paddingInlineStart: `${pPage.depth * 14}px` }}
                              >
                                {pPage.depth > 0 && (
                                  <span className="text-muted-foreground/60 select-none font-mono text-xs rtl:scale-x-[-1]">
                                    {pPage.depth === 1 ? '└─' : '└──'}
                                  </span>
                                )}
                                <div className="border-border/80 bg-muted/40 relative flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded border">
                                  {pPage.depth === 0 ? (
                                    <FolderTree className="h-3 w-3 text-sky-600 dark:text-sky-400" />
                                  ) : (
                                    <GitFork className="h-3 w-3 text-amber-600 dark:text-amber-400" />
                                  )}
                                </div>
                                <span
                                  className={cn(
                                    'truncate',
                                    pPage.depth === 0
                                      ? 'text-foreground font-semibold'
                                      : 'text-foreground/90 font-normal'
                                  )}
                                >
                                  {pPage.title}
                                </span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <InputError message={errors.parent_id} />
                      <p className="text-[11px] text-muted-foreground">
                        {selectedParent
                          ? t('This page will be grouped as a subpage under "{{parent}}".', { parent: selectedParent.title })
                          : t('This page will be displayed as a standalone top-level root page.')}
                      </p>
                    </div>

                    {/* Display Order */}
                    <div className="space-y-1.5">
                      <Label htmlFor="order" className="text-sm font-medium">
                        {t('Display Sort Order')}
                      </Label>
                      <Input
                        id="order"
                        name="order"
                        type="number"
                        value={formData.order.toString()}
                        onChange={handleInputChange}
                        placeholder="0"
                        className="h-10 text-sm"
                        aria-invalid={!!errors.order}
                      />
                      <InputError message={errors.order} />
                    </div>
                  </div>

                  {/* Navigation Toggles */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="flex items-center justify-between p-3.5 rounded-xl border bg-muted/20">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-medium flex items-center gap-1.5">
                          <Compass className="h-4 w-4 text-primary" />
                          {t('Show in Navigation Menu')}
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          {t('Display link in the storefront navigation menu')}
                        </p>
                      </div>
                      <Switch
                        checked={formData.show_in_navigation}
                        onCheckedChange={(checked) => handleSwitchChange('show_in_navigation', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3.5 rounded-xl border bg-muted/20">
                      <div className="space-y-0.5">
                        <Label className="text-sm font-medium flex items-center gap-1.5">
                          <MessageSquare className="h-4 w-4 text-primary" />
                          {t('Allow Customer Comments')}
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          {t('Enable comments on this page')}
                        </p>
                      </div>
                      <Switch
                        checked={formData.allow_comments}
                        onCheckedChange={(checked) => handleSwitchChange('allow_comments', checked)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* STEP 2: SEO OPTIMIZATION */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in-50 duration-200">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left 2 Cols: Form Inputs */}
                <div className="lg:col-span-2 space-y-6">
                  <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800">
                    <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                      <div className="flex items-center gap-2">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                          <Sparkles className="h-5 w-5" />
                        </div>
                        <div>
                          <CardTitle className="text-base sm:text-lg">{t('Search Engine Optimization (SEO)')}</CardTitle>
                          <CardDescription className="text-xs sm:text-sm">
                            {t('Optimize metadata to improve organic search visibility')}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="p-4 sm:p-6 space-y-4">
                      {/* Meta Title */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="meta_title" className="text-sm font-medium">
                            {t('Meta Title')}
                          </Label>
                          <span className={cn('text-xs', getCounterColor(formData.meta_title.length, 60))}>
                            {formData.meta_title.length} / 60 {t('characters')}
                          </span>
                        </div>
                        <Input
                          id="meta_title"
                          name="meta_title"
                          value={formData.meta_title}
                          onChange={handleInputChange}
                          placeholder={formData.title || t('SEO title for search engines')}
                          maxLength={60}
                          className="h-10 text-sm"
                          aria-invalid={!!errors.meta_title}
                        />
                        <InputError message={errors.meta_title} />
                      </div>

                      {/* Meta Description */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="meta_description" className="text-sm font-medium">
                            {t('Meta Description')}
                          </Label>
                          <span className={cn('text-xs', getCounterColor(formData.meta_description.length, 160))}>
                            {formData.meta_description.length} / 160 {t('characters')}
                          </span>
                        </div>
                        <textarea
                          id="meta_description"
                          name="meta_description"
                          value={formData.meta_description}
                          onChange={handleInputChange}
                          placeholder={t('Brief summary of this page for search results...')}
                          maxLength={160}
                          rows={3}
                          className="w-full p-3 text-sm rounded-md border border-input bg-transparent outline-none focus:ring-2 focus:ring-primary/20"
                        />
                        <InputError message={errors.meta_description} />
                      </div>

                      {/* Meta Keywords */}
                      <div className="space-y-1.5">
                        <Label htmlFor="meta_keywords" className="text-sm font-medium">
                          {t('Meta Keywords')}
                        </Label>
                        <Input
                          id="meta_keywords"
                          name="meta_keywords"
                          value={formData.meta_keywords}
                          onChange={handleInputChange}
                          placeholder={t('about, policy, help, company')}
                          className="h-10 text-sm"
                          aria-invalid={!!errors.meta_keywords}
                        />
                        <InputError message={errors.meta_keywords} />
                      </div>

                      {/* Canonical URL */}
                      <div className="space-y-1.5">
                        <Label htmlFor="canonical_url" className="text-sm font-medium">
                          {t('Canonical URL')}
                        </Label>
                        <Input
                          id="canonical_url"
                          name="canonical_url"
                          value={formData.canonical_url}
                          onChange={handleInputChange}
                          placeholder={previewPageUrl}
                          className="h-10 text-sm font-mono"
                          aria-invalid={!!errors.canonical_url}
                        />
                        <InputError message={errors.canonical_url} />
                      </div>

                      {/* Search Index & Follow Links */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                          <div>
                            <Label className="text-xs font-semibold">{t('Index in Search')}</Label>
                            <p className="text-[11px] text-muted-foreground">{t('Allow Google to index')}</p>
                          </div>
                          <Switch
                            checked={formData.index_in_search}
                            onCheckedChange={(checked) => handleSwitchChange('index_in_search', checked)}
                          />
                        </div>

                        <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                          <div>
                            <Label className="text-xs font-semibold">{t('Follow Links')}</Label>
                            <p className="text-[11px] text-muted-foreground">{t('Allow link following')}</p>
                          </div>
                          <Switch
                            checked={formData.follow_links}
                            onCheckedChange={(checked) => handleSwitchChange('follow_links', checked)}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Right 1 Col: Google Mockup */}
                <div>
                  <Card className="shadow-xs border-zinc-200/80 dark:border-zinc-800 sticky top-20">
                    <CardHeader className="pb-3 border-b border-zinc-100 dark:border-zinc-800">
                      <div className="flex items-center gap-2">
                        <Search className="h-4 w-4 text-primary" />
                        <CardTitle className="text-sm font-medium">{t('Search Result Preview')}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 space-y-3">
                      <div className="p-4 rounded-xl border bg-card shadow-xs space-y-1 text-start">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground truncate">
                          <div className="w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <Globe className="h-2.5 w-2.5 text-primary" />
                          </div>
                          <span className="truncate">{previewPageUrl}</span>
                        </div>

                        <h4 className="text-base text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer truncate">
                          {formData.meta_title || formData.title || t('Your Page Title Here')}
                        </h4>

                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                          {formData.meta_description ||
                            t('Write a compelling meta description to attract organic visitors from search engines to this page.')}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Stepper Navigation (Plain flex layout, not inside a card - Matches Screenshot 3) */}
          <div className="flex items-center justify-between pt-4">
            {currentStep > 0 ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentStep((s) => s - 1)}
                className="cursor-pointer"
              >
                {t('Back')}
              </Button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-3">
              {currentStep < STEPS.length - 1 ? (
                <Button
                  type="button"
                  onClick={() => {
                    if (validateStep(currentStep)) {
                      setCurrentStep((s) => s + 1);
                    }
                  }}
                  className="cursor-pointer"
                >
                  {t('Next')}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="cursor-pointer"
                >
                  {isSubmitting ? t('Saving...') : t('Save Page')}
                </Button>
              )}
            </div>
          </div>
        </form>
      </div>
    </PageTemplate>
  );
}