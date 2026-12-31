import BadgeUI from '@/components/badge-ui';
import { PageTemplate } from '@/components/page-template';
import { Permission } from '@/components/Permission';
import RandomBadgeUI from '@/components/random-badge-ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { usePermissions } from '@/hooks/usePermissions';
import { formatCurrency } from '@/utils/helpers';
import { getImageUrl } from '@/utils/image-helper';
import { router, useForm, usePage } from '@inertiajs/react';
import { Calendar, Edit, ExternalLink, Mail, MessageCircle, Package, Quote, Send, Star, Store } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface Review {
    id: number;
    customer_name: string;
    customer_email: string;
    customer_avatar?: string;
    product_id?: number;
    product_name: string;
    product_image: string;
    product_sku: string;
    product_price: number;
    formatted_price?: string;
    rating: number;
    title: string;
    content: string;
    status: string;
    created_at: string;
    store_response?: string;
}

export default function ShowReview() {
    const { t } = useTranslation();
    const { props } = usePage();
    const { review } = props as unknown as { review: Review };
    const { hasPermission } = usePermissions();

    const [showResponseForm, setShowResponseForm] = useState(false);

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

    const { data, setData, post, processing, reset } = useForm({
        store_response: review.store_response || '',
    });

    const handleApprove = () => {
        router.post(route('reviews.approve', review.id), {}, { preserveScroll: true });
    };

    const handleReject = () => {
        router.post(route('reviews.reject', review.id), {}, { preserveScroll: true });
    };

    const handleResponseSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.store_response.trim()) return;

        post(route('reviews.add-response', review.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowResponseForm(false);
            },
        });
    };

    // Top Page Actions (Single place for actions, no sidebar duplication)
    const pageActions = [];

    // Render Stars
    const renderStars = (rating: number, size = 'h-5 w-5') => {
        return (
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`${size} ${
                            star <= rating
                                ? 'fill-amber-400 text-amber-400 drop-shadow-xs'
                                : 'fill-zinc-200 text-zinc-300 dark:fill-zinc-800 dark:text-zinc-700'
                        }`}
                    />
                ))}
            </div>
        );
    };

    const initials = review.customer_name
        ? review.customer_name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()
        : 'U';

    const getRatingTheme = (rating: number) => {
        switch (rating) {
            case 5:
                return {
                    container: 'border-emerald-300/80 bg-emerald-100/70 dark:border-emerald-700/60 dark:bg-emerald-950/40',
                    divider: 'border-emerald-300 dark:border-emerald-700',
                    text: 'text-emerald-900 dark:text-emerald-300',
                    sentiment: t('Excellent Satisfaction (5/5)'),
                };
            case 4:
                return {
                    container: 'border-blue-300/80 bg-blue-100/70 dark:border-blue-700/60 dark:bg-blue-950/40',
                    divider: 'border-blue-300 dark:border-blue-700',
                    text: 'text-blue-900 dark:text-blue-300',
                    sentiment: t('Great Satisfaction (4/5)'),
                };
            case 3:
                return {
                    container: 'border-amber-300/80 bg-amber-100/70 dark:border-amber-700/60 dark:bg-amber-950/40',
                    divider: 'border-amber-300 dark:border-amber-700',
                    text: 'text-amber-900 dark:text-amber-300',
                    sentiment: t('Average Satisfaction (3/5)'),
                };
            case 2:
                return {
                    container: 'border-orange-300/80 bg-orange-100/70 dark:border-orange-700/60 dark:bg-orange-950/40',
                    divider: 'border-orange-300 dark:border-orange-700',
                    text: 'text-orange-900 dark:text-orange-300',
                    sentiment: t('Below Expectations (2/5)'),
                };
            default:
                return {
                    container: 'border-rose-300/80 bg-rose-100/70 dark:border-rose-700/60 dark:bg-rose-950/40',
                    divider: 'border-rose-300 dark:border-rose-700',
                    text: 'text-rose-900 dark:text-rose-300',
                    sentiment: t('Needs Improvement (1/5)'),
                };
        }
    };

    const ratingTheme = getRatingTheme(review.rating);

    return (
        <PageTemplate
            title={t('Review Details')}
            url="/reviews/show"
            backUrl={route('reviews.index')}
            actions={pageActions}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Rating & Reviews'), href: route('reviews.index') },
                { title: t('Review Details') },
            ]}
            description={t('Detailed view of customer feedback, product association, and store moderation.')}
        >
            <div className="w-full space-y-6">
                <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* LEFT 2 COLUMNS: UNIFIED MAIN REVIEW SHOWCASE */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Card: Customer Review */}
                        <Card className="w-full overflow-hidden border-zinc-200 shadow-xs dark:border-zinc-800">
                            {/* Header: Customer Profile Bar */}
                            <div className="border-b border-zinc-100 bg-zinc-50/60 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-800/40">
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div className="flex items-center gap-3.5">
                                        <Avatar className="h-12 w-12 shrink-0 border border-zinc-200 shadow-xs dark:border-zinc-700">
                                            <AvatarImage
                                                src={
                                                    review.customer_avatar
                                                        ? getImageUrl(review.customer_avatar)
                                                        : getImageUrl('/storage/media/avatars/avatar.png')
                                                }
                                                alt={review.customer_name}
                                                className="object-cover"
                                            />
                                            <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">{initials}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <h2 className="text-base font-bold text-zinc-900 capitalize sm:text-lg dark:text-white">
                                                {review.customer_name}
                                            </h2>
                                            <div className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs">
                                                <Mail className="h-3.5 w-3.5 shrink-0" />
                                                <span>{review.customer_email || t('No email address')}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Clean Status Badge without internal icon */}
                                    <div>
                                        <BadgeUI
                                            className={
                                                review.status === 'Approved'
                                                    ? 'bg-emerald-50 text-xs font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400'
                                                    : 'bg-amber-50 text-xs font-medium text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400'
                                            }
                                        >
                                            {review.status === 'Approved' ? t('Approved & Published') : t('Pending Moderation')}
                                        </BadgeUI>
                                    </div>
                                </div>
                            </div>

                            <CardContent className="space-y-6 p-5 sm:p-6">
                                {/* Rating Banner Section */}
                                <div
                                    className={`flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors sm:flex-row sm:items-center ${ratingTheme.container}`}
                                >
                                    <div className="flex items-center gap-3.5">
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-3xl font-extrabold text-zinc-900 dark:text-white">{review.rating}.0</span>
                                            <span className="text-muted-foreground text-sm font-medium">/ 5.0</span>
                                        </div>
                                        <div className={`border-l pl-3.5 rtl:border-r rtl:border-l-0 rtl:pr-3.5 rtl:pl-0 ${ratingTheme.divider}`}>
                                            {renderStars(review.rating, 'h-4 w-4 sm:h-5 sm:w-5')}
                                            <span className={`mt-0.5 block text-xs font-semibold ${ratingTheme.text}`}>{ratingTheme.sentiment}</span>
                                        </div>
                                    </div>

                                    <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                                        <Calendar className="h-3.5 w-3.5" />
                                        <span>{formatDate(review.created_at)}</span>
                                    </div>
                                </div>

                                {/* Review Title & Content Body */}
                                <div className="space-y-3">
                                    <h3 className="text-lg font-bold text-zinc-900 capitalize sm:text-xl dark:text-white">{review.title}</h3>
                                    <div className="relative rounded-xl border border-zinc-100 bg-zinc-50/60 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-800/40">
                                        <Quote className="absolute top-3 right-3 h-6 w-6 text-zinc-300 opacity-60 rtl:right-auto rtl:left-3 dark:text-zinc-700" />
                                        <p className="relative z-10 text-sm leading-relaxed whitespace-pre-line text-zinc-800 sm:text-base dark:text-zinc-200">
                                            {review.content}
                                        </p>
                                    </div>
                                </div>

                                {/* Official Store Response Thread (Inside main card) */}
                                <div className="space-y-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="rounded-lg bg-blue-50 p-1.5 dark:bg-blue-950/40">
                                                <Store className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <h4 className="text-sm font-semibold text-zinc-900 capitalize sm:text-base dark:text-white">
                                                {t('Official Store Response')}
                                            </h4>
                                        </div>

                                        {review.store_response && !showResponseForm && (
                                            <Permission permission="edit-reviews">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 gap-1 text-xs"
                                                    onClick={() => {
                                                        setData('store_response', review.store_response || '');
                                                        setShowResponseForm(true);
                                                    }}
                                                >
                                                    <Edit className="h-3.5 w-3.5" />
                                                    {t('Edit Response')}
                                                </Button>
                                            </Permission>
                                        )}
                                    </div>

                                    {review.store_response && !showResponseForm ? (
                                        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
                                            <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-300">
                                                <MessageCircle className="h-3.5 w-3.5" />
                                                {t('Store Management Reply')}
                                            </div>
                                            <p className="text-sm leading-relaxed whitespace-pre-line text-zinc-800 dark:text-zinc-200">
                                                {review.store_response}
                                            </p>
                                        </div>
                                    ) : null}

                                    {!review.store_response && !showResponseForm ? (
                                        <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 p-4 sm:flex-row dark:border-zinc-800 dark:bg-zinc-800/30">
                                            <div className="flex items-center gap-2.5">
                                                <div className="rounded-full bg-blue-50 p-2 dark:bg-blue-950/50">
                                                    <MessageCircle className="h-4 w-4 text-blue-500" />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-medium text-zinc-800 sm:text-sm dark:text-zinc-200">
                                                        {t('No store response published yet')}
                                                    </p>
                                                    <p className="text-muted-foreground text-xs">{t('Engage with this customer to build trust.')}</p>
                                                </div>
                                            </div>

                                            <Permission permission="edit-reviews">
                                                <Button size="sm" onClick={() => setShowResponseForm(true)} className="shrink-0 gap-1.5">
                                                    <MessageCircle className="h-3.5 w-3.5" />
                                                    {t('Reply to Review')}
                                                </Button>
                                            </Permission>
                                        </div>
                                    ) : null}

                                    {/* Inline Response Form */}
                                    {showResponseForm && (
                                        <form onSubmit={handleResponseSubmit} className="space-y-3 pt-2">
                                            <Textarea
                                                placeholder={t('Type your official response here...')}
                                                value={data.store_response}
                                                onChange={(e) => setData('store_response', e.target.value)}
                                                rows={4}
                                                className="focus-visible:ring-primary border-zinc-200 dark:border-zinc-800"
                                            />
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => {
                                                        setShowResponseForm(false);
                                                        reset();
                                                    }}
                                                >
                                                    {t('Cancel')}
                                                </Button>
                                                <Button
                                                    type="submit"
                                                    size="sm"
                                                    disabled={processing || !data.store_response.trim()}
                                                    className="gap-1.5"
                                                >
                                                    <Send className="h-3.5 w-3.5" />
                                                    {processing ? t('Saving...') : t('Save Response')}
                                                </Button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* RIGHT 1 COLUMN: PRODUCT CARD & METADATA */}
                    <div className="space-y-6">
                        {/* Reviewed Product Card */}
                        <Card className="border-zinc-200 shadow-xs dark:border-zinc-800">
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="rounded-lg bg-purple-50 p-2 dark:bg-purple-950/40">
                                            <Package className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                        </div>
                                        <CardTitle className="text-base font-semibold text-zinc-900 capitalize dark:text-white">
                                            {t('Reviewed Product')}
                                        </CardTitle>
                                    </div>

                                    {review.product_id && (
                                        <Permission permission="view-products">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white"
                                                title={t('View Product')}
                                                onClick={() => router.visit(route('products.show', review.product_id))}
                                            >
                                                <ExternalLink className="h-4 w-4" />
                                            </Button>
                                        </Permission>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-start gap-3.5">
                                    <div
                                        className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800 ${
                                            review.product_id ? 'cursor-pointer' : ''
                                        }`}
                                        onClick={() => {
                                            if (review.product_id) {
                                                router.visit(route('products.show', review.product_id));
                                            }
                                        }}
                                    >
                                        <img
                                            src={
                                                review.product_image
                                                    ? getImageUrl(review.product_image)
                                                    : getImageUrl('/storage/media/product/product.png')
                                            }
                                            alt={review.product_name}
                                            className="h-full w-full object-cover transition-transform hover:scale-105"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                const fallback = getImageUrl('/storage/media/product/product.png');
                                                if (target.src !== fallback) {
                                                    target.src = fallback;
                                                }
                                            }}
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h4
                                            className={`line-clamp-2 text-sm leading-snug font-semibold text-zinc-900 dark:text-white ${
                                                review.product_id ? 'hover:text-primary cursor-pointer transition-colors' : ''
                                            }`}
                                            onClick={() => {
                                                if (review.product_id) {
                                                    router.visit(route('products.show', review.product_id));
                                                }
                                            }}
                                        >
                                            {review.product_name}
                                        </h4>
                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                            {review.product_sku && (
                                                <RandomBadgeUI name={`SKU: ${review.product_sku}`} className="px-2 py-0.5 text-[11px] font-medium" />
                                            )}
                                            <RandomBadgeUI
                                                name={review.formatted_price || formatCurrency(review.product_price)}
                                                className="px-2 py-0.5 text-[11px] font-semibold"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Review Overview Card */}
                        <Card className="border-zinc-200 shadow-xs dark:border-zinc-800">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-semibold text-zinc-900 capitalize dark:text-white">
                                    {t('Review Overview')}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-xs">
                                <div className="flex items-center justify-between border-b border-zinc-100 py-1.5 dark:border-zinc-800">
                                    <span className="text-muted-foreground capitalize">{t('Review ID')}</span>
                                    <span className="font-semibold text-zinc-900 dark:text-white">#{review.id}</span>
                                </div>
                                <div className="flex items-center justify-between border-b border-zinc-100 py-1.5 dark:border-zinc-800">
                                    <span className="text-muted-foreground capitalize">{t('Published Status')}</span>
                                    <BadgeUI
                                        className={
                                            review.status === 'Approved'
                                                ? 'bg-emerald-50 font-medium text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400'
                                                : 'bg-amber-50 font-medium text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400'
                                        }
                                    >
                                        {review.status}
                                    </BadgeUI>
                                </div>
                                <div className="flex items-center justify-between border-b border-zinc-100 py-1.5 dark:border-zinc-800">
                                    <span className="text-muted-foreground capitalize">{t('Date Submitted')}</span>
                                    <span className="font-semibold text-zinc-900 dark:text-white">{formatDate(review.created_at)}</span>
                                </div>
                                <div className="flex items-center justify-between py-1.5">
                                    <span className="text-muted-foreground capitalize">{t('Store Replied')}</span>
                                    <span className="font-semibold text-zinc-900 dark:text-white">{review.store_response ? t('Yes') : t('No')}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </PageTemplate>
    );
}
