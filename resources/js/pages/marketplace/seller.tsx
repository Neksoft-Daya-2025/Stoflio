import { PageTemplate } from '@/components/page-template';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link, router, useForm } from '@inertiajs/react';
import { ArrowUpRight, Send, Store } from 'lucide-react';

export default function MarketplaceSeller({ available, store, membership, products, listings, categories }: any) {
    const profile = useForm({ bio: membership?.bio || '' });
    const selection = useForm({ product_ids: [] as number[], category_id: '' });
    const statuses = new Map<number, any>(listings.map((l: any) => [l.product_id, l]));
    const canSubmit = available && ['pending', 'approved'].includes(membership?.status);
    const errors = (values: Record<string, string>) => (
        <div role="alert" className="text-destructive space-y-1 text-sm">
            {Object.values(values).map((v, i) => (
                <p key={i}>{v}</p>
            ))}
        </div>
    );
    return (
        <PageTemplate
            title="Marketplace"
            description="Reach new shoppers while keeping your own storefront and checkout."
            url="/seller/marketplace"
            noPadding
        >
            <div className="space-y-5">
                <section className="bg-card flex flex-wrap items-center justify-between gap-4 rounded-xl border p-6">
                    <div className="flex items-center gap-4">
                        <span className="bg-primary/10 text-primary grid size-12 place-items-center rounded-lg">
                            <Store size={25} />
                        </span>
                        <div>
                            <h2 className="font-semibold">{store.name}</h2>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                <Badge variant={membership?.status === 'approved' ? 'success' : 'secondary'}>
                                    {membership?.status || 'Not enrolled'}
                                </Badge>
                                {!available && <span className="text-muted-foreground text-xs">The platform marketplace is not enabled yet.</span>}
                            </div>
                        </div>
                    </div>
                    <Button asChild variant="outline">
                        <a href={`/${store.slug}`} target="_blank" rel="noreferrer">
                            Open your store
                            <ArrowUpRight size={15} />
                        </a>
                    </Button>
                </section>
                {membership?.review_note && <p className="bg-muted/30 rounded-lg border p-4 text-sm">Administrator note: {membership.review_note}</p>}
                <form
                    className="bg-card grid gap-4 rounded-xl border p-6"
                    onSubmit={(e) => {
                        e.preventDefault();
                        profile.post('/seller/marketplace/apply', { preserveScroll: true });
                    }}
                >
                    <div>
                        <h2 className="font-semibold">Your marketplace store profile</h2>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Shoppers discover your products here, then visit your store to buy or enquire. Prices, stock, colours and sizes stay
                            managed in your existing catalogue.
                        </p>
                    </div>
                    <label className="grid gap-2 text-sm font-medium">
                        About your business
                        <textarea
                            className="bg-background w-full rounded-md border px-3 py-2 text-sm"
                            rows={3}
                            maxLength={500}
                            value={profile.data.bio}
                            onChange={(e) => profile.setData('bio', e.target.value)}
                        />
                    </label>
                    {errors(profile.errors)}
                    <Button className="w-fit" disabled={!available || membership?.status === 'suspended' || profile.processing}>
                        <Send size={15} />
                        {membership?.status === 'approved' ? 'Save profile' : 'Request participation'}
                    </Button>
                </form>
                <section className="bg-card rounded-xl border p-5 sm:p-6">
                    <div className="mb-5">
                        <h2 className="font-semibold">Products for the marketplace</h2>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Select active products with images. Marketplace approval is separate from publishing products in your own store.
                        </p>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            selection.post('/seller/marketplace/listings', {
                                preserveScroll: true,
                                onSuccess: () => selection.setData('product_ids', []),
                            });
                        }}
                    >
                        <div className="mb-4 flex flex-wrap items-end gap-3">
                            <label className="grid gap-2 text-sm font-medium">
                                Marketplace category
                                <select
                                    className="bg-background min-h-10 rounded-md border px-3 py-2 text-sm"
                                    value={selection.data.category_id}
                                    onChange={(e) => selection.setData('category_id', e.target.value)}
                                >
                                    <option value="">Uncategorised</option>
                                    {categories.map((c: any) => (
                                        <option key={c.id} value={c.id}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <Button disabled={!canSubmit || !selection.data.product_ids.length || selection.processing}>
                                Submit {selection.data.product_ids.length || ''} products
                            </Button>
                        </div>
                        {errors(selection.errors)}
                        <div className="divide-y rounded-lg border">
                            {products.data.map((p: any) => {
                                const listing = statuses.get(p.id);
                                return (
                                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
                                        <label className="flex min-w-0 flex-1 items-center gap-3 text-sm">
                                            <input
                                                type="checkbox"
                                                className="size-4"
                                                disabled={!canSubmit || !p.is_active || !p.cover_image}
                                                checked={selection.data.product_ids.includes(p.id)}
                                                onChange={(e) =>
                                                    selection.setData(
                                                        'product_ids',
                                                        e.target.checked
                                                            ? [...selection.data.product_ids, p.id]
                                                            : selection.data.product_ids.filter((id) => id !== p.id),
                                                    )
                                                }
                                            />
                                            <span>
                                                {p.name}
                                                {!p.is_active && <span className="text-muted-foreground block text-xs">Inactive in your store</span>}
                                            </span>
                                        </label>
                                        <Badge variant={listing?.status === 'approved' ? 'success' : 'outline'}>
                                            {listing?.status || 'Not submitted'}
                                        </Badge>
                                        <a className="text-xs underline" href={`/${store.slug}/product/${p.id}`} target="_blank" rel="noreferrer">
                                            View product
                                        </a>
                                        {listing?.status === 'approved' && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={() =>
                                                    router.post(`/seller/marketplace/listings/${listing.id}/withdraw`, {}, { preserveScroll: true })
                                                }
                                            >
                                                Withdraw
                                            </Button>
                                        )}
                                        {listing?.review_note && (
                                            <p className="text-muted-foreground basis-full text-xs">Review: {listing.review_note}</p>
                                        )}
                                    </div>
                                );
                            })}
                            {!products.data.length && (
                                <p className="text-muted-foreground p-6 text-sm">Add products to your store before submitting them.</p>
                            )}
                        </div>
                    </form>
                    <nav aria-label="Seller product pages" className="mt-4 flex flex-wrap gap-2">
                        {products.links
                            .filter((l: any) => l.url)
                            .map((l: any, i: number) => (
                                <Button asChild size="sm" variant={l.active ? 'default' : 'outline'} key={i}>
                                    <Link href={l.url}>{l.label.replace(/&laquo;|&raquo;/g, '').trim()}</Link>
                                </Button>
                            ))}
                    </nav>
                </section>
            </div>
        </PageTemplate>
    );
}
