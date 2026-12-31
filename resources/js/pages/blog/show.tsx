import BadgeUI from '@/components/badge-ui';
import { toast } from '@/components/custom-toast';
import { PageTemplate } from '@/components/page-template';
import RandomBadgeUI from '@/components/random-badge-ui';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import UserInitials from '@/components/user-initials';
import { usePermissions } from '@/hooks/usePermissions';
import { getImageUrl } from '@/utils/image-helper';
import { router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    BookOpen,
    Calendar,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    Eye,
    FileText,
    Globe,
    MessageSquare,
    Star,
    Tag,
    TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function ShowBlog() {
    const { t } = useTranslation();
    const { blog, stats, relatedPosts = [] } = usePage().props as any;
    const { hasPermission } = usePermissions();
    const [copiedSlug, setCopiedSlug] = useState(false);

    const pageActions = [];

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

    const handleCopySlug = () => {
        if (!blog?.slug) return;
        navigator.clipboard.writeText(blog.slug);
        setCopiedSlug(true);
        toast.success(t('Slug copied to clipboard!'));
        setTimeout(() => setCopiedSlug(false), 2000);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'published':
                return (
                    <BadgeUI className="bg-emerald-50 text-xs font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400">
                        {t('Published')}
                    </BadgeUI>
                );
            case 'scheduled':
                return (
                    <BadgeUI className="bg-blue-50 text-xs font-medium text-blue-700 ring-blue-600/20 dark:bg-blue-950/40 dark:text-blue-400">
                        {t('Scheduled')}
                    </BadgeUI>
                );
            case 'draft':
            default:
                return (
                    <BadgeUI className="bg-amber-50 text-xs font-medium text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400">
                        {t('Draft')}
                    </BadgeUI>
                );
        }
    };

    const readingTime = stats?.reading_time || Math.max(1, Math.ceil((stats?.word_count || 1) / 200));

    return (
        <PageTemplate
            title={t('Blog Details')}
            description={t('Detailed editorial overview, performance metrics, reader comments, and search visibility')}
            url={`/blog/${blog.id}`}
            backUrl={route('blog.index')}
            actions={pageActions}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Blog System'), href: route('blog.index') },
                {
                    title: blog?.title ? (blog.title.length > 35 ? blog.title.substring(0, 35) + '...' : blog.title) : t('Blog Details'),
                },
            ]}
        >
            <div className="space-y-6">
                {/* 1. TOP KPI METRICS (4 Columns - STOFLIO Standard) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Card 1: Total Views */}
                    <div className="border-border/80 bg-card relative overflow-hidden rounded-xl border p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-blue-50 dark:bg-blue-900/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="text-muted-foreground mb-1 text-sm font-medium">{t('Total Views')}</p>
                                <p className="text-foreground text-xl font-bold sm:text-2xl">{Number(blog?.views || 0).toLocaleString()}</p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                        {stats?.views_this_month !== undefined
                                            ? `${stats.views_this_month} ${t('this month')}`
                                            : t('Total post reads')}
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-blue-100 p-2.5 text-blue-600 sm:p-3 dark:bg-blue-900/40 dark:text-blue-400">
                                <Eye className="h-6 w-6 sm:h-7 sm:w-7" />
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Total Comments */}
                    <div className="border-border/80 bg-card relative overflow-hidden rounded-xl border p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-emerald-50 dark:bg-emerald-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="text-muted-foreground mb-1 text-sm font-medium">{t('Comments')}</p>
                                <p className="text-foreground text-xl font-bold sm:text-2xl">
                                    {stats?.approved_comments ?? (blog?.comments?.length || 0)}
                                </p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        {stats?.pending_comments > 0
                                            ? `${stats.pending_comments} ${t('pending approval')}`
                                            : t('Approved reader discussions')}
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-emerald-100 p-2.5 text-emerald-600 sm:p-3 dark:bg-emerald-900/40 dark:text-emerald-400">
                                <MessageSquare className="h-6 w-6 sm:h-7 sm:w-7" />
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Reading Time */}
                    <div className="border-border/80 bg-card relative overflow-hidden rounded-xl border p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-purple-50 dark:bg-purple-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="text-muted-foreground mb-1 text-sm font-medium">{t('Reading Time')}</p>
                                <p className="text-foreground text-xl font-bold sm:text-2xl">
                                    {readingTime} {t('min')}
                                </p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                                        {stats?.word_count ? `${stats.word_count} ${t('words in article')}` : t('Estimated read speed')}
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-purple-100 p-2.5 text-purple-600 sm:p-3 dark:bg-purple-900/40 dark:text-purple-400">
                                <Clock className="h-6 w-6 sm:h-7 sm:w-7" />
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Engagement Rate */}
                    <div className="border-border/80 bg-card relative overflow-hidden rounded-xl border p-4 shadow-xs transition-shadow duration-200 hover:shadow-md sm:p-5 dark:bg-zinc-900">
                        <div className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-amber-50 dark:bg-amber-950/20" />
                        <div className="relative flex items-start justify-between">
                            <div>
                                <p className="text-muted-foreground mb-1 text-sm font-medium">{t('Engagement')}</p>
                                <p className="text-foreground text-xl font-bold sm:text-2xl">
                                    {stats?.engagement_rate !== undefined ? `${stats.engagement_rate}%` : '0%'}
                                </p>
                                <div className="mt-2 flex items-center gap-1.5">
                                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400">{t('Comments to views ratio')}</span>
                                </div>
                            </div>
                            <div className="relative z-10 rounded-xl bg-amber-100 p-2.5 text-amber-600 sm:p-3 dark:bg-amber-900/40 dark:text-amber-400">
                                <TrendingUp className="h-6 w-6 sm:h-7 sm:w-7" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. TWO-COLUMN DASHBOARD (8 Cols Left, 4 Cols Right Sticky) */}
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    {/* LEFT COLUMN: ARTICLE BODY, COMMENTS & RELATED (8 Cols) */}
                    <div className="space-y-6 lg:col-span-8">
                        {/* Main Editorial Card */}
                        <Card className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-xs dark:bg-zinc-900">
                            <CardHeader className="border-border/60 space-y-3 border-b p-5 pb-4 sm:p-6">
                                <div className="flex flex-wrap items-center justify-between gap-2.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {blog.category && <RandomBadgeUI name={blog.category.name} />}
                                        {getStatusBadge(blog.status)}
                                        {blog.is_featured && (
                                            <BadgeUI className="bg-amber-50 text-xs font-medium text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400">
                                                <Star className="me-1 h-3 w-3 fill-amber-500 text-amber-500" />
                                                {t('Featured')}
                                            </BadgeUI>
                                        )}
                                    </div>

                                    <div className="text-muted-foreground flex items-center gap-2 text-xs">
                                        <span className="flex items-center gap-1">
                                            <Clock className="h-3.5 w-3.5" />
                                            {readingTime} {t('min read')}
                                        </span>
                                    </div>
                                </div>

                                <h1 className="text-foreground text-lg leading-snug font-bold break-words sm:text-xl">{blog.title}</h1>

                                {/* Author & Date Bar */}
                                <div className="text-muted-foreground flex flex-wrap items-center gap-4 pt-2 text-xs sm:text-sm">
                                    <div className="flex items-center gap-2">
                                        <UserInitials name={blog.author?.name || t('Unknown')} className="h-7 w-7 text-xs" />
                                        <span className="text-foreground font-semibold">{blog.author?.name || t('Unknown Author')}</span>
                                    </div>
                                    <span className="hidden sm:inline">•</span>
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5" />
                                        <span>{formatDate(blog.published_at || blog.created_at)}</span>
                                    </div>
                                    <span className="hidden sm:inline">•</span>
                                    <div className="flex items-center gap-1.5">
                                        <Eye className="h-3.5 w-3.5" />
                                        <span>
                                            {Number(blog.views || 0).toLocaleString()} {t('views')}
                                        </span>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-6 p-5 sm:p-6">
                                {/* Featured Banner Image */}
                                {blog.featured_image && (
                                    <div className="border-border/80 bg-muted relative h-56 w-full overflow-hidden rounded-xl border sm:h-72 md:h-80">
                                        <img src={getImageUrl(blog.featured_image)} alt={blog.title} className="h-full w-full object-cover" />
                                    </div>
                                )}

                                {/* Excerpt Lead Box */}
                                {blog.excerpt && (
                                    <div className="border-s-primary border-border/80 bg-muted/20 text-foreground rounded-xl border border-s-4 p-4 text-sm leading-relaxed font-medium italic sm:text-base">
                                        "{blog.excerpt}"
                                    </div>
                                )}

                                {/* Full Article Content */}
                                <div className="pt-2">
                                    {blog.content ? (
                                        <div
                                            className="prose dark:prose-invert text-foreground max-w-none text-sm leading-relaxed break-words sm:text-base"
                                            dangerouslySetInnerHTML={{ __html: blog.content }}
                                        />
                                    ) : (
                                        <p className="text-muted-foreground text-sm italic">{t('No content available for this post.')}</p>
                                    )}
                                </div>

                                {/* Tags Cloud */}
                                {blog.tags && blog.tags.length > 0 && (
                                    <div className="border-border/60 border-t pt-4">
                                        <div className="text-muted-foreground mb-2.5 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase">
                                            <Tag className="text-primary h-3.5 w-3.5" />
                                            <span>{t('Article Tags')}</span>
                                        </div>
                                        <div className="flex flex-wrap gap-1.5">
                                            {blog.tags.map((tag: any) => (
                                                <span
                                                    key={tag.id}
                                                    className="bg-muted/60 hover:bg-muted text-foreground border-border/80 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
                                                >
                                                    #{tag.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Comments Section */}
                        <Card className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-xs dark:bg-zinc-900">
                            <CardHeader className="border-border/60 flex flex-row items-center justify-between border-b pb-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="bg-primary/10 text-primary rounded-xl p-2">
                                        <MessageSquare className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-foreground text-base font-bold">{t('Reader Comments')}</CardTitle>
                                        <p className="text-muted-foreground mt-0.5 text-xs">
                                            {t('Approved customer and visitor discussion threads')}
                                        </p>
                                    </div>
                                </div>
                                <BadgeUI className="bg-primary/10 text-primary border-primary/20 text-xs font-semibold">
                                    {blog.comments?.length || 0} {t('Comments')}
                                </BadgeUI>
                            </CardHeader>

                            <CardContent className="p-5 sm:p-6">
                                {blog.comments && blog.comments.length > 0 ? (
                                    <div className="space-y-4">
                                        {blog.comments.map((comment: any) => (
                                            <div
                                                key={comment.id}
                                                className="border-border/80 bg-muted/20 hover:bg-muted/30 space-y-2 rounded-xl border p-4 transition-colors"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2.5">
                                                        <UserInitials
                                                            name={comment.user ? comment.user.name : comment.author_name || t('Guest')}
                                                            className="h-8 w-8 text-xs"
                                                        />
                                                        <div>
                                                            <span className="text-foreground block text-sm font-semibold">
                                                                {comment.user ? comment.user.name : comment.author_name || t('Anonymous')}
                                                            </span>
                                                            <span className="text-muted-foreground text-[11px]">
                                                                {formatDate(comment.created_at)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <BadgeUI className="bg-emerald-50 text-[10px] text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400">
                                                        {t('Approved')}
                                                    </BadgeUI>
                                                </div>
                                                <p className="text-foreground/90 ps-10 pt-1 text-sm leading-relaxed">{comment.content}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-8 text-center">
                                        <MessageSquare className="text-muted-foreground/40 mx-auto mb-2 h-10 w-10" />
                                        <p className="text-foreground text-sm font-semibold">{t('No comments yet')}</p>
                                        <p className="text-muted-foreground mt-0.5 text-xs">
                                            {blog.allow_comments
                                                ? t('This article is open for customer comments on your store.')
                                                : t('Comments are disabled for this article.')}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Related Posts Grid */}
                        {relatedPosts && relatedPosts.length > 0 && (
                            <Card className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-xs dark:bg-zinc-900">
                                <CardHeader className="border-border/60 flex flex-row items-center justify-between border-b pb-3">
                                    <div className="flex items-center gap-2.5">
                                        <div className="bg-primary/10 text-primary rounded-xl p-2">
                                            <BookOpen className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-foreground text-base font-bold">{t('Related Articles')}</CardTitle>
                                            <p className="text-muted-foreground mt-0.5 text-xs">{t('Other published articles in this category')}</p>
                                        </div>
                                    </div>
                                    <BadgeUI className="bg-muted text-muted-foreground text-xs font-medium">{relatedPosts.length}</BadgeUI>
                                </CardHeader>

                                <CardContent className="p-4 sm:p-5">
                                    <div className="max-h-[520px] space-y-4 overflow-y-auto pe-1.5">
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            {relatedPosts.map((post: any) => (
                                                <div
                                                    key={post.id}
                                                    onClick={() => router.visit(route('blog.show', post.id))}
                                                    className="group border-border/80 bg-muted/20 hover:bg-muted/40 flex cursor-pointer flex-col justify-between rounded-xl border p-3 transition-all"
                                                >
                                                    <div className="space-y-2">
                                                        <div className="bg-muted border-border/60 relative h-28 w-full overflow-hidden rounded-lg border">
                                                            {post.featured_image ? (
                                                                <img
                                                                    src={getImageUrl(post.featured_image)}
                                                                    alt={post.title}
                                                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                                                />
                                                            ) : (
                                                                <div className="text-muted-foreground flex h-full items-center justify-center">
                                                                    <FileText className="h-6 w-6 opacity-40" />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <h4 className="text-foreground group-hover:text-primary line-clamp-2 text-sm font-semibold transition-colors">
                                                            {post.title}
                                                        </h4>
                                                        {post.excerpt && <p className="text-muted-foreground line-clamp-2 text-xs">{post.excerpt}</p>}
                                                    </div>

                                                    <div className="border-border/60 text-muted-foreground mt-2 flex items-center justify-between border-t pt-2 text-[11px]">
                                                        <span>{formatDate(post.published_at)}</span>
                                                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* RIGHT COLUMN: STICKY METADATA, SEO & ANALYTICS (4 Cols) */}
                    <div className="space-y-6 self-start lg:sticky lg:top-20 lg:col-span-4">
                        {/* Quick Details Card */}
                        <Card className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-xs dark:bg-zinc-900">
                            <CardHeader className="border-border/60 border-b pb-3">
                                <CardTitle className="text-foreground text-sm font-bold">{t('Post Details')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3.5 p-4 text-xs sm:p-5 sm:text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">{t('Category')}</span>
                                    {blog.category ? (
                                        <RandomBadgeUI name={blog.category.name} />
                                    ) : (
                                        <span className="text-muted-foreground font-medium">{t('Uncategorized')}</span>
                                    )}
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">{t('Author')}</span>
                                    <span className="text-foreground font-semibold">{blog.author?.name || t('Unknown')}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">{t('Status')}</span>
                                    {getStatusBadge(blog.status)}
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">{t('Published Date')}</span>
                                    <span className="text-foreground font-medium">{formatDate(blog.published_at)}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">{t('Last Modified')}</span>
                                    <span className="text-foreground font-medium">{formatDate(blog.updated_at)}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">{t('Comments Allowed')}</span>
                                    <BadgeUI
                                        className={
                                            blog.allow_comments ? 'bg-emerald-50 text-xs text-emerald-700' : 'bg-muted text-muted-foreground text-xs'
                                        }
                                    >
                                        {blog.allow_comments ? t('Yes') : t('No')}
                                    </BadgeUI>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">{t('Featured Article')}</span>
                                    <BadgeUI
                                        className={blog.is_featured ? 'bg-amber-50 text-xs text-amber-700' : 'bg-muted text-muted-foreground text-xs'}
                                    >
                                        {blog.is_featured ? t('Yes') : t('No')}
                                    </BadgeUI>
                                </div>
                            </CardContent>
                        </Card>

                        {/* SEO & Search Visibility Card (Redesigned) */}
                        <Card className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-xs dark:bg-zinc-900">
                            <CardHeader className="border-border/60 border-b p-4 pb-3.5 sm:p-5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="rounded-lg bg-blue-500/10 p-1.5 text-blue-600 dark:text-blue-400">
                                            <Globe className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-foreground text-sm font-bold">{t('SEO & Search Visibility')}</CardTitle>
                                            <p className="text-muted-foreground text-[11px]">{t('Search engine discovery & metadata')}</p>
                                        </div>
                                    </div>

                                    <BadgeUI
                                        className={
                                            blog.index_in_search
                                                ? 'bg-emerald-50 text-[11px] font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400'
                                                : 'bg-rose-50 text-[11px] font-medium text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-400'
                                        }
                                    >
                                        {blog.index_in_search ? (
                                            <span className="flex items-center gap-1">
                                                <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                                                {t('Indexable')}
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1">
                                                <AlertCircle className="h-3 w-3 text-rose-600 dark:text-rose-400" />
                                                {t('No-Index')}
                                            </span>
                                        )}
                                    </BadgeUI>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4 p-4 sm:p-5">
                                {/* 1. Realistic Google SERP Preview Box */}
                                <div className="border-border/80 bg-muted/20 space-y-2 rounded-xl border p-3.5 dark:bg-zinc-950/40">
                                    <div className="text-muted-foreground border-border/40 flex items-center justify-between border-b pb-2 text-[11px]">
                                        <div className="flex items-center gap-1.5 font-medium">
                                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white">
                                                G
                                            </span>
                                            <span className="text-foreground font-semibold">Google Search</span>
                                            <span>•</span>
                                            <span className="text-muted-foreground max-w-[140px] truncate font-mono">/blog/{blog.slug}</span>
                                        </div>
                                        <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">{t('SERP Snippet')}</span>
                                    </div>

                                    <div className="space-y-1">
                                        <h4 className="line-clamp-1 cursor-pointer text-sm leading-snug font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                                            {blog.meta_title || blog.title}
                                        </h4>
                                        <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
                                            {blog.meta_description ||
                                                blog.excerpt ||
                                                t(
                                                    'No meta description provided. Search engines will automatically generate a snippet from your content.',
                                                )}
                                        </p>
                                    </div>
                                </div>

                                {/* 2. Structured SEO Attributes Grid */}
                                <div className="space-y-3 pt-1">
                                    {/* Focus Keyword */}
                                    <div className="border-border/60 bg-muted/10 flex items-center justify-between rounded-xl border p-2.5">
                                        <div className="space-y-0.5">
                                            <span className="text-muted-foreground block text-xs font-medium">{t('Focus Keyword')}</span>
                                            {blog.focus_keyword ? (
                                                <div className="bg-primary/10 text-primary inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold">
                                                    <Tag className="h-3 w-3" />
                                                    <span>{blog.focus_keyword}</span>
                                                </div>
                                            ) : (
                                                <span className="text-muted-foreground text-xs italic">{t('Not configured')}</span>
                                            )}
                                        </div>

                                        {blog.focus_keyword && (
                                            <span className="text-muted-foreground text-[11px] font-medium">{t('Target Keyword')}</span>
                                        )}
                                    </div>

                                    {/* URL Slug with Interactive Copy Button */}
                                    <div className="border-border/60 bg-muted/10 space-y-1.5 rounded-xl border p-2.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-muted-foreground font-medium">{t('URL Slug')}</span>
                                            <button
                                                type="button"
                                                onClick={handleCopySlug}
                                                className="text-primary flex items-center gap-1 text-xs font-medium transition-colors hover:underline"
                                            >
                                                {copiedSlug ? (
                                                    <>
                                                        <Check className="h-3 w-3 text-emerald-600" />
                                                        <span className="text-emerald-600">{t('Copied')}</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="h-3 w-3" />
                                                        <span>{t('Copy URL')}</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                        <div className="bg-background/80 border-border/60 text-foreground flex items-center gap-1.5 truncate rounded-lg border px-2.5 py-1.5 font-mono text-xs select-all dark:bg-zinc-800/80">
                                            <Globe className="text-muted-foreground h-3 w-3 shrink-0" />
                                            <span className="truncate">/blog/{blog.slug}</span>
                                        </div>
                                    </div>

                                    {/* Search Engine Crawler Visibility Row */}
                                    <div className="border-border/60 bg-muted/10 flex items-center justify-between rounded-xl border p-2.5">
                                        <div className="space-y-0.5">
                                            <span className="text-foreground block text-xs font-medium">{t('Search Indexing')}</span>
                                            <p className="text-muted-foreground text-[11px]">
                                                {blog.index_in_search
                                                    ? t('Visible to Google and other web crawlers')
                                                    : t('Hidden from search engine result pages')}
                                            </p>
                                        </div>
                                        <BadgeUI
                                            className={
                                                blog.index_in_search
                                                    ? 'bg-emerald-50 text-xs text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400'
                                                    : 'bg-muted text-muted-foreground text-xs'
                                            }
                                        >
                                            {blog.index_in_search ? t('Allowed') : t('Blocked')}
                                        </BadgeUI>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Content Analytics Card */}
                        <Card className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-xs dark:bg-zinc-900">
                            <CardHeader className="border-border/60 border-b pb-3">
                                <CardTitle className="text-foreground text-sm font-bold">{t('Content Analytics')}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 p-4 text-xs sm:p-5 sm:text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">{t('Word Count')}</span>
                                    <span className="text-foreground font-bold">{stats?.word_count || 0}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">{t('Approved Comments')}</span>
                                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{stats?.approved_comments || 0}</span>
                                </div>

                                {stats?.pending_comments > 0 && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">{t('Pending Comments')}</span>
                                        <BadgeUI className="bg-amber-50 text-xs text-amber-700 ring-amber-600/20">{stats.pending_comments}</BadgeUI>
                                    </div>
                                )}

                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">{t('Engagement Rate')}</span>
                                    <span className="text-primary font-bold">{stats?.engagement_rate || 0}%</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </PageTemplate>
    );
}
