import { toast } from '@/components/custom-toast';
import InputError from '@/components/input-error';
import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Toaster } from '@/components/ui/toaster';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import axios from 'axios';
import { ArrowLeft, Code, Eye } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface CustomPage {
    id: number;
    title: string;
    slug: string;
    content: string;
    meta_title?: string;
    meta_description?: string;
    is_active: boolean;
    sort_order: number;
    is_disable?: boolean;
}

interface PageProps {
    page: CustomPage;
}

export default function EditCustomPage() {
    const { t } = useTranslation();
    const { page } = usePage<PageProps>().props;
    const [editorKey, setEditorKey] = useState(0);
    const [slugValidation, setSlugValidation] = useState<{
        loading: boolean;
        available: boolean | null;
        message: string;
    }>({ loading: false, available: null, message: '' });
    const [slugCheckTimeout, setSlugCheckTimeout] = useState<NodeJS.Timeout | null>(null);

    const { data, setData, put, processing, errors } = useForm({
        title: page?.title || '',
        slug: page?.slug || '',
        content: page?.content || '',
        meta_title: page?.meta_title || '',
        meta_description: page?.meta_description || '',
        is_active: page?.is_active ?? true,
        sort_order: page?.sort_order || 0,
    });

    const checkSlugAvailability = (slug: string) => {
        if (!slug.trim()) {
            setSlugValidation({ loading: false, available: null, message: '' });
            return;
        }

        if (page && slug === page.slug) {
            setSlugValidation({ loading: false, available: true, message: '' });
            return;
        }

        if (slugCheckTimeout) {
            clearTimeout(slugCheckTimeout);
        }

        setSlugValidation({ loading: true, available: null, message: '' });

        const timeout = setTimeout(async () => {
            try {
                const response = await axios.post(route('api.custom-pages.check-slug'), {
                    slug: slug.trim(),
                    exclude_id: page?.id,
                });

                setSlugValidation({
                    loading: false,
                    available: response.data.available,
                    message: response.data.available ? t('Slug is available') : t('Slug is already taken'),
                });
            } catch {
                setSlugValidation({
                    loading: false,
                    available: null,
                    message: t('Error checking slug'),
                });
            }
        }, 400);

        setSlugCheckTimeout(timeout);
    };

    useEffect(() => {
        return () => {
            if (slugCheckTimeout) {
                clearTimeout(slugCheckTimeout);
            }
        };
    }, [slugCheckTimeout]);

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setData('title', e.target.value);
    };

    const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newSlug = e.target.value;
        setData('slug', newSlug);
        checkSlugAvailability(newSlug);
    };

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();

        if (slugValidation.available === false) {
            toast.error(t('Please choose a different slug as the current one is already taken.'));
            return;
        }

        put(route('landing-page.custom-pages.update', page.id), {
            onSuccess: () => router.visit(route('landing-page.custom-pages.index')),
            onError: (err) => {
                if (typeof err === 'object' && err !== null) {
                    const messages = Object.values(err).flat();
                    if (messages.length > 0) {
                        toast.error(t(messages[0] as string));
                    }
                }
            },
        });
    };

    const handleCancel = () => {
        router.get(route('landing-page.custom-pages.index'));
    };

    const breadcrumbs = [
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Landing Page'), href: route('landing-page.settings') },
        { title: t('Custom Pages'), href: route('landing-page.custom-pages.index') },
        { title: t('Edit Page') },
    ];

    return (
        <PageTemplate
            title={t('Edit Custom Page')}
            description={t('Edit an existing custom page.')}
            breadcrumbs={breadcrumbs}
            actions={[
                {
                    label: t('Back'),
                    icon: <ArrowLeft className="mr-1 h-4 w-4 rtl:rotate-180" />,
                    variant: 'outline',
                    onClick: handleCancel,
                },
            ]}
        >
            <Head title={t('Edit Custom Page')} />

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Page Details Card */}
                <Card>
                    <CardHeader>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{t('Page Details')}</h3>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="title" required>
                                    {t('Page Title')}
                                </Label>
                                <Input
                                    id="title"
                                    value={data.title}
                                    onChange={handleTitleChange}
                                    placeholder={t('Enter page title (e.g., About Us, Privacy Policy)')}
                                    aria-invalid={!!errors.title}
                                    required
                                />
                                <InputError message={errors.title} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="slug">{t('URL Slug')}</Label>
                                <Input
                                    id="slug"
                                    value={data.slug}
                                    onChange={handleSlugChange}
                                    placeholder={t('URL-friendly name (e.g., about-us, privacy-policy)')}
                                    disabled={page?.is_disable === true}
                                    aria-invalid={!!errors.slug}
                                />
                                <InputError message={errors.slug} />
                                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                    <span>{t('This will be the URL path for your page')}</span>
                                    {slugValidation.loading && (
                                        <span className="text-blue-600 dark:text-blue-400">{t('Checking availability...')}</span>
                                    )}
                                    {slugValidation.available === true && (
                                        <span className="text-green-600 dark:text-green-400">✓ {t('Slug is available')}</span>
                                    )}
                                    {slugValidation.available === false && (
                                        <span className="text-red-600 dark:text-red-400">✗ {t('Slug is already taken')}</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2 pt-2">
                            <Switch id="is_active" checked={data.is_active} onCheckedChange={(checked) => setData('is_active', checked)} />
                            <Label htmlFor="is_active" className="cursor-pointer">
                                {t('Active')}
                            </Label>
                        </div>
                    </CardContent>
                </Card>

                {/* Page Content Card */}
                <Card>
                    <CardHeader>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{t('Page Content')}</h3>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <Label required>{t('Page Content')}</Label>
                            <Tabs defaultValue="html" className="w-full">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="html" className="flex items-center gap-2">
                                        <Code className="h-4 w-4" />
                                        {t('HTML')}
                                    </TabsTrigger>
                                    <TabsTrigger value="preview" className="flex items-center gap-2">
                                        <Eye className="h-4 w-4" />
                                        {t('Preview')}
                                    </TabsTrigger>
                                </TabsList>
                                <TabsContent value="html" className="mt-4">
                                    <div className="space-y-2">
                                        <textarea
                                            key={editorKey}
                                            value={data.content}
                                            onChange={(e) => setData('content', e.target.value)}
                                            placeholder={t(
                                                'Write your page content here. You can use rich text formatting, add images, links, and more.',
                                            )}
                                            className="resize-vertical min-h-[400px] w-full rounded-md border border-gray-300 bg-white p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:placeholder:text-gray-500"
                                            rows={15}
                                            required
                                        />
                                    </div>
                                </TabsContent>
                                <TabsContent value="preview" className="mt-4">
                                    <div className="min-h-[300px] rounded-md border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                                        <div
                                            className="prose prose-sm dark:prose-invert max-w-none [&_a]:cursor-pointer [&_a]:text-blue-600 [&_a]:underline hover:[&_a]:text-blue-800 [&_li]:my-1 [&_ol]:ml-6 [&_ol]:list-decimal [&_ul]:ml-6 [&_ul]:list-disc"
                                            dangerouslySetInnerHTML={{ __html: data.content }}
                                        />
                                    </div>
                                </TabsContent>
                            </Tabs>
                            <InputError message={errors.content} />
                            {errors.content && <p className="mt-1 text-sm text-red-600">{errors.content}</p>}
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {t('Use the toolbar above to format your content with headings, lists, links, and images.')}
                            </p>
                            <div className="mt-3 rounded-md border border-blue-200 bg-blue-50 p-3 dark:border-blue-900/50 dark:bg-blue-950/30">
                                <p className="text-sm text-blue-800 dark:text-blue-200">
                                    <strong>{t('Note')}:</strong>{' '}
                                    {t(
                                        'Write HTML content without using html, head, and body tags. Only write the content that goes inside the page.',
                                    )}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* SEO Settings Card */}
                <Card>
                    <CardHeader>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{t('SEO Settings')}</h3>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="meta_title">{t('Meta Title')}</Label>
                                <Input
                                    id="meta_title"
                                    value={data.meta_title}
                                    onChange={(e) => setData('meta_title', e.target.value)}
                                    placeholder={t('SEO title for search engines (50-60 characters)')}
                                    maxLength={60}
                                />
                                <InputError message={errors.meta_title} />
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {data.meta_title.length}/60 {t('characters')}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="sort_order">{t('Sort Order')}</Label>
                                <Input
                                    id="sort_order"
                                    type="number"
                                    min="0"
                                    value={data.sort_order}
                                    onChange={(e) => setData('sort_order', parseInt(e.target.value) || 0)}
                                    placeholder="0"
                                />
                                <InputError message={errors.sort_order} />
                                <p className="text-xs text-gray-500 dark:text-gray-400">{t('Lower numbers appear first in navigation')}</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="meta_description">{t('Meta Description')}</Label>
                            <Textarea
                                id="meta_description"
                                value={data.meta_description}
                                onChange={(e) => setData('meta_description', e.target.value)}
                                placeholder={t('Brief description for search results (150-160 characters)')}
                                rows={3}
                                maxLength={160}
                            />
                            <InputError message={errors.meta_description} />
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {data.meta_description.length}/160 {t('characters')}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Submit Actions */}
                <div className="flex items-center justify-end gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={handleCancel}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? t('Updating...') : t('Update')}
                    </Button>
                </div>
            </form>

            <Toaster />
        </PageTemplate>
    );
}
