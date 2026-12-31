import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    ChevronDown,
    ChevronRight,
    Layers3,
    List,
    Package,
    Search,
    ShieldCheck,
    SlidersHorizontal,
    Store,
} from 'lucide-react';
import { useState } from 'react';
import HeroSlider from './HeroSlider';
import './marketplace.css';
import MarketplaceHome from './MarketplaceHome';

type Seller = { id: number; name: string; slug: string; bio?: string; logo?: string; url: string; currency: string; enquiry_only: boolean };
type Product = {
    id: number;
    name: string;
    image?: string;
    url: string;
    price: string | null;
    sale_price: string | null;
    currency: string;
    in_stock: boolean;
    has_options: boolean;
    enquiry_only: boolean;
    seller: Seller;
};
type Category = { id: number; name: string; slug: string; image?: string; count: number };
export type Props = {
    marketplace: {
        name: string;
        currency: string;
        announcement?: string;
        hero_heading: string;
        hero_description?: string;
        hero_image?: string;
        hero_button: string;
        hero_category?: string;
        hero_slides?: { heading: string; description?: string; image: string; mobile_image?: string; button: string; category?: string }[];
    };
    products: { data: Product[]; total: number; from: number; to: number; links: { url: string | null; label: string; active: boolean }[] };
    sellers: Seller[];
    seller?: Seller;
    categories: Category[];
    filters: Record<string, string>;
    preview?: boolean;
    isHome?: boolean;
    directory?: boolean;
};
const money = (value: string, currency: string) => new Intl.NumberFormat('en-NL', { style: 'currency', currency }).format(Number(value));

function ProductCard({ product: p }: { product: Product }) {
    const sale = !p.enquiry_only && p.sale_price !== null && Number(p.sale_price) < Number(p.price);
    return (
        <article className="mk-product">
            <div className="mk-product-heading">
                <p className="mk-product-seller">{p.seller.name}</p>
                <h3>
                    <Link href={p.url}>{p.name}</Link>
                </h3>
            </div>
            <Link href={p.url} className="mk-product-image" aria-label={`View ${p.name} at ${p.seller.name}`}>
                {p.image && <img src={p.image} alt={p.name} loading="lazy" decoding="async" />}
                {p.enquiry_only ? (
                    <span className="mk-tag">Enquiry only</span>
                ) : sale ? (
                    <span className="mk-tag">{Math.round((1 - Number(p.sale_price) / Number(p.price)) * 100)}% off</span>
                ) : null}
            </Link>
            <div className="mk-product-content">
                <div className="mk-price">
                    {p.enquiry_only ? (
                        <span>Enquire for price</span>
                    ) : (
                        <>
                            <strong>{money(p.sale_price ?? p.price ?? '0', p.currency)}</strong>
                            {sale && <del>{money(p.price!, p.currency)}</del>}
                        </>
                    )}
                </div>
                <p className="mk-product-meta">
                    {p.has_options ? 'Options available' : p.in_stock ? 'Available from this store' : 'Currently out of stock'}
                </p>
                <Link className="mk-product-action" href={p.url}>
                    {p.enquiry_only ? 'Enquire with seller' : 'View in store'}
                    <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
            </div>
        </article>
    );
}

export default function Marketplace({
    marketplace: m,
    products,
    sellers,
    seller,
    categories,
    filters: receivedFilters,
    preview = false,
    isHome = false,
    directory = false,
}: Props) {
    const filters = Array.isArray(receivedFilters) ? {} : receivedFilters;
    const [filtersOpen, setFiltersOpen] = useState(false);
    if (isHome && !directory && !seller) {
        return (
            <MarketplaceHome
                marketplace={m}
                products={products}
                sellers={sellers}
                categories={categories}
                filters={receivedFilters}
                preview={preview}
            />
        );
    }
    const base = preview ? '/admin/marketplace/preview' : '/marketplace';
    const catalogue = preview ? base : '/marketplace/products';
    const storeUrl = (s: Seller) => `${base}/stores/${encodeURIComponent(s.slug)}`;
    const browse = (params: Record<string, string | number | undefined> = {}) => {
        const q = new URLSearchParams();
        for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v));
        return catalogue + (q.size ? '?' + q.toString() : '');
    };
    const title = seller
        ? seller.name
        : directory
          ? 'Independent stores'
          : isHome
            ? 'Discover independent stores'
            : filters.q
              ? `Results for “${filters.q}”`
              : 'Find your next favourite';
    const visibleCategories = categories.filter((c) => c.count > 0);
    const spotlight = products.data.length > 4 ? products.data[0] : null;
    const departmentLinks = () => (
        <nav aria-label="Product departments">
            <Link className="mk-department-feature" href={browse({ sort: 'newest' })}>
                New arrivals
                <ArrowRight size={14} />
            </Link>
            <Link className="mk-department-feature" href={`${base}/stores`}>
                Shop by store
                <Store size={14} />
            </Link>
            {visibleCategories.slice(0, 8).map((c) => (
                <Link key={c.id} href={browse({ category: c.slug })}>
                    <span>{c.name}</span>
                    <ChevronRight size={14} aria-hidden="true" />
                </Link>
            ))}
            <Link className="mk-departments-all" href={browse()}>
                View all products
                <ArrowRight size={14} />
            </Link>
        </nav>
    );
    const customSlides = m.hero_slides?.filter((slide) => slide.image && slide.heading) || [];
    const collectionSlides = visibleCategories
        .filter((c) => c.image)
        .slice(0, 3)
        .map((c) => ({
            heading: c.name,
            description: `Explore ${c.count} products in this collection, directly from independent brands.`,
            image: c.image!,
            button: 'Explore the collection',
            url: browse({ category: c.slug }),
        }));
    const legacyHero =
        m.hero_image && m.hero_image !== '/marketplace-assets/editorial-hero.webp'
            ? [
                  {
                      heading: m.hero_heading,
                      description: m.hero_description,
                      image: m.hero_image,
                      button: m.hero_button,
                      url: browse(m.hero_category ? { category: m.hero_category } : {}),
                  },
              ]
            : [];
    const heroSlides = customSlides.length
        ? customSlides.map((slide) => ({ ...slide, url: browse(slide.category ? { category: slide.category } : {}) }))
        : legacyHero.length
          ? legacyHero
          : collectionSlides.length
            ? collectionSlides
            : products.data
                  .filter((p) => p.image)
                  .slice(0, 3)
                  .map((p) => ({
                      heading: p.name,
                      description: `Discover the collection from ${p.seller.name}.`,
                      image: p.image!,
                      button: 'Discover this product',
                      url: p.url,
                  }));
    const benefits = (
        <section className="mk-benefits" aria-label="The Stoflio approach">
            <div>
                <Store aria-hidden="true" />
                <div>
                    <h3>Independent brands, together</h3>
                    <p>Discover their products in one thoughtfully organised marketplace.</p>
                </div>
            </div>
            <div>
                <Layers3 aria-hidden="true" />
                <div>
                    <h3>Your next collection starts here</h3>
                    <p>Explore the catalogue by category and find a new direction for your store.</p>
                </div>
            </div>
            <div>
                <ShieldCheck aria-hidden="true" />
                <div>
                    <h3>A direct connection</h3>
                    <p>Buy or enquire through each brand’s own storefront.</p>
                </div>
            </div>
        </section>
    );
    const sellerCards = (items: Seller[]) => (
        <div className={`mk-stores-grid ${items.length === 1 ? 'is-single' : ''}`}>
            {items.map((s) => {
                const previewProducts = products.data.filter((p) => p.seller.id === s.id && p.image).slice(0, 3);
                return (
                    <Link className="mk-store" key={s.id} href={storeUrl(s)}>
                        <div className={`mk-store-visual ${previewProducts.length ? '' : 'is-logo'}`}>
                            {previewProducts.length ? (
                                previewProducts.map((p) => <img key={p.id} src={p.image} alt={p.name} loading="lazy" decoding="async" />)
                            ) : s.logo ? (
                                <img src={s.logo} alt={s.name} loading="lazy" />
                            ) : (
                                <Store size={48} aria-hidden="true" />
                            )}
                        </div>
                        <div className="mk-store-body">
                            <span className="mk-eyebrow">{s.enquiry_only ? 'Wholesale & enquiries' : 'Independent brand'}</span>
                            <div className="mk-store-identity">
                                <div className="mk-store-logo">
                                    {s.logo ? <img src={s.logo} alt="" loading="lazy" /> : <Store size={23} aria-hidden="true" />}
                                </div>
                                <h3>{s.name}</h3>
                            </div>
                            <p>{s.bio || 'Explore the collection and connect directly with the brand through its own storefront.'}</p>
                            <span className="mk-store-action">
                                Discover the brand
                                <ArrowUpRight size={17} aria-hidden="true" />
                            </span>
                        </div>
                    </Link>
                );
            })}
        </div>
    );
    return (
        <div className="marketplace">
            <Head title={`${title} · ${m.name}`} />
            <a className="mk-skip" href="#marketplace-content">
                Skip to products
            </a>
            {preview && (
                <div className="mk-preview">
                    Admin preview — not published by opening this page.
                    <Link href="/admin/marketplace">
                        Return to marketplace settings <ArrowRight size={14} />
                    </Link>
                </div>
            )}
            <div className="mk-announcement">
                <div className="mk-container">
                    <span>{m.announcement || `Welcome to ${m.name}`}</span>
                    <div className="mk-utility-links">
                        <Link href={`${base}/stores`}>Store directory</Link>
                        <Link href="/about-stoflio">For businesses</Link>
                        <Link href="/login">Business login</Link>
                    </div>
                </div>
            </div>
            <header className="mk-header">
                <div className="mk-header-main mk-container">
                    <Link className="mk-logo" href={base}>
                        {m.name}
                        <span aria-hidden="true">.</span>
                    </Link>
                    <form className="mk-search" action={catalogue} method="get" role="search">
                        <label className="mk-sr" htmlFor="marketplace-search">
                            Search products
                        </label>
                        <input
                            id="marketplace-search"
                            type="search"
                            name="q"
                            defaultValue={filters.q || ''}
                            placeholder="Search products, brands and collections"
                            maxLength={120}
                        />
                        <label className="mk-sr" htmlFor="marketplace-search-category">
                            Search category
                        </label>
                        <select id="marketplace-search-category" name="category" defaultValue={filters.category || ''}>
                            <option value="">All categories</option>
                            {visibleCategories.map((c) => (
                                <option key={c.id} value={c.slug}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                        <button type="submit" aria-label="Search products">
                            <Search size={22} />
                        </button>
                    </form>
                    <div className="mk-header-links">
                        <a href="/login">Log in</a>
                        <Link className="mk-sell-link" href="/seller/marketplace">
                            Sell on {m.name}
                            <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                    </div>
                </div>
                <nav aria-label="Marketplace navigation" className="mk-nav">
                    <div className="mk-container">
                        <Link className="mk-nav-departments" href={isHome ? '#marketplace-departments' : browse()}>
                            <List size={17} aria-hidden="true" />
                            All departments
                            <ChevronDown size={13} />
                        </Link>
                        <Link href={browse({ sort: 'newest' })}>New arrivals</Link>
                        {visibleCategories.slice(0, 3).map((c) => (
                            <Link key={c.id} href={browse({ category: c.slug })} aria-current={filters.category === c.slug ? 'page' : undefined}>
                                {c.name}
                            </Link>
                        ))}
                        <Link href={`${base}/stores`}>Shop by store</Link>
                        <Link className="mk-nav-wholesale" href={browse({ mode: 'enquire' })}>
                            Wholesale & B2B
                            <ArrowUpRight size={13} aria-hidden="true" />
                        </Link>
                    </div>
                </nav>
            </header>

            <main id="marketplace-content">
                {isHome && (
                    <div className="mk-container mk-home-top">
                        <aside id="marketplace-departments" className="mk-departments">
                            <h2>
                                <List size={17} aria-hidden="true" />
                                Shop by department
                            </h2>
                            {departmentLinks()}
                        </aside>
                        <details className="mk-departments-mobile">
                            <summary>
                                <List size={17} aria-hidden="true" />
                                All departments
                                <ChevronDown size={15} />
                            </summary>
                            {departmentLinks()}
                        </details>
                        <HeroSlider slides={heroSlides} />
                    </div>
                )}

                <div className="mk-container">
                    {isHome && visibleCategories.length > 0 && (
                        <section className="mk-category-section">
                            <div className="mk-section-heading">
                                <div>
                                    <h2>Shop by category</h2>
                                </div>
                                <Link className="mk-text-link" href={browse()}>
                                    Explore all products
                                    <ArrowRight size={17} />
                                </Link>
                            </div>
                            <nav aria-label="Shop by category" className="mk-category-tiles">
                                {visibleCategories.slice(0, 4).map((c) => (
                                    <Link key={c.id} href={browse({ category: c.slug })}>
                                        <div className="mk-category-image">
                                            {c.image ? (
                                                <img src={c.image} alt={c.name} loading="lazy" decoding="async" />
                                            ) : (
                                                <Package size={42} aria-hidden="true" />
                                            )}
                                            <span className="mk-category-arrow">
                                                <ArrowUpRight size={19} aria-hidden="true" />
                                            </span>
                                        </div>
                                        <div className="mk-category-copy">
                                            <span className="mk-category-name">{c.name}</span>
                                            <small>
                                                {c.count} {c.count === 1 ? 'product' : 'products'}
                                            </small>
                                            <span className="mk-category-shop">
                                                Shop collection
                                                <ArrowRight size={13} />
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </nav>
                        </section>
                    )}
                    {seller && (
                        <section className="mk-seller-heading">
                            <div className="mk-seller-brand">
                                <div className="mk-store-logo">{seller.logo ? <img src={seller.logo} alt="" /> : <Store aria-hidden="true" />}</div>
                                <div>
                                    <p className="mk-eyebrow">Independent store</p>
                                    <h1>{seller.name}</h1>
                                    {seller.bio && <p>{seller.bio}</p>}
                                </div>
                            </div>
                            <Link className="mk-button mk-button-dark" href={seller.url}>
                                Visit store
                                <ArrowUpRight size={17} />
                            </Link>
                        </section>
                    )}
                    {directory ? (
                        <section className="mk-directory">
                            <p className="mk-eyebrow">Meet the businesses behind the products</p>
                            <h1>
                                Independent stores.
                                <br />
                                Extraordinary discoveries.
                            </h1>
                            <p className="mk-intro">Explore their collections, discover their stories and shop directly with the seller.</p>
                            {sellers.length ? (
                                sellerCards(sellers)
                            ) : (
                                <div className="mk-empty">
                                    <Store size={35} />
                                    <h2>New stores are on their way</h2>
                                    <p>Check back soon to discover the marketplace.</p>
                                </div>
                            )}
                        </section>
                    ) : (
                        <>
                            <div className="mk-section-heading">
                                <div>
                                    <h2>{isHome ? 'Explore the catalogue' : seller ? 'The collection' : title}</h2>
                                    <p>
                                        {products.total} {products.total === 1 ? 'product' : 'products'}
                                        {seller ? ` from ${seller.name}` : ' from participating stores'}
                                    </p>
                                </div>
                                {isHome ? (
                                    <nav className="mk-product-nav" aria-label="Browse product selections">
                                        <Link href={browse({ sort: 'featured' })}>Featured selection</Link>
                                        <Link href={browse({ sort: 'newest' })}>New arrivals</Link>
                                        <Link href={browse({ mode: 'enquire' })}>Wholesale enquiries</Link>
                                        <Link href={browse()}>
                                            View all
                                            <ArrowRight size={14} />
                                        </Link>
                                    </nav>
                                ) : (
                                    <button
                                        className="mk-filter-toggle"
                                        aria-expanded={filtersOpen}
                                        aria-controls="marketplace-filters"
                                        onClick={() => setFiltersOpen(!filtersOpen)}
                                    >
                                        <SlidersHorizontal size={17} />
                                        Filters
                                    </button>
                                )}
                            </div>

                            {!isHome && (
                                <form
                                    id="marketplace-filters"
                                    className={`mk-filters ${filtersOpen ? 'is-open' : ''}`}
                                    action={seller ? storeUrl(seller) : catalogue}
                                    method="get"
                                >
                                    <input type="hidden" name="q" value={filters.q || ''} />
                                    <label>
                                        Category
                                        <select name="category" defaultValue={filters.category || ''}>
                                            <option value="">All categories</option>
                                            {visibleCategories.map((c) => (
                                                <option key={c.id} value={c.slug}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                    {!seller && (
                                        <label>
                                            Store
                                            <select name="seller" defaultValue={filters.seller || ''}>
                                                <option value="">All stores</option>
                                                {sellers.map((s) => (
                                                    <option key={s.id} value={s.slug}>
                                                        {s.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </label>
                                    )}
                                    <label>
                                        Shopping type
                                        <select name="mode" defaultValue={filters.mode || 'all'}>
                                            <option value="all">All products</option>
                                            <option value="shop">Shop online</option>
                                            <option value="enquire">Enquiry & wholesale</option>
                                        </select>
                                    </label>
                                    <label>
                                        Currency
                                        <select name="currency" defaultValue={filters.currency || ''}>
                                            <option value="">All currencies</option>
                                            {[...new Set(sellers.map((s) => s.currency))].map((c) => (
                                                <option key={c}>{c}</option>
                                            ))}
                                        </select>
                                    </label>
                                    <label>
                                        Min price
                                        <input
                                            type="number"
                                            name="min_price"
                                            min="0"
                                            step="0.01"
                                            defaultValue={filters.min_price || ''}
                                            placeholder="Any"
                                        />
                                    </label>
                                    <label>
                                        Max price
                                        <input
                                            type="number"
                                            name="max_price"
                                            min="0"
                                            step="0.01"
                                            defaultValue={filters.max_price || ''}
                                            placeholder="Any"
                                        />
                                    </label>
                                    <button className="mk-button mk-button-dark" type="submit">
                                        Apply filters
                                    </button>
                                    <Link className="mk-clear" href={seller ? storeUrl(seller) : catalogue}>
                                        Clear
                                    </Link>
                                </form>
                            )}

                            {!isHome && (
                                <div className="mk-results-bar">
                                    <span>
                                        {products.total ? `Showing ${products.from}–${products.to}` : 'No matches'}
                                        {(filters.min_price || filters.max_price || filters.sort?.startsWith('price')) &&
                                            ` · Prices shown in ${filters.currency || m.currency}`}
                                    </span>
                                    <label>
                                        Sort by{' '}
                                        <select
                                            value={filters.sort || 'featured'}
                                            onChange={(e) =>
                                                router.get(
                                                    seller ? storeUrl(seller) : catalogue,
                                                    { ...filters, sort: e.target.value, page: 1 },
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            <option value="featured">Featured</option>
                                            <option value="newest">Newest</option>
                                            <option value="price_asc">Price: low to high</option>
                                            <option value="price_desc">Price: high to low</option>
                                        </select>
                                        <ChevronDown size={13} aria-hidden="true" />
                                    </label>
                                </div>
                            )}
                            {products.data.length ? (
                                <div className={isHome && spotlight ? 'mk-shop-showcase' : undefined}>
                                    {isHome && spotlight && (
                                        <aside className="mk-spotlight">
                                            <div className="mk-spotlight-title">
                                                <span>Product spotlight</span>
                                                <Package size={19} aria-hidden="true" />
                                            </div>
                                            <ProductCard product={spotlight} />
                                        </aside>
                                    )}
                                    <div className="mk-products-grid">
                                        {(isHome ? products.data.slice(spotlight ? 1 : 0, spotlight ? 9 : 8) : products.data).map((p) => (
                                            <ProductCard key={p.id} product={p} />
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="mk-empty">
                                    <Package size={36} aria-hidden="true" />
                                    <h2>{filters.q ? 'No products found' : 'Something good is coming'}</h2>
                                    <p>
                                        {filters.q
                                            ? 'Try a different search or clear your filters.'
                                            : 'Approved products from participating stores will appear here.'}
                                    </p>
                                    {!isHome && (
                                        <Link className="mk-text-link" href={browse()}>
                                            Explore all products
                                            <ArrowRight size={17} />
                                        </Link>
                                    )}
                                </div>
                            )}
                            {!isHome && products.total > 24 && (
                                <nav aria-label="Product pages" className="mk-pagination">
                                    {products.links.map((l, i) =>
                                        l.url ? (
                                            <Link
                                                key={i}
                                                href={l.url}
                                                aria-current={l.active ? 'page' : undefined}
                                                className={l.active ? 'active' : ''}
                                            >
                                                {l.label.replace(/&laquo;|&raquo;/g, '').trim()}
                                            </Link>
                                        ) : (
                                            <span key={i} aria-disabled="true">
                                                {l.label.replace(/&laquo;|&raquo;/g, '').trim()}
                                            </span>
                                        ),
                                    )}
                                </nav>
                            )}
                        </>
                    )}

                    {isHome && products.data.length > 9 && (
                        <section className="mk-more-products">
                            <div className="mk-section-heading">
                                <h2>More to discover</h2>
                                <Link className="mk-text-link" href={browse()}>
                                    Browse all {products.total} products
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                            <div className="mk-product-rail">
                                {products.data.slice(9, 15).map((p) => (
                                    <ProductCard key={p.id} product={p} />
                                ))}
                            </div>
                        </section>
                    )}
                    {isHome && sellers.length > 0 && (
                        <section id="stores" className="mk-store-section">
                            <div className="mk-section-heading">
                                <h2>Shop by store</h2>
                                <Link className="mk-text-link" href={`${base}/stores`}>
                                    Store directory
                                    <ArrowRight size={16} />
                                </Link>
                            </div>
                            {sellerCards(sellers.slice(0, 6))}
                        </section>
                    )}
                    {benefits}
                    {isHome && (
                        <section id="marketplace-questions" className="mk-faq">
                            <div>
                                <p className="mk-eyebrow">A little clarity</p>
                                <h2>
                                    Shopping with Stoflio.
                                    <br />
                                    Your questions, answered.
                                </h2>
                                <p>A simpler way to discover independent businesses and shop directly with them.</p>
                            </div>
                            <div className="mk-faq-list">
                                {[
                                    {
                                        question: 'How do I buy from a brand?',
                                        answer: 'Open a product or brand to visit its own storefront. Choose the available options there, then use that store’s checkout or enquiry form.',
                                    },
                                    {
                                        question: 'Why do some products show “Enquire for price”?',
                                        answer: 'Some brands sell through personal or wholesale enquiries. They choose to keep prices private, so you can contact them through the product enquiry form instead.',
                                    },
                                    {
                                        question: 'Can I combine purchases from different brands?',
                                        answer: 'Each brand has its own cart and checkout. Orders, payments, delivery and returns are handled directly by the store you buy from.',
                                    },
                                    {
                                        question: 'How can my business join the marketplace?',
                                        answer: 'Sign in to your Stoflio business account and open Marketplace. Submit your store profile and the products you would like to publish for administrator review.',
                                    },
                                ].map((item) => (
                                    <details key={item.question}>
                                        <summary>
                                            {item.question}
                                            <ChevronDown size={17} aria-hidden="true" />
                                        </summary>
                                        <p>{item.answer}</p>
                                    </details>
                                ))}
                            </div>
                        </section>
                    )}
                    <section className="mk-seller-cta">
                        <div>
                            <p className="mk-eyebrow">Let’s make room for something new</p>
                            <h2>Bring your store to {m.name}.</h2>
                            <p>Bring your collection to {m.name}. Keep the connection with your customers.</p>
                        </div>
                        <Link className="mk-button mk-button-dark" href="/seller/marketplace">
                            Apply as a brand
                            <ArrowRight size={18} />
                        </Link>
                    </section>
                </div>
            </main>
            <footer className="mk-footer">
                <div className="mk-container">
                    <div>
                        <Link className="mk-logo" href={base}>
                            {m.name}
                            <span>.</span>
                        </Link>
                        <p>
                            A meeting place for independent brands
                            <br />
                            and the people who discover them.
                        </p>
                    </div>
                    <div className="mk-footer-links">
                        <div>
                            <h3>Discover</h3>
                            <Link href={browse()}>All products</Link>
                            <Link href={`${base}/stores`}>Brand directory</Link>
                            <Link href={browse({ mode: 'enquire' })}>Wholesale & enquiries</Link>
                        </div>
                        <div>
                            <h3>For your business</h3>
                            <Link href="/about-stoflio">Explore Stoflio</Link>
                            <Link href="/seller/marketplace">Apply as a brand</Link>
                            <Link href="/login">Business login</Link>
                        </div>
                        <div>
                            <h3>Explore collections</h3>
                            {visibleCategories.slice(0, 3).map((c) => (
                                <Link href={browse({ category: c.slug })} key={c.id}>
                                    {c.name}
                                </Link>
                            ))}
                            <Link href={`${base}#marketplace-questions`}>How it works</Link>
                        </div>
                    </div>
                    <div className="mk-footer-note">
                        <span>
                            © {new Date().getFullYear()} {m.name}. Independent business, connected.
                        </span>
                        <span>Orders and enquiries go directly to each brand.</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
