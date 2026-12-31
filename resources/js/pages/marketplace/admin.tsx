import { PageTemplate } from '@/components/page-template';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Eye, Layers, Package, Plus, Settings2, Store, Trash2 } from 'lucide-react';

const input = 'w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-10';
function Errors({ errors }: { errors: Record<string, string> }) {
    return Object.keys(errors).length ? (
        <div role="alert" className="border-destructive/30 bg-destructive/5 text-destructive rounded-md border p-3 text-sm">
            {Object.values(errors).map((v, i) => (
                <p key={i}>{v}</p>
            ))}
        </div>
    ) : null;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <label className="grid gap-2 text-sm font-medium">
            {label}
            {children}
        </label>
    );
}
function Pages({ links }: any) {
    return (
        <nav aria-label="Management pages" className="flex flex-wrap gap-2 pt-4">
            {links
                .filter((l: any) => l.url)
                .map((l: any, i: number) => (
                    <Button asChild key={i} variant={l.active ? 'default' : 'outline'} size="sm">
                        <Link href={l.url}>{l.label.replace(/&laquo;|&raquo;/g, '').trim()}</Link>
                    </Button>
                ))}
        </nav>
    );
}

function MarketplaceSettings({ settings, categories }: any) {
    const f = useForm({
        enabled: !!settings.enabled,
        replace_homepage: !!settings.replace_homepage,
        require_product_approval: settings.require_product_approval !== false,
        name: settings.name || 'Stoflio',
        currency: settings.currency || 'EUR',
        announcement: settings.announcement || '',
        hero_heading: settings.hero_heading || '',
        hero_description: settings.hero_description || '',
        hero_image: settings.hero_image || '',
        hero_button: settings.hero_button || 'Explore the marketplace',
        hero_category: settings.hero_category || '',
        hero_slides: (settings.hero_slides || []) as {
            heading: string;
            description: string;
            image: string;
            mobile_image: string;
            button: string;
            category: string;
        }[],
    });
    return (
        <form
            className="space-y-6"
            onSubmit={(e) => {
                e.preventDefault();
                f.post('/admin/marketplace/settings', { preserveScroll: true });
            }}
        >
            <Errors errors={f.errors} />
            <div className="bg-muted/30 space-y-4 rounded-lg border p-5">
                {(
                    [
                        ['enabled', 'Enable marketplace', 'Make approved stores and products available at /marketplace.'],
                        [
                            'replace_homepage',
                            'Use marketplace as the main homepage',
                            'Show the shopping marketplace at the main Stoflio address. The business website remains at /about-stoflio.',
                        ],
                        [
                            'require_product_approval',
                            'Review products before publishing',
                            'New submissions and product content changes require administrator approval.',
                        ],
                    ] as const
                ).map(([key, label, description]) => (
                    <label key={key} className="flex cursor-pointer items-start gap-3">
                        <input
                            type="checkbox"
                            className="accent-primary mt-1 size-4"
                            checked={f.data[key]}
                            onChange={(e) => f.setData(key, e.target.checked)}
                        />
                        <span>
                            <span className="block text-sm font-medium">{label}</span>
                            <span className="text-muted-foreground text-xs">{description}</span>
                        </span>
                    </label>
                ))}
            </div>
            <div className="grid gap-5 md:grid-cols-2">
                <Field label="Marketplace name">
                    <input className={input} maxLength={80} value={f.data.name} onChange={(e) => f.setData('name', e.target.value)} required />
                </Field>
                <Field label="Default currency for price filters">
                    <input
                        className={input}
                        maxLength={3}
                        value={f.data.currency}
                        onChange={(e) => f.setData('currency', e.target.value.toUpperCase())}
                        required
                    />
                </Field>
                <Field label="Announcement">
                    <input
                        className={input}
                        maxLength={200}
                        value={f.data.announcement}
                        onChange={(e) => f.setData('announcement', e.target.value)}
                    />
                </Field>
                <Field label="Hero heading">
                    <input
                        className={input}
                        maxLength={140}
                        value={f.data.hero_heading}
                        onChange={(e) => f.setData('hero_heading', e.target.value)}
                        required
                    />
                </Field>
                <Field label="Hero description">
                    <textarea
                        className={input}
                        rows={3}
                        maxLength={500}
                        value={f.data.hero_description}
                        onChange={(e) => f.setData('hero_description', e.target.value)}
                    />
                </Field>
                <Field label="Hero image URL or media path">
                    <input className={input} value={f.data.hero_image} onChange={(e) => f.setData('hero_image', e.target.value)} />
                    <span className="text-muted-foreground text-xs font-normal">
                        Use an image from your media library, a public path or an HTTPS URL.
                    </span>
                </Field>
                <Field label="Hero button text">
                    <input
                        className={input}
                        maxLength={60}
                        value={f.data.hero_button}
                        onChange={(e) => f.setData('hero_button', e.target.value)}
                        required
                    />
                </Field>
                <Field label="Hero destination">
                    <select className={input} value={f.data.hero_category} onChange={(e) => f.setData('hero_category', e.target.value)}>
                        <option value="">All marketplace products</option>
                        {categories
                            .filter((c: any) => c.is_active)
                            .map((c: any) => (
                                <option key={c.id} value={c.slug}>
                                    {c.name}
                                </option>
                            ))}
                    </select>
                </Field>
            </div>
            <section className="space-y-4 rounded-lg border p-5" aria-labelledby="marketplace-slides-title">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 id="marketplace-slides-title" className="font-semibold">
                            Hero slideshow
                        </h2>
                        <p className="text-muted-foreground mt-1 text-xs">
                            Add up to 12 slides. The order below is the order shown on the homepage. Without custom slides, real collections supply
                            the slideshow.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={f.data.hero_slides.length >= 12}
                        onClick={() =>
                            f.setData('hero_slides', [
                                ...f.data.hero_slides,
                                { heading: '', description: '', image: '', mobile_image: '', button: 'Explore the collection', category: '' },
                            ])
                        }
                    >
                        <Plus size={15} />
                        Add slide
                    </Button>
                </div>
                {f.data.hero_slides.map((slide, index) => {
                    const update = (key: keyof typeof slide, value: string) =>
                        f.setData(
                            'hero_slides',
                            f.data.hero_slides.map((s, i) => (i === index ? { ...s, [key]: value } : s)),
                        );
                    const move = (offset: number) => {
                        const slides = [...f.data.hero_slides];
                        [slides[index], slides[index + offset]] = [slides[index + offset], slides[index]];
                        f.setData('hero_slides', slides);
                    };
                    return (
                        <div key={index} className="bg-muted/20 space-y-4 rounded-md border p-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="text-sm font-medium">Slide {index + 1}</h3>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={index === 0}
                                        aria-label={`Move slide ${index + 1} up`}
                                        onClick={() => move(-1)}
                                    >
                                        <ArrowUp size={15} />
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        disabled={index === f.data.hero_slides.length - 1}
                                        aria-label={`Move slide ${index + 1} down`}
                                        onClick={() => move(1)}
                                    >
                                        <ArrowDown size={15} />
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        aria-label={`Remove slide ${index + 1}`}
                                        onClick={() =>
                                            f.setData(
                                                'hero_slides',
                                                f.data.hero_slides.filter((_, i) => i !== index),
                                            )
                                        }
                                    >
                                        <Trash2 size={15} />
                                    </Button>
                                </div>
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <Field label="Slide heading">
                                    <input
                                        className={input}
                                        maxLength={140}
                                        value={slide.heading}
                                        onChange={(e) => update('heading', e.target.value)}
                                        required
                                    />
                                </Field>
                                <Field label="Desktop image URL or media path">
                                    <input className={input} value={slide.image} onChange={(e) => update('image', e.target.value)} required />
                                </Field>
                                <Field label="Description">
                                    <textarea
                                        className={input}
                                        rows={2}
                                        maxLength={500}
                                        value={slide.description || ''}
                                        onChange={(e) => update('description', e.target.value)}
                                    />
                                </Field>
                                <Field label="Mobile image (optional)">
                                    <input
                                        className={input}
                                        value={slide.mobile_image || ''}
                                        onChange={(e) => update('mobile_image', e.target.value)}
                                    />
                                </Field>
                                <Field label="Button text">
                                    <input
                                        className={input}
                                        maxLength={60}
                                        value={slide.button}
                                        onChange={(e) => update('button', e.target.value)}
                                        required
                                    />
                                </Field>
                                <Field label="Button destination">
                                    <select className={input} value={slide.category || ''} onChange={(e) => update('category', e.target.value)}>
                                        <option value="">All marketplace products</option>
                                        {categories
                                            .filter((c: any) => c.is_active)
                                            .map((c: any) => (
                                                <option value={c.slug} key={c.id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                    </select>
                                </Field>
                            </div>
                        </div>
                    );
                })}
            </section>
            <div className="flex items-center gap-4">
                <Button disabled={f.processing}>Save settings</Button>
                <p className="text-muted-foreground text-xs">Checkout and payments stay with each seller.</p>
            </div>
        </form>
    );
}

function SellerReview({ seller }: any) {
    const f = useForm({ status: seller.status, review_note: seller.review_note || '' });
    return (
        <div className="grid gap-4 rounded-lg border p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div>
                <h3 className="font-semibold">{seller.store?.name || 'Unavailable store'}</h3>
                <p className="text-muted-foreground mt-1 text-xs">/{seller.store?.slug}</p>
                <Badge variant="outline" className="mt-3">
                    {seller.status}
                </Badge>
                {seller.bio && <p className="text-muted-foreground mt-3 text-sm">{seller.bio}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.post(`/admin/marketplace/sellers/${seller.id}/products`, {}, { preserveScroll: true })}
                    >
                        Queue active products
                    </Button>
                    <Button asChild variant="ghost" size="sm">
                        <a href={`/admin/marketplace/preview/stores/${seller.store?.slug}`} target="_blank" rel="noreferrer">
                            Preview store
                        </a>
                    </Button>
                </div>
            </div>
            <form
                className="grid gap-3"
                onSubmit={(e) => {
                    e.preventDefault();
                    f.post(`/admin/marketplace/sellers/${seller.id}`, { preserveScroll: true });
                }}
            >
                <Errors errors={f.errors} />
                <Field label="Participation status">
                    <select className={input} value={f.data.status} onChange={(e) => f.setData('status', e.target.value)}>
                        {['pending', 'approved', 'rejected', 'suspended'].map((s) => (
                            <option key={s}>{s}</option>
                        ))}
                    </select>
                </Field>
                <Field label="Review note">
                    <input className={input} maxLength={1000} value={f.data.review_note} onChange={(e) => f.setData('review_note', e.target.value)} />
                </Field>
                <Button className="w-fit" disabled={f.processing}>
                    Update seller
                </Button>
            </form>
        </div>
    );
}
function ListingReview({ listing, categories }: any) {
    const f = useForm({
        status: listing.status,
        category_id: listing.category_id || '',
        is_featured: !!listing.is_featured,
        review_note: listing.review_note || '',
    });
    return (
        <div className="rounded-lg border p-4">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="text-sm font-semibold">{listing.product?.name || 'Unavailable product'}</h3>
                    <p className="text-muted-foreground mt-1 text-xs">{listing.seller?.store?.name}</p>
                </div>
                <Badge variant="outline">{listing.status}</Badge>
            </div>
            <form
                className="grid gap-3"
                onSubmit={(e) => {
                    e.preventDefault();
                    f.post(`/admin/marketplace/listings/${listing.id}`, { preserveScroll: true });
                }}
            >
                <Errors errors={f.errors} />
                <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Publication status">
                        <select className={input} value={f.data.status} onChange={(e) => f.setData('status', e.target.value)}>
                            {['draft', 'pending', 'approved', 'rejected'].map((s) => (
                                <option key={s} value={s} disabled={s === 'draft'}>
                                    {s}
                                </option>
                            ))}
                        </select>
                    </Field>
                    <Field label="Marketplace category">
                        <select className={input} value={f.data.category_id} onChange={(e) => f.setData('category_id', e.target.value)}>
                            <option value="">Uncategorised</option>
                            {categories.map((c: any) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                    {!c.is_active ? ' (inactive)' : ''}
                                </option>
                            ))}
                        </select>
                    </Field>
                </div>
                <Field label="Review note">
                    <input className={input} maxLength={1000} value={f.data.review_note} onChange={(e) => f.setData('review_note', e.target.value)} />
                </Field>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={f.data.is_featured} onChange={(e) => f.setData('is_featured', e.target.checked)} />
                        Feature this product
                    </label>
                    <Button disabled={f.processing} size="sm">
                        Save review
                    </Button>
                </div>
            </form>
        </div>
    );
}
function CategoryForm({ category = {} }: any) {
    const f = useForm({
        name: category.name || '',
        slug: category.slug || '',
        image: category.image || '',
        position: category.position || 0,
        is_active: category.is_active !== false,
    });
    return (
        <form
            className="grid gap-3 rounded-lg border p-4"
            onSubmit={(e) => {
                e.preventDefault();
                f.post('/admin/marketplace/categories' + (category.id ? '/' + category.id : ''), {
                    preserveScroll: true,
                    onSuccess: () => {
                        if (!category.id) f.reset();
                    },
                });
            }}
        >
            <h3 className="text-sm font-semibold">{category.id ? category.name : 'New category'}</h3>
            <Errors errors={f.errors} />
            <Field label="Name">
                <input
                    className={input}
                    required
                    maxLength={100}
                    value={f.data.name}
                    onChange={(e) =>
                        f.setData((data) => ({
                            ...data,
                            name: e.target.value,
                            ...(!category.id
                                ? {
                                      slug: e.target.value
                                          .toLowerCase()
                                          .replace(/[^a-z0-9]+/g, '-')
                                          .replace(/^-|-$/g, ''),
                                  }
                                : {}),
                        }))
                    }
                />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
                <Field label="URL slug">
                    <input className={input} required value={f.data.slug} onChange={(e) => f.setData('slug', e.target.value)} />
                </Field>
                <Field label="Display order">
                    <input
                        className={input}
                        type="number"
                        min="0"
                        max="9999"
                        value={f.data.position}
                        onChange={(e) => f.setData('position', Number(e.target.value))}
                    />
                </Field>
            </div>
            <Field label="Category image path">
                <input className={input} value={f.data.image} onChange={(e) => f.setData('image', e.target.value)} />
            </Field>
            <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={f.data.is_active} onChange={(e) => f.setData('is_active', e.target.checked)} />
                Visible category
            </label>
            <Button disabled={f.processing} className="w-fit">
                Save category
            </Button>
        </form>
    );
}

export default function MarketplaceAdmin({ settings, sellers, listings, categories, stores, tab = 'settings' }: any) {
    const enroll = useForm({ store_id: '', status: 'pending' });
    const tabs = [
        ['settings', 'Settings', Settings2],
        ['sellers', 'Stores', Store],
        ['products', 'Products', Package],
        ['categories', 'Categories', Layers],
    ] as const;
    return (
        <PageTemplate
            title="Marketplace add-on"
            description="Publish a shared shopping destination. Every store keeps its own checkout and orders."
            url="/admin/marketplace"
            noPadding
        >
            <div className="space-y-5">
                <div className="bg-card flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5">
                    <div className="flex items-center gap-3">
                        <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-lg">
                            <Store size={23} />
                        </span>
                        <div>
                            <h2 className="font-semibold">{settings.name || 'Stoflio'} Marketplace</h2>
                            <div className="mt-1 flex flex-wrap gap-2">
                                <Badge variant={settings.enabled ? 'success' : 'secondary'}>{settings.enabled ? 'Enabled' : 'Disabled'}</Badge>
                                <span className="text-muted-foreground text-xs">Independent seller checkout</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" asChild>
                            <a href="/admin/marketplace/preview" target="_blank" rel="noreferrer">
                                <Eye size={16} />
                                Preview marketplace
                            </a>
                        </Button>
                        {settings.enabled && (
                            <Button asChild>
                                <a href="/marketplace" target="_blank" rel="noreferrer">
                                    Open marketplace
                                </a>
                            </Button>
                        )}
                    </div>
                </div>
                <nav className="flex flex-wrap gap-2" aria-label="Marketplace management">
                    {tabs.map(([key, label, Icon]) => (
                        <Button key={key} asChild variant={tab === key ? 'default' : 'outline'}>
                            <Link href={`/admin/marketplace?tab=${key}`}>
                                <Icon size={15} />
                                {label}
                            </Link>
                        </Button>
                    ))}
                </nav>
                <section className="bg-card rounded-xl border p-5 sm:p-7">
                    {tab === 'settings' && <MarketplaceSettings settings={settings} categories={categories} />}
                    {tab === 'sellers' && (
                        <div className="space-y-5">
                            <div>
                                <h2 className="font-semibold">Participating stores</h2>
                                <p className="text-muted-foreground mt-1 text-sm">
                                    Approve a store, queue its products, then review the product listings. Suspended stores disappear immediately.
                                </p>
                            </div>
                            <form
                                className="bg-muted/30 flex flex-wrap items-end gap-3 rounded-lg p-4"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    enroll.post('/admin/marketplace/sellers', { preserveScroll: true });
                                }}
                            >
                                <Field label="Add an existing company store">
                                    <select
                                        className={input}
                                        required
                                        value={enroll.data.store_id}
                                        onChange={(e) => enroll.setData('store_id', e.target.value)}
                                    >
                                        <option value="">Choose a store</option>
                                        {stores.map((s: any) => (
                                            <option key={s.id} value={s.id}>
                                                {s.name}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                                <Field label="Initial status">
                                    <select className={input} value={enroll.data.status} onChange={(e) => enroll.setData('status', e.target.value)}>
                                        <option value="pending">Pending review</option>
                                        <option value="approved">Approved</option>
                                    </select>
                                </Field>
                                <Button disabled={enroll.processing}>
                                    <Plus size={15} />
                                    Add store
                                </Button>
                                <Errors errors={enroll.errors} />
                            </form>
                            {sellers.data.map((seller: any) => (
                                <SellerReview key={seller.id} seller={seller} />
                            ))}
                            {!sellers.data.length && (
                                <p className="text-muted-foreground py-6 text-sm">
                                    No participating stores yet. Add a store above or enable the module for seller applications.
                                </p>
                            )}
                            <Pages links={sellers.links} />
                        </div>
                    )}
                    {tab === 'products' && (
                        <div className="space-y-5">
                            <div>
                                <h2 className="font-semibold">Product moderation</h2>
                                <p className="text-muted-foreground mt-1 text-sm">
                                    Only approved products from approved, active stores are shown. Price-hidden products remain enquiry-only.
                                </p>
                            </div>
                            <div className="grid gap-4 lg:grid-cols-2">
                                {listings.data.map((listing: any) => (
                                    <ListingReview key={listing.id} listing={listing} categories={categories} />
                                ))}
                            </div>
                            {!listings.data.length && (
                                <p className="text-muted-foreground py-6 text-sm">
                                    No product submissions yet. Queue products from the Stores tab or ask the seller to submit them.
                                </p>
                            )}
                            <Pages links={listings.links} />
                        </div>
                    )}
                    {tab === 'categories' && (
                        <div className="grid gap-5 lg:grid-cols-2">
                            <CategoryForm />
                            {categories.map((category: any) => (
                                <CategoryForm key={category.id} category={category} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </PageTemplate>
    );
}
