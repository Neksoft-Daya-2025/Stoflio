import React, { useState } from 'react';
import { PageTemplate } from '@/components/page-template';
import {
  Star,
  Package,
  MessageCircle,
  Mail,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import BadgeUI from '@/components/badge-ui';
import RandomBadgeUI from '@/components/random-badge-ui';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useTranslation } from 'react-i18next';
import { router, usePage, useForm } from '@inertiajs/react';
import { Permission } from '@/components/Permission';
import { usePermissions } from '@/hooks/usePermissions';
import InputError from '@/components/input-error';
import { getImageUrl } from '@/utils/image-helper';

interface Review {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_avatar?: string;
  product_id?: number;
  product_name: string;
  product_image?: string;
  product_sku?: string;
  rating: number;
  title: string;
  content: string;
  is_approved: boolean;
  store_response?: string;
}

export default function EditReview() {
  const { t } = useTranslation();
  const { props } = usePage();
  const { review } = props as unknown as { review: Review };
  const { hasPermission } = usePermissions();

  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const { data, setData, put, processing, errors } = useForm({
    rating: review.rating,
    title: review.title,
    content: review.content,
    is_approved: review.is_approved,
    store_response: review.store_response || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    put(route('reviews.update', review.id));
  };

  const ratingDescriptions: Record<number, string> = {
    1: t('1 Star - Poor experience'),
    2: t('2 Stars - Fair experience'),
    3: t('3 Stars - Average satisfaction'),
    4: t('4 Stars - Very good experience'),
    5: t('5 Stars - Excellent, highly satisfied!'),
  };

  const activeRating = hoverRating !== null ? hoverRating : data.rating;
  const initials = review.customer_name
    ? review.customer_name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <PageTemplate
      title={t('Edit Review')}
      url="/reviews/edit"
      backUrl={route('reviews.index')}
      actions={[]}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Rating & Reviews'), href: route('reviews.index') },
        { title: t('Edit Review') },
      ]}
      description={t('Modify review details, adjust rating sentiment, and manage official response.')}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-6 w-full">
        {/* TOP CONTEXT HERO CARD: Customer, Product & Moderation Status */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 w-full">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* 1. Customer Information */}
            <div className="flex items-center gap-3.5">
              <Avatar className="h-12 w-12 shrink-0 border border-zinc-200 dark:border-zinc-800">
                <AvatarImage
                  src={review.customer_avatar ? getImageUrl(review.customer_avatar) : getImageUrl('/storage/media/avatars/avatar.png')}
                  alt={review.customer_name}
                  className="object-cover"
                />
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <span className="text-xs font-medium text-muted-foreground capitalize block">
                  {t('Reviewer')}
                </span>
                <p className="font-semibold text-base text-zinc-900 dark:text-white truncate">
                  {review.customer_name}
                </p>
                <div className="flex items-center gap-1 text-xs text-muted-foreground truncate">
                  <Mail className="h-3 w-3 shrink-0" />
                  <span className="truncate">{review.customer_email || t('No email')}</span>
                </div>
              </div>
            </div>

            {/* 2. Product Information */}
            <div className="flex items-center gap-3 md:border-l md:border-r border-zinc-200 dark:border-zinc-800 md:px-4 rtl:md:border-l-0 rtl:md:border-r-0 rtl:md:border-x">
              <div className="h-12 w-12 rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-800 shrink-0">
                <img
                  src={review.product_image ? getImageUrl(review.product_image) : getImageUrl('/storage/media/product/product.png')}
                  alt={review.product_name}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    const fallback = getImageUrl('/storage/media/product/product.png');
                    if (target.src !== fallback) {
                      target.src = fallback;
                    }
                  }}
                />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-medium text-muted-foreground capitalize block">
                  {t('Product')}
                </span>
                <p className="font-semibold text-sm text-zinc-900 dark:text-white truncate">
                  {review.product_name}
                </p>
                {review.product_sku && (
                  <div className="mt-0.5">
                    <RandomBadgeUI
                      name={`SKU: ${review.product_sku}`}
                      className="text-[11px] py-0.5 px-2 font-medium"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* 3. Moderation Switch */}
            <div className="flex items-center justify-between md:justify-end gap-4">
              <div className="text-left md:text-right rtl:text-right rtl:md:text-left">
                <div className="flex items-center gap-2 md:justify-end rtl:md:justify-start mb-1">
                  <span className="text-xs font-medium text-muted-foreground capitalize">
                    {t('Status')}
                  </span>
                  <BadgeUI
                    className={
                      data.is_approved
                        ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/30 dark:text-emerald-400 font-medium text-xs'
                        : 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/30 dark:text-amber-400 font-medium text-xs'
                    }
                  >
                    {data.is_approved ? t('Approved') : t('Pending')}
                  </BadgeUI>
                </div>
                <p className="text-xs text-muted-foreground">
                  {data.is_approved ? t('Visible to customers') : t('Hidden from storefront')}
                </p>
              </div>

              <Permission permission="approve-reviews">
                <Switch
                  id="is_approved_switch"
                  checked={data.is_approved}
                  onCheckedChange={(checked) => setData('is_approved', checked)}
                />
              </Permission>
            </div>
          </div>
        </div>

        {/* MAIN FORM: Review Content & Star Rating */}
        <Card className="border-zinc-200 dark:border-zinc-800 shadow-xs w-full">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-amber-50 p-2 dark:bg-amber-950/40">
                <Star className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <CardTitle className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-white capitalize">
                  {t('Review Content & Rating')}
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm text-muted-foreground">
                  {t('Update customer feedback details and star rating score.')}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Interactive Star Rating Selector */}
            <div className="space-y-2">
              <Label required className="text-sm font-medium text-zinc-900 dark:text-white capitalize">
                {t('Rating Score')}
              </Label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-800/40">
                <div className="flex items-center gap-1.5" onMouseLeave={() => setHoverRating(null)}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setData('rating', star)}
                      onMouseEnter={() => setHoverRating(star)}
                      className="p-1 rounded-md transition-all duration-150 hover:scale-125 focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                      title={`${star} Star`}
                    >
                      <Star
                        className={`h-7 w-7 transition-colors ${
                          star <= activeRating
                            ? 'fill-amber-400 text-amber-400 drop-shadow-xs'
                            : 'fill-zinc-200 text-zinc-300 dark:fill-zinc-700 dark:text-zinc-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 sm:border-l sm:pl-3 border-zinc-200 dark:border-zinc-700 rtl:sm:border-l-0 rtl:sm:border-r rtl:sm:pl-0 rtl:sm:pr-3">
                  <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                    {data.rating} / 5
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({ratingDescriptions[activeRating] || `${data.rating} Stars`})
                  </span>
                </div>
              </div>
              <InputError message={errors.rating} />
            </div>

            {/* Review Title */}
            <div className="space-y-1.5">
              <Label htmlFor="title" required className="text-sm font-medium text-zinc-900 dark:text-white capitalize">
                {t('Review Title')}
              </Label>
              <Input
                id="title"
                value={data.title}
                onChange={(e) => setData('title', e.target.value)}
                placeholder={t('Summary of the review...')}
                aria-invalid={!!errors.title}
                className="border-zinc-200 dark:border-zinc-800 focus-visible:ring-primary"
              />
              <InputError message={errors.title} />
            </div>

            {/* Review Content */}
            <div className="space-y-1.5">
              <Label htmlFor="review_content" required className="text-sm font-medium text-zinc-900 dark:text-white capitalize">
                {t('Review Content')}
              </Label>
              <Textarea
                id="review_content"
                value={data.content}
                onChange={(e) => setData('content', e.target.value)}
                placeholder={t('Full customer feedback...')}
                rows={5}
                aria-invalid={!!errors.content}
                className="border-zinc-200 dark:border-zinc-800 focus-visible:ring-primary resize-y"
              />
              <InputError message={errors.content} />
            </div>
          </CardContent>
        </Card>

        {/* OFFICIAL STORE RESPONSE CARD */}
        <Card className="border-zinc-200 dark:border-zinc-800 shadow-xs w-full">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-blue-50 p-2 dark:bg-blue-950/40">
                <MessageCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-white capitalize">
                  {t('Store Official Response')}
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm text-muted-foreground">
                  {t('Address customer questions or thank them publicly on the storefront.')}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              id="store_response"
              value={data.store_response}
              onChange={(e) => setData('store_response', e.target.value)}
              placeholder={t('Write your store response here (e.g. Thank you for your feedback! We are glad you loved this item...)')}
              rows={4}
              aria-invalid={!!errors.store_response}
              className="border-zinc-200 dark:border-zinc-800 focus-visible:ring-primary"
            />
            <InputError message={errors.store_response} />
            <div className="flex items-start gap-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/50 text-xs text-muted-foreground">
              <Info className="h-4 w-4 shrink-0 text-blue-500 mt-0.5" />
              <span>
                {t('Replying promptly and politely to reviews boosts store credibility and customer trust.')}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* FORM ACTIONS FOOTER: Only single submit button, no duplicate back/cancel */}
        <div className="flex items-center justify-end pt-2">
          <Permission permission="edit-reviews">
            <Button
              type="submit"
              disabled={processing}
              className="min-w-[140px]"
            >
              {processing ? t('Updating...') : t('Update Review')}
            </Button>
          </Permission>
        </div>
      </form>
    </PageTemplate>
  );
}