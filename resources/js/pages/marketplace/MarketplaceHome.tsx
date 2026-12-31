import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ChevronDown, ClipboardList, Menu, Store, Users } from 'lucide-react';
import './home.css';
import dimensions from './asset-dimensions.json';
import type { Props } from './index';
import type { ComponentProps } from 'react';

const assetRoot = '/marketplace-assets/stoflio-hd/';
function HomeButton({ className = '', ...props }: ComponentProps<typeof Link>) {
    return <Link {...props} className={['sf-button', className].filter(Boolean).join(' ')} />;
}

function AssetImage({ asset, label, className = '', priority = false }: { asset: string; label: string; className?: string; priority?: boolean }) {
    const [width, height] = (dimensions as Record<string, number[]>)[asset];
    const vector = asset === 'signup-laptop' || asset === 'erp-dashboard';
    return <img className={`sf-art ${className}`} src={`${assetRoot}${asset}.${vector ? 'svg' : 'webp'}`} alt={label} width={width} height={height} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />;
}
const categories: { name: string; asset: string }[] = [
    { name: 'Home & Living', asset: 'category-home' },
    { name: 'Tableware & Dining', asset: 'category-dining' },
    { name: 'Candles & Fragrance', asset: 'category-candles' },
    { name: 'Textiles & Soft Goods', asset: 'category-textiles' },
    { name: 'Bath & Body', asset: 'category-bath' },
    { name: 'Stationery & Office', asset: 'category-stationery' },
    { name: 'Jewelry & Accessories', asset: 'category-jewelry' },
    { name: 'Bags & Travel', asset: 'category-bags' },
];
const brands: { name: string; description: string; asset: string; href?: string }[] = [
    { name: 'Vicky Fashion', description: 'Explore the latest fashion collection, directly from Vicky Fashion.', asset: 'brand-vicky', href: '/vicky-fashion' },
    { name: 'Bobby Suthar', description: 'Discover the Bobby Suthar collection and shop the brand.', asset: 'brand-bobby', href: '/bobby-suthars-store' },
    { name: 'Linden Goods', description: 'Thoughtful objects for home and work.', asset: 'brand-linden' },
];
const featured: { name: string; brand: string; asset: string }[] = [
    { name: 'Speckled Mug', brand: 'Hearth & Grain', asset: 'product-mug' },
    { name: 'Amber Candle', brand: 'Willow Field', asset: 'product-candle' },
    { name: 'Woven Throw', brand: 'Linden Goods', asset: 'product-throw' },
    { name: 'Hoop Earrings', brand: 'Moss Studio', asset: 'product-earrings' },
    { name: 'Hand Wash', brand: 'Cedar Apothecary', asset: 'product-wash' },
    { name: 'Linen Notebook', brand: 'Paper & Pine', asset: 'product-notebook' },
];
export default function MarketplaceHome({ marketplace, categories: liveCategories, preview }: Props) {
    const base = preview ? '/admin/marketplace/preview' : '/marketplace';
    const catalogue = preview ? base : '/marketplace/products';
    const join = '/register';
    const seller = '/seller/marketplace';
    const erp = '/about-stoflio';
    const categoryHref = (name: string) => {
        const found = liveCategories.find((c) => c.name.toLowerCase() === name.toLowerCase());
        return found ? `${catalogue}?category=${encodeURIComponent(found.slug)}` : `${catalogue}?q=${encodeURIComponent(name)}`;
    };
    const faqs = [
        [
            'How do I join Stoflio?',
            'Create an account to get started. Business owners can set up their store and apply to the marketplace; buyers can explore the marketplace and connect directly with independent brands.',
        ],
        [
            'What do I need to start buying?',
            'Explore the marketplace, choose a product and follow the seller’s buying or enquiry process. For wholesale orders, the seller will confirm business requirements, prices and quantities.',
        ],
        [
            'How do I sell my products on the marketplace?',
            'Create your business account, add your business details and products, then apply from your marketplace seller dashboard.',
        ],
        [
            'What can I do with Stoflio ERP?',
            'Manage your products, inventory, orders and customer relationships from your business workspace. Explore ERP to learn more about the available tools.',
        ],
        [
            'Is there a cost to join?',
            'You can browse the marketplace without an account. Visit the business plans page for current store subscription options and contact the seller for product pricing.',
        ],
    ];
    return (
        <div className="sf-home">
            <Head title={`${marketplace.name || 'STOFLIO'} · Your next wholesale connection`} />
            <a className="sf-skip" href="#sf-content">
                Skip to content
            </a>
            {preview && (
                <div className="sf-preview">
                    Admin preview <Link href="/admin/marketplace">Return to settings</Link>
                </div>
            )}
            <header className="sf-header">
                <div className="sf-header-inner">
                    <Link className="sf-logo" href={preview ? base : '/'}>
                        <img src="/images/logos/stoflio-logo.svg" alt="STOFLIO" width="527" height="128" />
                    </Link>
                    <nav className="sf-primary" aria-label="Main navigation">
                        <Link href={catalogue}>Marketplace</Link>
                        <a href="#how-to-join">How to join</a>
                        <a href="#erp">ERP</a>
                    </nav>
                    <nav className="sf-account" aria-label="Account">
                        <Link href="/login">Log in</Link>
                        <HomeButton href={join}>
                            Create account
                        </HomeButton>
                    </nav>
                    <details className="sf-mobile-menu">
                        <summary aria-label="Open navigation">
                            <Menu />
                        </summary>
                        <nav>
                            <Link href={catalogue}>Marketplace</Link>
                            <a href="#how-to-join">How to join</a>
                            <a href="#erp">ERP</a>
                            <Link href="/login">Log in</Link>
                        </nav>
                    </details>
                </div>
            </header>
            <main id="sf-content">
                <section className="sf-hero">
                    <AssetImage
                        className="sf-hero-photo"
                        asset="hero" priority
                        label="An independent maker carefully packing a wholesale order in her studio"
                    />
                    <div className="sf-hero-panel" />
                    <div className="sf-hero-copy">
                        <h1>
                            Your next wholesale
                            <br />
                            connection starts here
                        </h1>
                        <p>
                            Discover independent brands or bring{' '}
                            <br />
                            your products to new retailers.
                        </p>
                        <div className="sf-actions">
                            <HomeButton href={join}>
                                Create an account
                            </HomeButton>
                            <HomeButton className="sf-outline" href={catalogue}>
                                Explore marketplace
                            </HomeButton>
                        </div>
                    </div>
                </section>
                <section className="sf-join" id="how-to-join">
                    <div className="sf-join-copy">
                        <h2>Getting started is simple</h2>
                        <p className="sf-lead">
                            Join in a few steps and get access to a wholesale
                            <br className="sf-wide" /> network of independent brands and retailers.
                        </p>
                        <div className="sf-steps">
                            {[
                                {
                                    Icon: Users,
                                    title: 'Choose your role',
                                    text: 'Join as a buyer to discover brands or as a seller to reach new retailers.',
                                },
                                {
                                    Icon: ClipboardList,
                                    title: 'Add your business details',
                                    text: 'Tell us about your business so we can set up your account and the right tools.',
                                },
                                {
                                    Icon: Store,
                                    title: 'Start browsing or prepare your shop',
                                    text: 'Buyers can explore the marketplace right away. Sellers can complete their shop and get ready to go live.',
                                },
                            ].map(({ Icon, title, text }, i) => (
                                <div className="sf-step" key={title}>
                                    <span className="sf-step-number">{i + 1}</span>
                                    <Icon className="sf-step-icon" strokeWidth={1.35} />
                                    <h3>{title}</h3>
                                    <p>{text}</p>
                                </div>
                            ))}
                        </div>
                        <div className="sf-join-actions">
                            <HomeButton href={join}>
                                Join as a buyer
                            </HomeButton>
                            <HomeButton className="sf-gold" href={seller}>
                                Apply as a seller
                            </HomeButton>
                        </div>
                    </div>
                    <AssetImage
                        className="sf-laptop"
                        asset="signup-laptop"
                        label="Stoflio account setup showing buyer and seller account options"
                    />
                </section>
                <section className="sf-categories sf-section">
                    <div className="sf-section-heading">
                        <h2>Shop by category</h2>
                        <Link href={catalogue}>
                            Browse all categories <ArrowRight />
                        </Link>
                    </div>
                    <div className="sf-category-grid">
                        {categories.map((c) => (
                            <Link href={categoryHref(c.name)} key={c.name}>
                                <AssetImage asset={c.asset} label={c.name} />
                                <h3>{c.name}</h3>
                            </Link>
                        ))}
                    </div>
                </section>
                <section className="sf-brands sf-section">
                    <div className="sf-section-heading">
                        <div>
                            <h2>Discover independent brands</h2>
                            <p className="sf-lead">
                                A curated selection of original makers, design-led labels,
                                <br className="sf-wide" /> and independent brands from around the world.
                            </p>
                        </div>
                        <Link href={`${base}/stores`}>
                            Explore all brands <ArrowRight />
                        </Link>
                    </div>
                    <div className="sf-brand-grid">
                        {brands.map((b) => (
                            <Link href={b.href || `${base}/stores`} key={b.name}>
                                <AssetImage asset={b.asset} label={`${b.name} collection`} />
                                <div>
                                    <h3>{b.name}</h3>
                                    <p>{b.description}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
                <section className="sf-featured sf-section">
                    <div className="sf-section-heading">
                        <h2>Featured products</h2>
                        <Link href={catalogue}>
                            View more products <ArrowRight />
                        </Link>
                    </div>
                    <div className="sf-product-grid">
                        {featured.map((p) => (
                            <Link href={`${catalogue}?q=${encodeURIComponent(p.name)}`} key={p.name}>
                                <AssetImage asset={p.asset} label={p.name} />
                                <h3>{p.name}</h3>
                                <p>{p.brand}</p>
                            </Link>
                        ))}
                    </div>
                </section>
                <section className="sf-erp" id="erp">
                    <div className="sf-erp-copy">
                        <h2>
                            Run your business
                            <br />
                            with Stoflio ERP
                        </h2>
                        <p>
                            A simple, connected way to manage orders,
                            <br className="sf-wide" /> inventory, and wholesale operations — built
                            <br className="sf-wide" /> for independent brands and retailers.
                        </p>
                        <HomeButton className="sf-white" href={erp}>
                            Explore ERP
                        </HomeButton>
                    </div>
                    <AssetImage
                        className="sf-erp-screen"
                        asset="erp-dashboard"
                        label="Stoflio ERP dashboard with orders and inventory overview"
                    />
                </section>
                <section className="sf-audiences">
                    <article>
                        <AssetImage asset="buyer-banner" label="A buyer discovering handmade ceramics" />
                        <div>
                            <span>FOR BUYERS</span>
                            <h2>
                                Find products your
                                <br />
                                customers will love
                            </h2>
                            <HomeButton className="sf-white" href={join}>
                                Join as a buyer <ArrowRight />
                            </HomeButton>
                        </div>
                    </article>
                    <article>
                        <AssetImage asset="seller-banner" label="An independent brand preparing products for retailers" />
                        <div>
                            <span>FOR SELLERS</span>
                            <h2>
                                Get your products
                                <br />
                                in front of more retailers
                            </h2>
                            <HomeButton className="sf-white" href={seller}>
                                Apply as a seller <ArrowRight />
                            </HomeButton>
                        </div>
                    </article>
                </section>
                <section className="sf-faq">
                    <div>
                        <h2>
                            Frequently
                            <br />
                            asked questions
                        </h2>
                        <p>
                            Quick answers about joining Stoflio,
                            <br />
                            buying on the marketplace, and using
                            <br />
                            our ERP.
                        </p>
                    </div>
                    <div className="sf-faq-list">
                        {faqs.map(([q, a]) => (
                            <details key={q}>
                                <summary>
                                    {q}
                                    <ChevronDown />
                                </summary>
                                <p>{a}</p>
                            </details>
                        ))}
                    </div>
                </section>
                <section className="sf-ready">
                    <AssetImage
                        className="sf-ready-photo"
                        asset="ready-still-life"
                        label="A still life of ceramic vases, bowls and yellow flowers"
                    />
                    <div>
                        <h2>Ready to get started?</h2>
                        <p>
                            Join a growing wholesale community of
                            <br />
                            independent brands and retailers.
                        </p>
                        <div className="sf-actions">
                            <HomeButton href={join}>
                                Create an account
                            </HomeButton>
                            <HomeButton className="sf-outline" href={catalogue}>
                                Explore marketplace
                            </HomeButton>
                        </div>
                    </div>
                </section>
            </main>
            <footer className="sf-footer">
                <div className="sf-footer-brand">
                    <Link href="/">
                        <img src="/images/logos/stoflio-logo-light.svg" alt="STOFLIO" width="527" height="128" />
                    </Link>
                    <p>
                        A wholesale marketplace and business platform
                        <br />
                        for independent brands and retailers.
                    </p>
                </div>
                <div>
                    <h3>Marketplace</h3>
                    <Link href={catalogue}>Browse products</Link>
                    <Link href={`${base}/stores`}>Browse brands</Link>
                    <Link href={catalogue}>Categories</Link>
                </div>
                <div>
                    <h3>How to join</h3>
                    <Link href={join}>Join as a buyer</Link>
                    <Link href={seller}>Apply as a seller</Link>
                    <a href="#how-to-join">Guides & resources</a>
                </div>
                <div>
                    <h3>ERP</h3>
                    <Link href={erp}>Overview</Link>
                    <Link href={erp}>Features</Link>
                    <Link href={join}>Get started</Link>
                </div>
                <div>
                    <h3>Company</h3>
                    <Link href={erp}>About Stoflio</Link>
                    <Link href={`${base}/stores`}>Contact</Link>
                </div>
            </footer>
        </div>
    );
}
