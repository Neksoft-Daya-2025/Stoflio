import React, { useState, useEffect } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
  FileText,
  FolderTree,
  Search,
  Check,
  Sparkles,
  Calendar,
  Globe,
  Star,
  MessageSquare,
  ExternalLink,
  Eye
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useTranslation } from 'react-i18next';
import { router, usePage } from '@inertiajs/react';
import MediaPicker from '@/components/MediaPicker';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import InputError from '@/components/input-error';
import BadgeUI from '@/components/badge-ui';
import { toast } from '@/components/custom-toast';
import { getImageUrl } from '@/utils/image-helper';

interface StepItem {
  id: string;
  title: string;
  shortDesc: string;
  description: string;
  icon: React.ReactNode;
}

export default function EditBlog() {
  const { t } = useTranslation();
  const { blog, errors = {} } = usePage().props as any;

  const [currentStep, setCurrentStep] = useState(0);
  const [categories, setCategories] = useState<any[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);

  const [formData, setFormData] = useState({
    title: blog?.title || '',
    slug: blog?.slug || '',
    excerpt: blog?.excerpt || '',
    content: blog?.content || '',
    featured_image: blog?.featured_image || '',
    category_id: blog?.category_id ? blog.category_id.toString() : '',
    status: blog?.status || 'draft',
    published_at: blog?.published_at ? new Date(blog.published_at).toISOString().slice(0, 16) : '',
    is_featured: Boolean(blog?.is_featured),
    allow_comments: blog?.allow_comments !== undefined ? Boolean(blog.allow_comments) : true,
    tags: blog?.tags_string || '',
    meta_title: blog?.meta_title || '',
    meta_description: blog?.meta_description || '',
    focus_keyword: blog?.focus_keyword || '',
    index_in_search: blog?.index_in_search !== undefined ? Boolean(blog.index_in_search) : true
  });

  // Sync server errors
  useEffect(() => {
    if (errors && Object.keys(errors).length > 0) {
      setFormErrors(errors);
    }
  }, [errors]);

  const activeErrors: Record<string, string> = { ...errors, ...formErrors };

  // Fetch categories on mount
  useEffect(() => {
    fetch(route('api.blog-categories'))
      .then(response => response.json())
      .then(data => {
        setCategories(data.categories || []);
      })
      .catch(error => {
        console.error('Error fetching categories:', error);
      });
  }, []);

  // Stepper definition
  const steps: StepItem[] = [
    {
      id: 'content',
      title: t('Article Content'),
      shortDesc: t('Title, excerpt & body'),
      description: t('Compose your article headline, summary, featured banner, and rich content'),
      icon: <FileText className="h-5 w-5" />,
    },
    {
      id: 'publishing',
      title: t('Publishing & Category'),
      shortDesc: t('Category, status & dates'),
      description: t('Organize post category, publication schedule, tags, and audience settings'),
      icon: <FolderTree className="h-5 w-5" />,
    },
    {
      id: 'seo',
      title: t('Search Engine Optimization'),
      shortDesc: t('Meta tags & preview'),
      description: t('Optimize meta titles, descriptions, focus keywords, and search discovery'),
      icon: <Search className="h-5 w-5" />,
    },
  ];

  const getStepHasError = (stepIndex: number) => {
    if (!activeErrors || Object.keys(activeErrors).length === 0) return false;
    switch (stepIndex) {
      case 0:
        return !!(activeErrors.title || activeErrors.slug || activeErrors.excerpt || activeErrors.content || activeErrors.featured_image);
      case 1:
        return !!(activeErrors.category_id || activeErrors.status || activeErrors.published_at || activeErrors.tags);
      case 2:
        return !!(activeErrors.meta_title || activeErrors.meta_description || activeErrors.focus_keyword || activeErrors.index_in_search);
      default:
        return false;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (formErrors[name]) {
      setFormErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (formErrors[name]) {
      setFormErrors(prev => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleContentChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      content: value
    }));
    if (formErrors.content) {
      setFormErrors(prev => {
        const next = { ...prev };
        delete next.content;
        return next;
      });
    }
  };

  const handleFeaturedImageChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      featured_image: value
    }));
    if (formErrors.featured_image) {
      setFormErrors(prev => {
        const next = { ...prev };
        delete next.featured_image;
        return next;
      });
    }
  };

  const generateSlug = () => {
    if (formData.title && !formData.slug) {
      const slug = formData.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-');

      setFormData(prev => ({
        ...prev,
        slug
      }));
    }
  };

  const validateCurrentStep = (stepIdx: number): boolean => {
    const errs: Record<string, string> = {};

    if (stepIdx === 0) {
      if (!formData.title.trim()) {
        errs.title = t('Post title is required.');
      }
      if (!formData.featured_image) {
        errs.featured_image = t('Featured banner image is required.');
      }
      if (!formData.content || !formData.content.trim() || formData.content === '<p></p>') {
        errs.content = t('Article content is required.');
      }
    } else if (stepIdx === 1) {
      if (!formData.category_id) {
        errs.category_id = t('Category is required.');
      }
      if (!formData.status) {
        errs.status = t('Post status is required.');
      }
    }

    if (Object.keys(errs).length > 0) {
      setFormErrors(prev => ({ ...prev, ...errs }));
      return false;
    }
    return true;
  };

  const handleNextStep = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (validateCurrentStep(currentStep)) {
      if (currentStep < steps.length - 1) {
        setCurrentStep(prev => prev + 1);
      }
    }
  };

  const handlePrevStep = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    for (let i = 0; i < steps.length; i++) {
      if (!validateCurrentStep(i)) {
        setCurrentStep(i);
        return;
      }
    }

    setProcessing(true);
    toast.loading(t('Updating blog post...'));

    router.put(route('blog.update', blog.id), formData, {
      onSuccess: () => {
        toast.dismiss();
        setProcessing(false);
        toast.success(t('Blog post updated successfully!'));
      },
      onError: (errs) => {
        toast.dismiss();
        setProcessing(false);
        setFormErrors(errs);
        toast.error(t('Please fix the errors in the form.'));
        for (let i = 0; i < steps.length; i++) {
          if (getStepHasError(i)) {
            setCurrentStep(i);
            break;
          }
        }
      },
      onFinish: () => {
        setProcessing(false);
      }
    });
  };

  const selectedCategoryObj = categories.find(c => String(c.id) === String(formData.category_id));

  // Word count & reading time estimate
  const wordCount = formData.content ? formData.content.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length : 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <PageTemplate
      title={t('Edit Blog')}
      description={t('Update article headline, media, publication status, categories, and SEO')}
      url={`/blog/${blog.id}/edit`}
      backUrl={route('blog.index')}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Blog System'), href: route('blog.index') },
        {
          title: blog?.title
            ? blog.title.length > 35
              ? blog.title.substring(0, 35) + '...'
              : blog.title
            : t('Edit Blog'),
        },
      ]}
    >
      <form noValidate onSubmit={(e) => { e.preventDefault(); handleSubmit(e); }} className="space-y-6">
        {/* Stepper Card Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-card text-card-foreground border border-border rounded-2xl shadow-sm">
          
          {/* Left Vertical Stepper Rail (Sticky) */}
          <div className="lg:col-span-4 xl:col-span-3 border-b lg:border-b-0 lg:border-r border-border bg-muted/20 p-5 sm:p-6 lg:p-7 flex flex-col space-y-6 lg:sticky lg:top-6 lg:self-start lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto rounded-t-2xl lg:rounded-t-none lg:rounded-s-2xl">
            <div>
              {/* Stepper Header */}
              <div className="mb-6 lg:mb-8">
                <span className="text-xs font-bold uppercase tracking-wider text-primary block">
                  {t('Step')} {currentStep + 1} {t('of')} {steps.length}
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-foreground mt-1">
                  {steps[currentStep].title}
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  {steps[currentStep].shortDesc}
                </p>
              </div>

              {/* Steps Rail List */}
              <nav aria-label="Progress" className="space-y-4 sm:space-y-5">
                {steps.map((step, idx) => {
                  const isCompleted = currentStep > idx;
                  const isCurrent = currentStep === idx;
                  const hasError = getStepHasError(idx);

                  return (
                    <div key={step.id} className="relative flex items-center gap-3.5 group">
                      {/* Vertical line connection */}
                      {idx !== steps.length - 1 && (
                        <div
                          className={`absolute start-5.5 top-11 -bottom-4 w-0.5 transition-colors duration-200 ${
                            currentStep > idx ? 'bg-primary' : 'bg-border'
                          }`}
                        />
                      )}

                      {/* Step Circle Button */}
                      <button
                        type="button"
                        onClick={() => setCurrentStep(idx)}
                        className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all duration-200 cursor-pointer ${
                          hasError
                            ? isCurrent
                              ? 'bg-destructive/10 text-destructive border-2 border-destructive ring-4 ring-destructive/20 scale-105'
                              : 'bg-destructive/10 text-destructive border-2 border-destructive hover:bg-destructive/20'
                            : isCurrent
                            ? 'bg-primary text-primary-foreground shadow-sm ring-4 ring-primary/20 scale-105'
                            : isCompleted
                            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                            : 'bg-background text-muted-foreground hover:text-foreground border border-border hover:border-muted-foreground/40'
                        }`}
                        aria-label={step.title}
                      >
                        {isCompleted && !hasError ? (
                          <Check className="h-5 w-5 stroke-[2.5]" />
                        ) : (
                          step.icon
                        )}
                      </button>

                      {/* Step Text Info */}
                      <div
                        onClick={() => setCurrentStep(idx)}
                        className="cursor-pointer select-none min-w-0 flex-1"
                      >
                        <span
                          className={`text-sm font-semibold truncate block transition-colors ${
                            hasError
                              ? 'text-destructive font-semibold'
                              : isCurrent
                              ? 'text-primary'
                              : isCompleted
                              ? 'text-foreground'
                              : 'text-muted-foreground group-hover:text-foreground'
                          }`}
                        >
                          {step.title}
                        </span>
                        <span className="text-xs text-muted-foreground truncate block">
                          {step.shortDesc}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </nav>
            </div>

            {/* Live Article Preview Card */}
            <div className="pt-6 border-t border-border">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-3">
                {t('Live Preview')}
              </span>
              <div className="rounded-xl border border-border bg-card p-3.5 shadow-xs space-y-3">
                <div className="relative h-28 w-full rounded-lg overflow-hidden bg-muted flex items-center justify-center border border-border/60">
                  {formData.featured_image ? (
                    <img
                      src={getImageUrl(formData.featured_image)}
                      alt="Banner Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-muted-foreground/60">
                      <FileText className="h-6 w-6 mb-1" />
                      <span className="text-[11px]">{t('No featured image')}</span>
                    </div>
                  )}
                  {formData.is_featured && (
                    <span className="absolute top-2 start-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-white flex items-center gap-1 shadow-xs">
                      <Star className="h-2.5 w-2.5 fill-current" />
                      {t('Featured')}
                    </span>
                  )}
                  <span className="absolute bottom-2 end-2">
                    {formData.status === 'published' ? (
                      <BadgeUI className="bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400 font-medium text-[10px] sm:text-xs">
                        {t('Published')}
                      </BadgeUI>
                    ) : formData.status === 'scheduled' ? (
                      <BadgeUI className="bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400 font-medium text-[10px] sm:text-xs">
                        {t('Scheduled')}
                      </BadgeUI>
                    ) : (
                      <BadgeUI className="bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400 font-medium text-[10px] sm:text-xs">
                        {t('Draft')}
                      </BadgeUI>
                    )}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-primary">
                    {selectedCategoryObj?.name || t('General')}
                  </span>
                  <h4 className="text-sm font-bold text-foreground line-clamp-2 leading-snug break-words" title={formData.title}>
                    {formData.title || t('Untitled Article')}
                  </h4>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {formData.excerpt || t('Article summary will appear here once written...')}
                  </p>
                </div>

                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formData.published_at ? new Date(formData.published_at).toLocaleDateString() : t('Draft Date')}
                  </span>
                  <span>{t('{{time}} min read', { time: readingTime })}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Main Form Content */}
          <div className="lg:col-span-8 xl:col-span-9 p-5 sm:p-7 lg:p-8 flex flex-col justify-between rounded-b-2xl lg:rounded-b-none lg:rounded-e-2xl">
            <div className="space-y-6">
              {/* Step Header */}
              <div className="border-b border-border pb-4">
                <h3 className="text-base sm:text-lg font-bold text-foreground">
                  {steps[currentStep].title}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {steps[currentStep].description}
                </p>
              </div>

              {/* STEP 1: ARTICLE CONTENT */}
              {currentStep === 0 && (
                <div className="space-y-5">
                  {/* Post Title */}
                  <div className="grid gap-1.5">
                    <Label htmlFor="title" required className="font-semibold text-sm">
                      {t('Post Title')}
                    </Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      onBlur={generateSlug}
                      placeholder={t('e.g. 10 Essential E-Commerce Trends Shaping 2026')}
                      className="h-10 text-sm"
                      aria-invalid={!!activeErrors.title}
                    />
                    <InputError message={activeErrors.title} />
                  </div>

                  {/* URL Slug */}
                  <div className="grid gap-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="slug" className="font-semibold text-sm">
                        {t('URL Slug')}
                      </Label>
                      <button
                        type="button"
                        onClick={generateSlug}
                        className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
                      >
                        <Sparkles className="h-3 w-3" />
                        {t('Auto-generate from title')}
                      </button>
                    </div>
                    <div className="relative">
                      <Input
                        id="slug"
                        name="slug"
                        value={formData.slug}
                        onChange={handleInputChange}
                        placeholder={t('post-url-slug')}
                        className="h-10 font-mono text-xs sm:text-sm text-muted-foreground"
                        aria-invalid={!!activeErrors.slug}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {t('The unique URL identifier for this article. Leave blank to auto-generate upon saving.')}
                    </p>
                    <InputError message={activeErrors.slug} />
                  </div>

                  {/* Excerpt / Summary */}
                  <div className="grid gap-1.5">
                    <Label htmlFor="excerpt" className="font-semibold text-sm">
                      {t('Post Excerpt / Summary')}
                    </Label>
                    <textarea
                      id="excerpt"
                      name="excerpt"
                      rows={3}
                      value={formData.excerpt}
                      onChange={handleInputChange}
                      placeholder={t('A captivating 1-2 sentence preview for search results and article feeds...')}
                      className="w-full max-h-[110px] overflow-y-auto rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    />
                    <InputError message={activeErrors.excerpt} />
                  </div>

                  {/* Featured Banner Image */}
                  <div className="grid gap-1.5">
                    <MediaPicker
                      label={t('Featured Banner Image')}
                      required
                      value={formData.featured_image}
                      onChange={handleFeaturedImageChange}
                      placeholder={t('Select featured article banner...')}
                    />
                    <InputError message={activeErrors.featured_image} />
                  </div>

                  {/* Post Content with RichTextEditor */}
                  <div className="grid gap-1.5">
                    <Label required className="font-semibold text-sm">{t('Article Content')}</Label>
                    <RichTextEditor
                      value={formData.content}
                      onChange={handleContentChange}
                      placeholder={t('Write your engaging blog post article here...')}
                      className="max-h-[380px] [&_.ProseMirror]:max-h-[300px] [&_.ProseMirror]:overflow-y-auto [&_.ProseMirror]:pe-2 [&_.tiptap]:max-h-[300px] [&_.tiptap]:overflow-y-auto"
                    />
                    <InputError message={activeErrors.content} />
                  </div>
                </div>
              )}

              {/* STEP 2: PUBLISHING & CATEGORY */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  {/* Category Selection */}
                  <div className="grid gap-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="category_id" required className="font-semibold text-sm">
                        {t('Category')}
                      </Label>
                      <Button
                        variant="link"
                        size="sm"
                        className="h-auto p-0 text-xs text-primary font-medium"
                        onClick={() => router.visit(route('blog.categories.index'))}
                        type="button"
                      >
                        <FolderTree className="h-3 w-3 me-1" />
                        {t('Manage Categories')}
                      </Button>
                    </div>
                    <Select
                      value={formData.category_id}
                      onValueChange={(value) => handleSelectChange('category_id', value)}
                    >
                      <SelectTrigger className="h-10" aria-invalid={!!activeErrors.category_id}>
                        <SelectValue placeholder={t('Select category...')} />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.length > 0 ? (
                          categories.map((category) => (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              {category.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-categories" disabled>
                            {t('No categories found')}
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <InputError message={activeErrors.category_id} />
                  </div>

                  {/* Post Status (Interactive Choice) */}
                  <div className="grid gap-2">
                    <Label required className="font-semibold text-sm">
                      {t('Post Status')}
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, status: 'draft' }))}
                        className={`p-4 rounded-xl border text-start transition-all cursor-pointer ${
                          formData.status === 'draft'
                            ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 ring-1 ring-amber-500'
                            : 'border-border bg-background hover:bg-muted/40'
                        }`}
                      >
                        <div className="font-semibold text-sm text-foreground">{t('Draft')}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {t('Private and only visible to administrators')}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, status: 'published' }))}
                        className={`p-4 rounded-xl border text-start transition-all cursor-pointer ${
                          formData.status === 'published'
                            ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 ring-1 ring-emerald-600'
                            : 'border-border bg-background hover:bg-muted/40'
                        }`}
                      >
                        <div className="font-semibold text-sm text-foreground">{t('Published')}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {t('Live and accessible on the store blog')}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, status: 'scheduled' }))}
                        className={`p-4 rounded-xl border text-start transition-all cursor-pointer ${
                          formData.status === 'scheduled'
                            ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/20 ring-1 ring-blue-600'
                            : 'border-border bg-background hover:bg-muted/40'
                        }`}
                      >
                        <div className="font-semibold text-sm text-foreground">{t('Scheduled')}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {t('Go live automatically on publication date')}
                        </div>
                      </button>
                    </div>
                    <InputError message={activeErrors.status} />
                  </div>

                  {/* Publish Date */}
                  <div className="grid gap-1.5">
                    <Label htmlFor="published_at" className="font-semibold text-sm">
                      {t('Publish Date & Time')}
                    </Label>
                    <Input
                      id="published_at"
                      name="published_at"
                      type="datetime-local"
                      value={formData.published_at}
                      onChange={handleInputChange}
                      className="h-10"
                      aria-invalid={!!activeErrors.published_at}
                    />
                    <p className="text-xs text-muted-foreground">
                      {t('Defaults to immediate publication if left blank.')}
                    </p>
                    <InputError message={activeErrors.published_at} />
                  </div>

                  {/* Tags Input */}
                  <div className="grid gap-1.5">
                    <Label htmlFor="tags" className="font-semibold text-sm">
                      {t('Tags')}
                    </Label>
                    <Input
                      id="tags"
                      name="tags"
                      value={formData.tags}
                      onChange={handleInputChange}
                      placeholder={t('e.g. ecommerce, fashion, tips, winter')}
                      className="h-10"
                      aria-invalid={!!activeErrors.tags}
                    />
                    <p className="text-xs text-muted-foreground">
                      {t('Separate multiple tags with commas')}
                    </p>
                    <InputError message={activeErrors.tags} />
                  </div>

                  {/* Switches: Featured & Comments */}
                  <div className="pt-2 border-t border-border space-y-4">
                    <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted/20">
                      <div className="space-y-0.5">
                        <Label className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                          <Star className="h-4 w-4 text-amber-500 fill-amber-500/20" />
                          {t('Featured Post')}
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          {t('Highlight this article in the hero banner and featured blog sliders')}
                        </p>
                      </div>
                      <Switch
                        checked={formData.is_featured}
                        onCheckedChange={(checked) => handleSwitchChange('is_featured', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted/20">
                      <div className="space-y-0.5">
                        <Label className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                          <MessageSquare className="h-4 w-4 text-primary" />
                          {t('Allow Customer Comments')}
                        </Label>
                        <p className="text-xs text-muted-foreground">
                          {t('Permit storefront visitors to leave comments on this article')}
                        </p>
                      </div>
                      <Switch
                        checked={formData.allow_comments}
                        onCheckedChange={(checked) => handleSwitchChange('allow_comments', checked)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: SEO & DISCOVERY */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  {/* Meta Title */}
                  <div className="grid gap-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="meta_title" className="font-semibold text-sm">
                        {t('Meta Title')}
                      </Label>
                      <span className="text-xs text-muted-foreground">
                        {formData.meta_title.length}/60 {t('recommended')}
                      </span>
                    </div>
                    <Input
                      id="meta_title"
                      name="meta_title"
                      value={formData.meta_title}
                      onChange={handleInputChange}
                      placeholder={formData.title || t('SEO title for search engines')}
                      className="h-10"
                      aria-invalid={!!activeErrors.meta_title}
                    />
                    <InputError message={activeErrors.meta_title} />
                  </div>

                  {/* Meta Description */}
                  <div className="grid gap-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="meta_description" className="font-semibold text-sm">
                        {t('Meta Description')}
                      </Label>
                      <span className="text-xs text-muted-foreground">
                        {formData.meta_description.length}/160 {t('recommended')}
                      </span>
                    </div>
                    <textarea
                      id="meta_description"
                      name="meta_description"
                      rows={3}
                      value={formData.meta_description}
                      onChange={handleInputChange}
                      placeholder={formData.excerpt || t('Concise, compelling description to entice search engine clicks...')}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    />
                    <InputError message={activeErrors.meta_description} />
                  </div>

                  {/* Focus Keyword */}
                  <div className="grid gap-1.5">
                    <Label htmlFor="focus_keyword" className="font-semibold text-sm">
                      {t('Focus Keyword')}
                    </Label>
                    <Input
                      id="focus_keyword"
                      name="focus_keyword"
                      value={formData.focus_keyword}
                      onChange={handleInputChange}
                      placeholder={t('e.g. ecommerce trends 2026')}
                      className="h-10"
                      aria-invalid={!!activeErrors.focus_keyword}
                    />
                    <InputError message={activeErrors.focus_keyword} />
                  </div>

                  {/* Index in search engines */}
                  <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted/20">
                    <div className="space-y-0.5">
                      <Label className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                        <Globe className="h-4 w-4 text-primary" />
                        {t('Index in Search Engines')}
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        {t('Allow search engine web crawlers (Google, Bing) to discover and index this post')}
                      </p>
                    </div>
                    <Switch
                      checked={formData.index_in_search}
                      onCheckedChange={(checked) => handleSwitchChange('index_in_search', checked)}
                    />
                  </div>

                  {/* Google SERP Live Snippet Preview */}
                  <div className="p-4 sm:p-5 rounded-xl border border-border bg-card dark:bg-zinc-900 shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        <Globe className="h-4 w-4 text-primary" />
                        <span>{t('Search Engine Result Preview (Google SERP)')}</span>
                      </div>
                      <span className="text-[11px] text-muted-foreground bg-muted px-2 py-0.5 rounded-md font-medium">
                        {t('Live Search Snippet')}
                      </span>
                    </div>
                    <div className="pt-1.5 space-y-1">
                      <div className="text-xs text-emerald-700 dark:text-emerald-400 font-mono truncate">
                        https://yourstore.com/blog/{formData.slug || 'article-slug'}
                      </div>
                      <div className="text-base font-semibold text-blue-600 dark:text-blue-400 hover:underline line-clamp-1 cursor-pointer">
                        {formData.meta_title || formData.title || t('Article Headline Title Preview')}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {formData.meta_description || formData.excerpt || t('Your meta description or article excerpt will appear here as the search engine snippet summary.')}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Bottom Stepper Navigation Controls Outside Card */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <div>
            {currentStep > 0 ? (
              <Button
                key="btn-prev-step"
                type="button"
                variant="outline"
                onClick={(e) => handlePrevStep(e)}
                className="border-border text-xs sm:text-sm"
              >
                {t('Previous')}
              </Button>
            ) : (
              <div />
            )}
          </div>

          <div className="flex items-center gap-2">
            {currentStep < steps.length - 1 ? (
              <Button
                key="btn-next-step"
                type="button"
                onClick={(e) => handleNextStep(e)}
                className="text-xs sm:text-sm"
              >
                {t('Next Step')}
              </Button>
            ) : (
              <Button
                key="btn-update-post"
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  handleSubmit(e);
                }}
                disabled={processing}
                className="text-xs sm:text-sm font-semibold shadow-sm"
              >
                {processing ? t('Updating...') : t('Update Post')}
              </Button>
            )}
          </div>
        </div>
      </form>
    </PageTemplate>
  );
}