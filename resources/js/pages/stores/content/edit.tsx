import React, { useState, useEffect } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { PageTemplate } from '@/components/page-template';
import BadgeUI from '@/components/badge-ui';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import MediaLibraryButton from '@/components/MediaLibraryButton';
import { toast } from '@/components/custom-toast';
import { getImageUrl } from '@/utils/image-helper';
import { occasionImages } from '@/utils/bobby-occasion-images';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { cn } from '@/lib/utils';
import {
    Award,
    BookOpen,
    ChevronRight,
    ExternalLink,
    Globe,
    Grid,
    HelpCircle,
    Image as ImageIcon,
    Layers,
    Layout,
    Mail,
    Megaphone,
    MessageSquare,
    PanelBottom,
    Plus,
    Save,
    Search,
    ShoppingBag,
    Sliders,
    Sparkles,
    Store,
    Trash2,
    X,
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useTranslation } from 'react-i18next';

const toPascalCase = (str: string): string => {
    if (!str) return '';
    return str
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
};

const resolveLucideIcon = (iconName: string) => {
    if (!iconName || typeof iconName !== 'string') return null;
    const pascal = toPascalCase(iconName.trim());
    const FoundIcon = (LucideIcons as any)[pascal] || (LucideIcons as any)[pascal + 'Icon'];
    return typeof FoundIcon === 'function' || typeof FoundIcon === 'object' ? FoundIcon : null;
};

const POPULAR_ICONS = [
    'sparkles',
    'truck',
    'shield-check',
    'star',
    'gift',
    'heart',
    'users',
    'home',
    'award',
    'settings',
    'headphones',
    'clock',
    'refresh-cw',
    'zap',
];

interface Store {
    id: number;
    name: string;
    theme?: string;
    slug?: string;
    store_url?: string;
    visit_store_url?: string;
    enable_custom_domain?: boolean;
    enable_custom_subdomain?: boolean;
    custom_domain?: string;
    custom_subdomain?: string;
    logo?: string;
    favicon?: string;
}

interface Props {
    store: Store;
    settings: any;
    theme?: string;
    collectorProducts?: Array<{id: number; name: string; price: string | number; sale_price: string | number | null; cover_image?: string; is_active: boolean}>;
}

export default function StoreContentEdit({ store, settings, theme = 'default', collectorProducts = [] }: Props) {
    const { t } = useTranslation();
    const { globalSettings, collectionCategories = [] } = usePage().props as any;
    const hasOccasionCards = theme === 'heritage' && store.slug === 'bobby-suthars-store';
    const { data, setData, put, processing, errors } = useForm({
        collector_products: collectorProducts.filter(product => settings.collectors_sale?.product_ids?.includes(product.id)).map(product => ({product_id: product.id, sale_price: product.sale_price == null ? '' : String(product.sale_price)})),
        content: hasOccasionCards
            ? { ...settings, shop_by_occasion: occasionImages(settings.shop_by_occasion) }
            : settings,
        theme: theme,
    });

    const heritageOrder: string[] = Array.isArray(data.content?.homepage_section_order)
        ? data.content.homepage_section_order : [];
    const sections = theme === 'heritage'
        ? ['navigation_menu', ...(hasOccasionCards ? ['shop_by_occasion'] : []), 'homepage_section_order', ...heritageOrder, 'announcement', 'whatsapp_contact', 'product_guidance', 'heritage_footer', 'welcome_popup']
        : Object.keys(data.content || {});
    const [activeSection, setActiveSection] = useState(() =>
        hasOccasionCards && typeof window !== 'undefined' && window.location.hash === '#shop-by-occasion'
            ? 'shop_by_occasion' : sections[0] || '',
    );
    const [collectorSearch, setCollectorSearch] = useState('');
    const [sectionSearch, setSectionSearch] = useState('');

    useEffect(() => {
        if (!activeSection && sections.length > 0) {
            setActiveSection(sections[0]);
        }
    }, [sections, activeSection]);

    const updateNestedField = (path: string[], value: any) => {
        const newContent = structuredClone(data.content);
        let current = newContent;

        for (let i = 0; i < path.length - 1; i++) {
            if (!current[path[i]]) current[path[i]] = {};
            current = current[path[i]];
        }

        current[path[path.length - 1]] = value;
        setData('content', newContent);
    };

    const moveItem = (path: string[], items: unknown[], index: number, direction: number) => {
        const next = [...items];
        const target = index + direction;
        if (target < 0 || target >= next.length) return;
        [next[index], next[target]] = [next[target], next[index]];
        updateNestedField(path, next);
    };

    const handleSubmit = (e?: React.FormEvent) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!globalSettings?.is_demo) {
            toast.loading(t('Saving store content...'));
        }
        put(route('stores.content.update', store.id), {
            onSuccess: () => {
                if (!globalSettings?.is_demo) {
                    toast.dismiss();
                }
                toast.success(t('Store content updated successfully!'));
            },
            onError: () => {
                if (!globalSettings?.is_demo) {
                    toast.dismiss();
                }
                toast.error(t('Failed to save store content. Please check input fields.'));
            },
        });
    };

    const formatLabel = (key: string) => {
        if (key === 'shop_by_occasion') return t('Shop by Occasion');
        if (key === 'product_guidance') return t('Product Guidance');
        if (key === 'heritage_footer') return t('Footer');
        return key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
    };

    const formatThemeName = (name?: string) => {
        if (!name) return t('Default Theme');
        return name
            .split('-')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ');
    };

    // Semantic icons for theme sections
    const getSectionIcon = (key: string) => {
        if (key === 'shop_by_occasion') return <ImageIcon className="h-4 w-4" />;
        const lower = key.toLowerCase();
        if (lower.includes('header') || lower.includes('nav')) return <Layout className="h-4 w-4" />;
        if (lower.includes('hero') || lower.includes('slider') || lower.includes('banner')) return <Sparkles className="h-4 w-4" />;
        if (lower.includes('category') || lower.includes('categories')) return <Grid className="h-4 w-4" />;
        if (lower.includes('product') || lower.includes('featured') || lower.includes('trending'))
            return <ShoppingBag className="h-4 w-4" />;
        if (lower.includes('cta') || lower.includes('promo')) return <Megaphone className="h-4 w-4" />;
        if (lower.includes('brand') || lower.includes('logo')) return <Award className="h-4 w-4" />;
        if (lower.includes('newsletter') || lower.includes('subscribe')) return <Mail className="h-4 w-4" />;
        if (lower.includes('blog') || lower.includes('article') || lower.includes('news')) return <BookOpen className="h-4 w-4" />;
        if (lower.includes('footer')) return <PanelBottom className="h-4 w-4" />;
        if (lower.includes('testimonial') || lower.includes('review')) return <MessageSquare className="h-4 w-4" />;
        if (lower.includes('info') || lower.includes('feature')) return <Layers className="h-4 w-4" />;
        return <Sliders className="h-4 w-4" />;
    };

    // Semantic hints for theme sections
    const getSectionHint = (key: string) => {
        if (key === 'shop_by_occasion') return t('Homepage card images');
        const lower = key.toLowerCase();
        if (lower.includes('header')) return t('Navigation, logo & announcements');
        if (lower.includes('hero')) return t('Main banner, headings & CTA button');
        if (lower.includes('category')) return t('Collection showcase & category cards');
        if (lower.includes('product')) return t('Featured items & product carousel');
        if (lower.includes('cta')) return t('Promotional banner & call to action');
        if (lower.includes('brand')) return t('Partner & brand logo showcase');
        if (lower.includes('newsletter')) return t('Email subscription banner');
        if (lower.includes('blog')) return t('Latest articles & news posts');
        if (lower.includes('footer')) return t('Copyright, footer links & policy');
        if (lower.includes('testimonial')) return t('Customer reviews & ratings');
        if (lower.includes('info')) return t('Store highlights & features');
        return t('Content settings & configuration');
    };

    const liveStoreUrl = (() => {
        if (store.visit_store_url) return store.visit_store_url;
        if (store.store_url) return store.store_url;
        try {
            return generateStoreUrl('store.home', store);
        } catch {
            try {
                return route('store.home', { storeSlug: store.slug });
            } catch {
                return store.slug ? `/${store.slug}` : undefined;
            }
        }
    })();

    const filteredSections = sections.filter((s) =>
        formatLabel(s).toLowerCase().includes(sectionSearch.toLowerCase()),
    );

    const renderField = (key: string, value: any, path: string[] = []) => {
        const currentPath = [...path, key];
        const fieldId = currentPath.join('_');

        if (value === undefined) return null;
        if (value === null) value = '';

        // 1. Boolean fields (Switch)
        if (typeof value === 'boolean') {
            return (
                <div
                    key={fieldId}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl border border-zinc-200/70 dark:border-zinc-800/60 bg-zinc-50/40 dark:bg-zinc-900/20"
                >
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Label htmlFor={fieldId} className="text-sm font-semibold cursor-pointer">
                                {formatLabel(key)}
                            </Label>
                            <BadgeUI
                                className={
                                    value
                                        ? 'bg-green-50 text-green-700 ring-green-600/20 dark:bg-green-500/15 dark:text-green-400 dark:ring-green-500/35'
                                        : 'bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-800 dark:text-zinc-400 dark:ring-zinc-700'
                                }
                            >
                                {value ? t('Visible') : t('Hidden')}
                            </BadgeUI>
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {value
                                ? t('This section or element is currently active and visible on your storefront.')
                                : t('This section or element is hidden and will not be displayed to customers.')}
                        </p>
                    </div>
                    <Switch
                        id={fieldId}
                        checked={value}
                        onCheckedChange={(checked) => updateNestedField(currentPath, checked)}
                    />
                </div>
            );
        }

        // 2. String fields
        if (typeof value === 'string') {
            const label = formatLabel(key);

            const looksLikeImageFile =
                typeof value === 'string' &&
                (/\.(jpg|jpeg|png|gif|webp|svg|bmp|ico|avif)(\?.*)?$/i.test(value.trim()) ||
                    value.trim().startsWith('/storage/') ||
                    value.trim().startsWith('http://') ||
                    value.trim().startsWith('https://') ||
                    value.trim().startsWith('data:image/') ||
                    value.trim().includes('unsplash.com'));

            const isExplicitImageKey =
                !key.toLowerCase().includes('icon') &&
                (key.includes('image') ||
                    key.includes('logo') ||
                    key.includes('avatar') ||
                    key.includes('photo') ||
                    key.includes('thumbnail') ||
                    (key.includes('banner') &&
                        !key.includes('text') &&
                        !key.includes('title') &&
                        !key.includes('subtitle') &&
                        !key.includes('heading') &&
                        !key.includes('button') &&
                        !key.includes('link')));

            if (theme === 'heritage' && activeSection === 'stylist_campaign' && key === 'background_color') {
                return <div key={fieldId} className="space-y-2"><Label htmlFor={fieldId}>{label}</Label><div className="flex gap-3"><Input aria-label="Choose banner background colour" type="color" className="w-14 shrink-0 p-1" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#d0ba68'} onChange={event => updateNestedField(currentPath, event.target.value)} /><Input id={fieldId} value={value} maxLength={7} onChange={event => updateNestedField(currentPath, event.target.value)} /></div></div>;
            }

            const isImage = theme === 'heritage' && (key === 'href' || key.includes('link') || key.includes('alt_text'))
                ? false : isExplicitImageKey || looksLikeImageFile;
            const isIcon = !isImage && key.toLowerCase().includes('icon');

            const isLongText =
                !isImage &&
                !isIcon &&
                (value.length > 90 ||
                    key.includes('description') ||
                    key.includes('subtitle') ||
                    key.includes('content') ||
                    key.includes('bio') ||
                    key.includes('text'));

            return (
                <div key={fieldId} className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor={fieldId} className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                            {label}
                        </Label>
                        {isIcon && (
                            <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                                {t('Lucide Icon')}
                            </span>
                        )}
                    </div>
                    {isLongText ? (
                        <Textarea
                            id={fieldId}
                            rows={3}
                            value={value}
                            onChange={(e) => updateNestedField(currentPath, e.target.value)}
                            placeholder={t('Enter {{field}}', { field: label.toLowerCase() })}
                            className="resize-y rounded-xl border-zinc-200 dark:border-zinc-800"
                        />
                    ) : isIcon ? (
                        <div className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/30 p-3 sm:p-4 dark:border-zinc-800 dark:bg-zinc-900/30">
                            <div className="flex items-center gap-3">
                                {/* Live Lucide Icon Preview Box */}
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-primary shadow-2xs transition-colors dark:border-zinc-700 dark:bg-zinc-800">
                                    {(() => {
                                        const IconComp = resolveLucideIcon(value);
                                        return IconComp ? (
                                            <IconComp className="h-5 w-5" />
                                        ) : (
                                            <HelpCircle className="h-5 w-5 text-zinc-400" />
                                        );
                                    })()}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <Input
                                        id={fieldId}
                                        value={value}
                                        onChange={(e) => updateNestedField(currentPath, e.target.value)}
                                        placeholder={t('e.g. sparkles, truck, star, shield-check, gift')}
                                        className="h-10 text-xs font-mono"
                                    />
                                </div>

                                {value && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => updateNestedField(currentPath, '')}
                                        className="h-9 w-9 shrink-0 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white"
                                        title={t('Clear icon')}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>

                            {/* Popular Suggestions Pills */}
                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                <span className="text-[11px] font-medium text-zinc-400 dark:text-zinc-500 mr-1">
                                    {t('Popular:')}
                                </span>
                                {POPULAR_ICONS.map((iconName) => (
                                    <button
                                        key={iconName}
                                        type="button"
                                        onClick={() => updateNestedField(currentPath, iconName)}
                                        className={cn(
                                            'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium transition-colors border cursor-pointer',
                                            value === iconName
                                                ? 'bg-primary text-primary-foreground border-primary'
                                                : 'bg-white text-gray-500 hover:bg-zinc-100 hover:text-black border-zinc-200/80 dark:bg-zinc-800 dark:text-gray-400 dark:border-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-white',
                                        )}
                                    >
                                        {iconName}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : theme === 'enzo' && key === 'category_slug' ? (
                        <div className="space-y-2">
                            <select id={fieldId} value={value || ''} onChange={event => updateNestedField(currentPath, event.target.value)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                                <option value="">{t('All clothing')}</option>
                                {value && !collectionCategories.some((category: any) => category.slug === value) && <option value={value}>{t('Unavailable category')}: {value}</option>}
                                {collectionCategories.map((category: any) => <option key={category.id} value={category.slug}>{category.name}</option>)}
                            </select>
                            <p className="text-xs text-muted-foreground">{t('Uses this store’s active categories. Leave Destination Link blank to use the selected category. A custom destination takes priority.')}</p>
                        </div>
                    ) : isImage ? (
                        <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/30 p-3 sm:p-4 dark:border-zinc-800 dark:bg-zinc-900/30">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                                {/* Image Preview Box */}
                                <div className="relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800 shadow-2xs">
                                    {value ? (
                                        <>
                                            <img
                                                key={value}
                                                src={getImageUrl(value)}
                                                alt={label}
                                                className="h-full w-full object-contain p-1"
                                                onError={(e) => {
                                                    const target = e.currentTarget;
                                                    target.style.display = 'none';
                                                    const fallback = target.nextElementSibling as HTMLElement;
                                                    if (fallback) fallback.style.display = 'flex';
                                                }}
                                            />
                                            <div className="hidden items-center justify-center h-full w-full">
                                                <ImageIcon className="h-6 w-6 text-zinc-400 dark:text-zinc-500" />
                                            </div>
                                        </>
                                    ) : (
                                        <ImageIcon className="h-6 w-6 text-zinc-400 dark:text-zinc-500" />
                                    )}
                                </div>

                                {/* Input & Pickers */}
                                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                    <Input
                                        id={fieldId}
                                        value={value}
                                        onChange={(e) => updateNestedField(currentPath, e.target.value)}
                                        placeholder={t('Enter image URL or select from library')}
                                        className="min-w-0 flex-1 text-xs"
                                    />
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <MediaLibraryButton
                                            onSelect={(url) => updateNestedField(currentPath, url)}
                                            selectedUrl={value}
                                            buttonText={t('Browse')}
                                            className="text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white"
                                        />
                                        {value && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => updateNestedField(currentPath, '')}
                                                className="h-9 w-9 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white"
                                                title={t('Clear image')}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <Input
                            id={fieldId}
                            value={value}
                            onChange={(e) => updateNestedField(currentPath, e.target.value)}
                            placeholder={t('Enter {{field}}', { field: label.toLowerCase() })}
                            className="h-10"
                        />
                    )}
                </div>
            );
        }

        // 3. Array fields (Repeatable items)
        if (Array.isArray(value)) {
            return (
                <div key={fieldId} className="space-y-3 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-2.5 dark:border-zinc-800">
                        <div className="flex items-center gap-2">
                            <Label className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                {formatLabel(key)}
                            </Label>
                            <BadgeUI className="bg-primary/10 text-primary ring-primary/20">
                                {t('{{count}} items', { count: value.length })}
                            </BadgeUI>
                        </div>
                        {(key !== 'info_boxes' || value.length < 3) && (key !== 'slides' || theme !== 'heritage' || value.length < 30) && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    let newItem: any = {};
                                    if (value.length > 0) {
                                        newItem = { ...value[0] };
                                        Object.keys(newItem).forEach((k) => {
                                            if (typeof newItem[k] === 'string') newItem[k] = '';
                                            if (typeof newItem[k] === 'boolean') newItem[k] = false;
                                        });
                                    } else {
                                        if (theme === 'enzo' && key === 'slides') {
                                            newItem = { heading: '', subtitle: '', eyebrow: '', desktop_image: '', mobile_image: '', alt_text: '', button_text: '', secondary_button_text: '', destination_link: '', category_slug: '', background_color: '#e7e5de', text_color: '#282b25', full_bleed: true, image_position: '70% center' };
                                        } else if (theme === 'enzo' && activeSection === 'collection_campaigns' && key === 'items') {
                                            newItem = { heading: '', text: '', image: '', image_alt_text: '', button_text: '', destination_link: '', category_slug: '', image_has_text: false, eyebrow: '' };
                                        } else if (theme === 'heritage' && key === 'slides') {
                                            newItem = { desktop_image: '', mobile_image: '', alt_text: '', heading: '', subtitle: '', destination_link: '' };
                                        } else if (key === 'info_boxes') {
                                            newItem = { icon: 'truck', title: 'New Feature', description: 'Description here' };
                                        } else if (key === 'cta_boxes') {
                                            newItem = { icon: 'sparkles', title: 'New Highlight', subtitle: 'Highlight description' };
                                        } else if (key === 'logos') {
                                            newItem = { name: 'Brand Name', image: '/storage/brands/logo.png' };
                                        } else if (key === 'links') {
                                            newItem = { name: 'Link Name', href: '/page-url' };
                                        } else if (key === 'social_links') {
                                            newItem = { platform: 'facebook', url: 'https://facebook.com/yourpage' };
                                        } else {
                                            newItem = { title: 'New Item', description: 'Description' };
                                        }
                                    }
                                    if (activeSection === 'navigation_menu') newItem = key === 'groups' ? { name: '', links: [] } : { name: '', href: '' };
                                    updateNestedField(currentPath, [...value, newItem]);
                                }}
                                className="gap-1 text-xs text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white"
                            >
                                <Plus className="h-3.5 w-3.5 mr-1 rtl:mr-0 rtl:ml-1" />
                                {t('Add Item')}
                            </Button>
                        )}
                    </div>

                    {value.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-zinc-200 py-6 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                            {t('No items added yet. Click "+ Add Item" above.')}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {value.map((item: any, index: number) => (
                                <div
                                    key={index}
                                    className="rounded-xl border border-zinc-200/80 bg-zinc-50/40 p-3.5 sm:p-4 dark:border-zinc-800/80 dark:bg-zinc-900/30 shadow-2xs"
                                >
                                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2 mb-3 dark:border-zinc-800">
                                        <div className="flex items-center gap-2">
                                            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-zinc-200/80 text-[10px] font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                                                {index + 1}
                                            </span>
                                            <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                                                {item.name || item.title || item.platform || t('Item #{{number}}', { number: index + 1 })}
                                            </span>
                                        </div>
                                        {(theme === 'heritage' || theme === 'enzo') && (key === 'slides' || activeSection === 'navigation_menu') && (
                                            <div className="ml-auto flex gap-1">
                                                <Button type="button" variant="ghost" size="sm" disabled={index === 0}
                                                    aria-label={t(key === 'slides' ? 'Move slide up' : 'Move menu item up')} onClick={() => moveItem(currentPath, value, index, -1)}>↑</Button>
                                                <Button type="button" variant="ghost" size="sm" disabled={index === value.length - 1}
                                                    aria-label={t(key === 'slides' ? 'Move slide down' : 'Move menu item down')} onClick={() => moveItem(currentPath, value, index, 1)}>↓</Button>
                                            </div>
                                        )}
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 w-7 p-0 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white"
                                            onClick={() => {
                                                const newArray = value.filter((_: any, i: number) => i !== index);
                                                updateNestedField(currentPath, newArray);
                                            }}
                                            title={t('Remove Item')}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    {key === 'social_links' ? (
                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            {Object.entries(item)
                                                .filter(([itemKey]) => itemKey !== 'type' && itemKey !== 'max_items' && !(item.type === 'shop' && itemKey === 'href'))
                                                .map(([itemKey, itemValue]) =>
                                                    renderField(itemKey, itemValue, [...currentPath, index.toString()]),
                                                )}
                                        </div>
                                    ) : (
                                        <div className="grid gap-3">
                                            {Object.entries(item)
                                                .filter(([itemKey]) => itemKey !== 'type' && itemKey !== 'max_items' && !(item.type === 'shop' && itemKey === 'href'))
                                                .map(([itemKey, itemValue]) =>
                                                    renderField(itemKey, itemValue, [...currentPath, index.toString()]),
                                                )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            );
        }

        // 4. Object fields (Nested Groups)
        if (typeof value === 'object' && value !== null) {
            return (
                <div key={fieldId} className="space-y-3 pt-2">
                    <Label className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {formatLabel(key)}
                    </Label>
                    <div className="space-y-4 rounded-xl border border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/20 dark:bg-zinc-900/10 p-4">
                        {Object.entries(value).map(([subKey, subValue]) => renderField(subKey, subValue, currentPath))}
                    </div>
                </div>
            );
        }

        return null;
    };

    const pageActions: any[] = [];

    return (
        <PageTemplate
            title={t('Manage Content - {{storeName}}', { storeName: store.name })}
            description={t('Customize dynamic content, banners, logos, and layout settings')}
            url={`/stores/content/${store.id}`}
            backUrl={route('stores.content.index')}
            actions={pageActions}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('Store Management'), href: route('stores.index') },
                { title: t('Store Content'), href: route('stores.content.index') },
                { title: store.name },
            ]}
        >
            <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-8">
                {/* ── Left Sidebar Navigation Card ── */}
                <div className="w-full lg:w-80 shrink-0 lg:sticky lg:top-6 self-start space-y-3">
                    <Card className="border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm rounded-2xl bg-white dark:bg-zinc-950 p-2.5 sm:p-3">
                        {/* Header & Filter */}
                        <div className="p-2 pb-3 border-b border-zinc-100 dark:border-zinc-800 space-y-2.5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Sliders className="h-4 w-4 text-primary" />
                                    <span className="text-sm font-bold text-zinc-900 dark:text-white">
                                        {t('Theme Sections')}
                                    </span>
                                </div>
                                <BadgeUI className="bg-primary/10 text-primary ring-primary/20">
                                    {sections.length}
                                </BadgeUI>
                            </div>

                            {/* Section search */}
                            {sections.length > 4 && (
                                <div className="relative">
                                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400 rtl:left-auto rtl:right-2.5" />
                                    <Input
                                        value={sectionSearch}
                                        onChange={(e) => setSectionSearch(e.target.value)}
                                        placeholder={t('Filter sections...')}
                                        className="h-8 pl-8 text-xs rtl:pl-3 rtl:pr-8"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Navigation Items List */}
                        <div className="flex lg:flex-col gap-1 sm:gap-1.5 overflow-x-auto lg:overflow-x-visible py-2 scrollbar-none max-h-[calc(100vh-280px)] overflow-y-auto">
                            {filteredSections.map((sectionKey) => {
                                const isActive = activeSection === sectionKey;
                                return (
                                    <button
                                        key={sectionKey}
                                        type="button"
                                        onClick={() => setActiveSection(sectionKey)}
                                        className={cn(
                                            'flex items-center gap-2.5 sm:gap-3 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl transition-all duration-200 text-left rtl:text-right w-full border border-transparent cursor-pointer',
                                            isActive
                                                ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary font-semibold shadow-2xs'
                                                : 'text-gray-500 hover:bg-zinc-50 hover:text-black dark:text-gray-400 dark:hover:bg-zinc-900/40 dark:hover:text-white',
                                        )}
                                    >
                                        <div
                                            className={cn(
                                                'p-2 rounded-lg transition-colors shrink-0',
                                                isActive
                                                    ? 'bg-primary/20 text-primary dark:bg-primary/30 dark:text-primary'
                                                    : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400',
                                            )}
                                        >
                                            {getSectionIcon(sectionKey)}
                                        </div>
                                        <div className="flex flex-col items-start leading-tight min-w-0 flex-1">
                                            <span className="text-sm font-semibold truncate w-full">
                                                {formatLabel(sectionKey)}
                                            </span>
                                            <span
                                                className={cn(
                                                    'text-[10px] font-normal truncate w-full mt-0.5 hidden lg:block',
                                                    isActive
                                                        ? 'text-primary/80 dark:text-primary/90'
                                                        : 'text-zinc-400 dark:text-zinc-500',
                                                )}
                                            >
                                                {getSectionHint(sectionKey)}
                                            </span>
                                        </div>
                                        <ChevronRight
                                            className={cn(
                                                'h-4 w-4 shrink-0 transition-transform rtl:rotate-180',
                                                isActive ? 'text-primary opacity-100' : 'opacity-30',
                                            )}
                                        />
                                    </button>
                                );
                            })}
                        </div>
                    </Card>
                </div>

                {/* ── Right Content Container ── */}
                <div className="flex-1 min-w-0 space-y-4 sm:space-y-6">
                    {/* Active Section Banner */}
                    <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-3.5 sm:p-4 dark:border-zinc-800/50 dark:bg-zinc-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-zinc-200/60 dark:bg-zinc-800/60 text-primary shrink-0">
                                {getSectionIcon(activeSection)}
                            </div>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                                        {formatLabel(activeSection)}
                                    </h3>
                                    <BadgeUI className="bg-primary/10 text-primary ring-primary/20">
                                        {formatThemeName(theme)}
                                    </BadgeUI>
                                </div>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                                    {t('Customizing content for store:')}{' '}
                                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">{store.name}</span>
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            {liveStoreUrl && (
                                <Button asChild variant="outline" size="sm" className="gap-1.5 text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white">
                                    <a
                                        href={liveStoreUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Globe className="h-4 w-4" />
                                        <span className="hidden sm:inline">{t('Visit Store')}</span>
                                        <ExternalLink className="h-3 w-3 opacity-60" />
                                    </a>
                                </Button>
                            )}
                            <Button
                                type="button"
                                size="sm"
                                onClick={handleSubmit}
                                disabled={processing}
                                className="gap-1.5"
                            >
                                <Save className="h-4 w-4" />
                                <span>{processing ? t('Saving...') : t('Save Changes')}</span>
                            </Button>
                        </div>
                    </div>

                    {/* Section Configuration Card */}
                    {data.content[activeSection] ? (
                        <Card className="border border-zinc-200/80 dark:border-zinc-800 shadow-sm rounded-2xl bg-white dark:bg-zinc-950">
                            <CardHeader className="border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/30 p-4 sm:p-6">
                                <CardTitle className="text-base font-bold text-zinc-900 dark:text-white">
                                    {formatLabel(activeSection)} {t('Settings')}
                                </CardTitle>
                                <CardDescription className="text-xs sm:text-sm">
                                    {getSectionHint(activeSection)}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-4 sm:p-6 space-y-5 sm:space-y-6">
                                {hasOccasionCards && activeSection === 'shop_by_occasion' && (
                                    <p className="text-sm text-muted-foreground">
                                        {t('Choose a square photo for each card. Clear a photo to restore its default. Reception uses the original product photo when blank.')}
                                    </p>
                                )}
                                {theme === 'heritage' && activeSection === 'collectors_sale' && <fieldset className="space-y-4">
                                    <legend className="text-sm font-semibold">Collector’s Sale products</legend>
                                    <p className="text-sm text-muted-foreground">Select products independently of Featured. Sale prices apply throughout the store, including cart and checkout. For variant products, this sets the same sale price for every variant. Leave a price blank to remove that product’s discount. Unchecking removes it from this section without changing its price.</p>
                                    <Input aria-label="Search Collector’s Sale products" placeholder="Search products" value={collectorSearch} onChange={event => setCollectorSearch(event.target.value)} />
                                    <p className="text-sm">{data.collector_products.length} products selected</p>
                                    {collectorProducts.filter(product => product.name.toLowerCase().includes(collectorSearch.toLowerCase())).map(product => {
                                        const index = data.collector_products.findIndex(item => item.product_id === product.id);
                                        const selected = index >= 0;
                                        const error = (errors as Record<string, string>)[`collector_products.${index}.sale_price`];
                                        return <div key={product.id} className="rounded-lg border p-3 space-y-3">
                                            <label className="flex items-start gap-3 cursor-pointer">
                                                <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={selected} onChange={event => setData('collector_products', event.target.checked ? [...data.collector_products, {product_id: product.id, sale_price: product.sale_price == null ? '' : String(product.sale_price)}] : data.collector_products.filter(item => item.product_id !== product.id))} />
                                                {product.cover_image && <img className="h-16 w-12 object-cover shrink-0" src={getImageUrl(product.cover_image)} alt="" />}
                                                <span className="min-w-0 text-sm"><span className="font-medium">{product.name}</span><span className="block text-muted-foreground">Regular price: {product.price}{!product.is_active && ' · Unpublished'}</span></span>
                                            </label>
                                            {selected && <div className="space-y-1">
                                                <Label htmlFor={`collector-price-${product.id}`}>Sale price — {product.name}</Label>
                                                <Input id={`collector-price-${product.id}`} type="number" min="0.01" step="0.01" placeholder="No discount" value={data.collector_products[index].sale_price} aria-invalid={!!error} onChange={event => setData('collector_products', data.collector_products.map(item => item.product_id === product.id ? {...item, sale_price: event.target.value} : item))} />
                                                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                                            </div>}
                                        </div>;
                                    })}
                                </fieldset>}
                                {theme === 'heritage' && activeSection === 'homepage_section_order' ? (
                                    <ol className="space-y-2">
                                        {heritageOrder.map((section, index) => (
                                            <li key={section} className="flex items-center gap-2 rounded-lg border px-3 py-2">
                                                <span className="flex-1 text-sm">{formatLabel(section)}</span>
                                                <Button type="button" variant="outline" size="sm" disabled={index === 0}
                                                    aria-label={t('Move {{section}} up', { section: formatLabel(section) })}
                                                    onClick={() => moveItem(['homepage_section_order'], heritageOrder, index, -1)}>↑</Button>
                                                <Button type="button" variant="outline" size="sm" disabled={index === heritageOrder.length - 1}
                                                    aria-label={t('Move {{section}} down', { section: formatLabel(section) })}
                                                    onClick={() => moveItem(['homepage_section_order'], heritageOrder, index, 1)}>↓</Button>
                                            </li>
                                        ))}
                                    </ol>
                                ) : Object.entries(data.content[activeSection]).filter(([key]) => (activeSection !== 'collectors_sale' || key !== 'product_ids') && (activeSection !== 'product_guidance' || key !== 'whatsapp_phone') && (activeSection !== 'stylist_campaign' || key !== 'destination_link')).map(([key, value]) =>
                                    renderField(key, value, [activeSection]),
                                )}
                            </CardContent>
                        </Card>
                    ) : (
                        <Card className="border border-dashed p-10 text-center text-muted-foreground">
                            <Sliders className="mx-auto mb-3 h-10 w-10 opacity-40" />
                            <p className="text-sm font-medium">{t('No fields found for this section.')}</p>
                        </Card>
                    )}
                </div>
            </div>
        </PageTemplate>
    );
}
