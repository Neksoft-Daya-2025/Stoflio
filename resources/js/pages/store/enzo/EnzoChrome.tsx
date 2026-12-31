import { useCart } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import { ArrowUpRight, Search, ShoppingBag, UserRound } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { safeUrl } from '../heritage/content';
import { getStoreWhatsApp } from '../heritage/store-whatsapp';
import './enzo.css';
import { refineVickyCopy } from './vicky-copy';

export interface EnzoStore {
    id?: number;
    name?: string;
    slug?: string;
    logo?: string;
    theme?: string;
    enable_custom_domain?: boolean;
    enable_custom_subdomain?: boolean;
}
type CustomPage = { id: number; name: string; href: string };

export function enzoUrl(store: EnzoStore, name: string, params = {}) {
    const suffix = store.enable_custom_domain || store.enable_custom_subdomain ? '.custom' : '';
    if (name === 'home' && suffix) return '/';
    return generateStoreUrl(`store.${name}${suffix}`, store, params);
}

export function EnzoHeader({
    store,
    customPages = [],
    content: savedContent = {},
    categories = [],
}: {
    store: EnzoStore;
    customPages?: CustomPage[];
    content?: {
        welcome_text?: string;
        show_welcome?: boolean;
        new_arrivals_label?: string;
        retailer_label?: string;
        all_clothing_label?: string;
        show_retailer_link?: boolean;
    };
    categories?: Array<{ id: number; name: string; href?: string }>;
}) {
    const { count } = useCart();
    const page = usePage<any>();
    const vickyHome = store.slug === 'vicky-fashion' && page.component === 'store/index';
    const content = vickyHome ? refineVickyCopy(store, savedContent) : savedContent;
    const { catalogMode, b2bMode } = page.props;
    const businessOrder = `/${encodeURIComponent(store.slug || '')}/business-order`;
    const catalog = enzoUrl(store, 'products');
    return (
        <header className="enzo-header">
            {content.show_welcome !== false && (
                <div className="enzo-announcement">{content.welcome_text || 'Winter collections / Wholesale clothing for independent retailers'}</div>
            )}
            <div className="enzo-header-main enzo-container">
                <details className="enzo-search">
                    <summary aria-label="Search clothing">
                        <Search size={21} />
                        <span>Search</span>
                    </summary>
                    <form action={catalog} method="get">
                        <label htmlFor="enzo-search">Search the collection</label>
                        <div>
                            <input id="enzo-search" name="search" type="search" placeholder="Search clothing…" required />
                            <button type="submit" aria-label="Submit search">
                                <Search size={18} />
                            </button>
                        </div>
                    </form>
                </details>
                <Link className="enzo-wordmark" href={enzoUrl(store, 'home')}>
                    {store.logo ? <img src={getImageUrl(store.logo)} alt={store.name || 'Vicky Fashion'} /> : store.name || 'Vicky Fashion'}
                </Link>
                <div className="enzo-nav-actions">
                    <Link href={b2bMode ? businessOrder : enzoUrl(store, 'login')} aria-label="Retailer account">
                        <UserRound size={21} />
                        <span>Account</span>
                    </Link>
                    {b2bMode && (
                        <Link href={businessOrder}>
                            <ShoppingBag size={21} />
                            <span>{vickyHome ? 'Wholesale orders' : 'B2B order'}</span>
                        </Link>
                    )}
                    {!catalogMode && !b2bMode && (
                        <Link href={enzoUrl(store, 'cart')} aria-label={`Order bag, ${count} items`}>
                            <ShoppingBag size={21} />
                            <span>Bag ({count})</span>
                        </Link>
                    )}
                </div>
            </div>
            <nav className="enzo-nav enzo-container" aria-label="Main navigation">
                <Link href={`${catalog}?sort=newest`}>{content.new_arrivals_label || 'New In'}</Link>
                {categories.map((category) => (
                    <Link key={category.id} href={category.href || `${catalog}?category=${category.id}`}>
                        {category.name}
                    </Link>
                ))}
                <Link href={catalog}>{content.all_clothing_label || 'All Clothing'}</Link>
                {content.show_retailer_link !== false && (
                    <a href={`${enzoUrl(store, 'home')}#enzo-buying`}>{content.retailer_label || 'For Retailers'}</a>
                )}
                {customPages.map((page) => (
                    <Link key={page.id} href={page.href}>
                        {page.name}
                    </Link>
                ))}
            </nav>
        </header>
    );
}

export function EnzoFooter({
    store,
    customPages = [],
    content: savedContent = {},
    whatsappPhone = '',
}: {
    store: EnzoStore;
    customPages?: CustomPage[];
    whatsappPhone?: string;
    content?: {
        description?: string;
        heading?: string;
        button_text?: string;
        phone?: string;
        email?: string;
        newsletter_enabled?: boolean;
        newsletter_heading?: string;
        newsletter_text?: string;
        newsletter_button_text?: string;
        links?: Array<{ name: string; href: string }>;
    };
}) {
    const page = usePage<any>();
    const vickyHome = store.slug === 'vicky-fashion' && page.component === 'store/index';
    const content = vickyHome ? refineVickyCopy(store, savedContent) : savedContent;
    const [email, setEmail] = useState('');
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState('');
    const contactPhone = (content.phone || '').replace(/\D/g, '');
    const contactEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email || '') ? content.email : '';
    const whatsapp = getStoreWhatsApp({ whatsapp_contact: { phone: whatsappPhone } }).href;
    async function subscribe(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy || !store.slug) return;
        setBusy(true);
        setStatus('');
        try {
            const response = await axios.post(route('api.newsletter.subscribe'), { email, store_slug: store.slug });
            setStatus(response.data.message || 'Thank you for subscribing.');
            if (response.data.success) setEmail('');
        } catch {
            setStatus('Unable to subscribe. Please try again.');
        } finally {
            setBusy(false);
        }
    }
    return (
        <footer className="enzo-footer">
            <div className="enzo-container">
                <div className="enzo-footer-top">
                    <div>
                        <p className="enzo-eyebrow">{vickyHome ? 'THE INDEPENDENT BOUTIQUE PERSPECTIVE' : 'FOR THE INDEPENDENT RETAILER'}</p>
                        <h2>{content.heading || 'Your next collection starts here.'}</h2>
                    </div>
                    <Link className="enzo-cta-primary" href={enzoUrl(store, 'products')}>
                        {content.button_text || 'Browse wholesale collection'}
                        <ArrowUpRight size={18} />
                    </Link>
                </div>
                <div className="enzo-footer-columns">
                    <section>
                        <h3>{store.name || 'Vicky Fashion'}</h3>
                        <p>{content.description || 'Clothing collections for boutiques and independent retailers.'}</p>
                        {contactPhone.length >= 8 && contactPhone.length <= 15 && <a href={'tel:+' + contactPhone}>{content.phone}</a>}
                        {contactEmail && <a href={'mailto:' + contactEmail}>{contactEmail}</a>}
                        {whatsapp && <a href={whatsapp}>Chat with our wholesale team</a>}
                    </section>
                    <section>
                        <h3>Explore</h3>
                        <Link href={enzoUrl(store, 'products')}>Wholesale collection</Link>
                        <Link href={enzoUrl(store, 'register')}>{vickyHome ? 'Create a retailer account' : 'Create an account'}</Link>
                        <Link href={enzoUrl(store, 'login')}>Retailer sign in</Link>
                        {customPages.map((page) => (
                            <Link key={page.id} href={page.href}>
                                {page.name}
                            </Link>
                        ))}
                        {content.links
                            ?.filter((link) => safeUrl(link.href))
                            .map((link) => (
                                <a key={link.href} href={safeUrl(link.href)}>
                                    {link.name}
                                </a>
                            ))}
                    </section>
                    {content.newsletter_enabled !== false && store.slug && (
                        <section>
                            <h3>{content.newsletter_heading || 'Keep your collection current'}</h3>
                            <p>{content.newsletter_text || 'Subscribe for collection news and new arrivals.'}</p>
                            <form className="enzo-newsletter" onSubmit={subscribe}>
                                <label htmlFor="enzo-newsletter-email">Business email</label>
                                <div>
                                    <input
                                        id="enzo-newsletter-email"
                                        type="email"
                                        autoComplete="email"
                                        maxLength={255}
                                        required
                                        value={email}
                                        placeholder="Your email address"
                                        onChange={(event) => setEmail(event.target.value)}
                                    />
                                    <button className="enzo-cta-primary" type="submit" disabled={busy}>
                                        {busy ? 'Subscribing…' : content.newsletter_button_text || 'Subscribe'}
                                    </button>
                                </div>
                                <p role="status" aria-live="polite">
                                    {status}
                                </p>
                            </form>
                        </section>
                    )}
                </div>
                <div className="enzo-footer-bottom">
                    <span>
                        © {new Date().getFullYear()} {store.name || 'Vicky Fashion'}
                    </span>
                    <span>Wholesale clothing / For independent retailers</span>
                </div>
            </div>
            <div className="enzo-container" style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', paddingBottom: '1.5rem' }}>
                <Link href={`/${store.slug}/content/faq`}>FAQs</Link>
                <Link href={`/${store.slug}/content/gallery`}>Gallery</Link>
                <Link href={`/${store.slug}/vendor/application`}>Business account application</Link>
            </div>
        </footer>
    );
}
