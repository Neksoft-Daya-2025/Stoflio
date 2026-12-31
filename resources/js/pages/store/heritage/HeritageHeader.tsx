import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import './home.css';

type Link = { name: string; href?: string; type?: string };
type Group = { name: string; links?: Link[] };
type Store = { id?: number; name?: string; slug?: string; logo?: string; enable_custom_domain?: boolean; enable_custom_subdomain?: boolean };

function safeHref(value?: string) {
    if (typeof value !== 'string' || !value.trim()) return undefined;
    try {
        const url = new URL(value, 'https://store.invalid');
        return ['http:', 'https:'].includes(url.protocol) ? value : undefined;
    } catch { return undefined; }
}

function Icon({ name }: { name: 'search' | 'account' | 'bag' | 'menu' | 'close' | 'delivery' | 'sparkles' | 'previous' | 'next' }) {
    const paths = {
        search: <><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></>,
        account: <><circle cx="12" cy="6.5" r="4" /><path d="M2.5 22c.7-5.5 4-8.5 9.5-8.5s8.8 3 9.5 8.5" /></>,
        bag: <><path d="M3 7h18v15H3z" /><path d="M8 7V5a4 4 0 0 1 8 0v2" /></>,
        delivery: <><path d="M4 4 14 1v22L4 20Z" fill="currentColor" stroke="none" /><path d="M16 4h4v16h-4" /><circle cx="11" cy="12" r=".8" fill="#faf8f0" stroke="none" /></>,
        sparkles: <><path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z" /><path d="M20 2v4M18 4h4" /></>,
        previous: <path d="m15 5-7 7 7 7" />,
        next: <path d="m9 5 7 7-7 7" />,
        menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
        close: <path d="m6 6 12 12M18 6 6 18" />,
    };
    return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="miter" aria-hidden="true">{paths[name]}</svg>;
}

export default function HeritageHeader({ store, content, categories = [] }: { store: Store; content: Record<string, unknown>; categories?: Array<{ name: string; slug: string }> }) {
    const { count } = useCart();
    const [menuOpen, setMenuOpen] = useState(false);
    const [shopOpen, setShopOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [messageIndex, setMessageIndex] = useState(0);
    const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const header = useRef<HTMLElement>(null);
    const search = useRef<HTMLInputElement>(null);
    const menuButton = useRef<HTMLButtonElement>(null);
    const searchButton = useRef<HTMLButtonElement>(null);
    const shopSummary = useRef<HTMLElement>(null);
    const custom = store.enable_custom_domain || store.enable_custom_subdomain;
    const url = (name: string, params = {}) => generateStoreUrl('store.' + name + (custom ? '.custom' : ''), store, params);
    const catalog = url('products');
    const navigation = (content.navigation_menu || {}) as { items?: Link[]; groups?: Group[]; search_placeholder?: string };
    const announcement = (content.announcement || {}) as { visible?: boolean; text?: string; alternate_message?: string };
    const messages = [announcement.text, announcement.alternate_message].filter((text): text is string => typeof text === 'string' && Boolean(text.trim()));
    const items = Array.isArray(navigation.items) ? navigation.items : [{ name: 'New In', href: catalog }, { name: 'Shop', type: 'shop' }];
    const groups = Array.isArray(navigation.groups) && navigation.groups.length ? navigation.groups : [{ name: 'Shop by Style', links: categories.map(category => ({ name: category.name, href: url('category', { slug: category.slug }) })) }];

    useEffect(() => { if (searchOpen) search.current?.focus(); }, [searchOpen]);
    useEffect(() => {
        const close = (event: PointerEvent) => {
            if (!header.current?.contains(event.target as Node)) {
                setMenuOpen(false); setShopOpen(false); setSearchOpen(false);
            }
        };
        document.addEventListener('pointerdown', close);
        return () => { document.removeEventListener('pointerdown', close); clearTimeout(hoverTimer.current); };
    }, []);

    return <div className="heritage-home heritage-header">
        {announcement.visible !== false && messages.length > 0 && <div className="announcement">
            <button type="button" aria-label="Previous announcement" onClick={() => setMessageIndex(index => (index + 1) % messages.length)}><Icon name="previous" /></button>
            <span className="announcement-message"><span className="announcement-icon"><Icon name={/deliver|ship/i.test(messages[messageIndex % messages.length]) ? 'delivery' : 'sparkles'} /></span><span>{messages[messageIndex % messages.length]}</span></span>
            <button type="button" aria-label="Next announcement" onClick={() => setMessageIndex(index => (index + 1) % messages.length)}><Icon name="next" /></button>
        </div>}
        <header ref={header} onKeyDown={event => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            if (searchOpen) searchButton.current?.focus();
            else if (menuOpen) menuButton.current?.focus();
            else if (shopOpen) shopSummary.current?.focus();
            setSearchOpen(false); setMenuOpen(false); setShopOpen(false);
        }}>
            <div className="masthead">
                <button ref={menuButton} className="mobile-menu" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => { setMenuOpen(!menuOpen); setShopOpen(false); setSearchOpen(false); }}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
                <a className="logo" href={custom ? '/' : url('home')} aria-label={(store.name || 'Store') + ' home'}>{store.logo ? <img src={getImageUrl(store.logo)} alt={store.name || 'Store'} width="140" height="79" /> : store.name}</a>
                <div className="tools">
                    <button ref={searchButton} className="mobile-search" type="button" aria-label={searchOpen ? 'Close search' : 'Open search'} aria-expanded={searchOpen} aria-controls="header-search" onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false); setShopOpen(false); }}><Icon name={searchOpen ? 'close' : 'search'} /></button>
                    <form id="header-search" className={searchOpen ? 'is-open' : ''} action={catalog} role="search"><button type="submit" aria-label="Search"><Icon name="search" /></button><input ref={search} name="search" type="search" aria-label="Search products" placeholder={navigation.search_placeholder || 'Search products'} /></form>
                    <a className="account" href={url('login')} aria-label="Account"><Icon name="account" /></a>
                    <a className="bag" href={url('cart')} aria-label={'Shopping bag (' + count + ')'} data-count={count || ''}><Icon name="bag" /></a>
                </div>
            </div>
            <nav id="main-navigation" aria-label="Main navigation">
                {items.map((item, index) => item.type === 'shop' ? <details key={index} className="shop-menu" open={shopOpen} onToggle={event => setShopOpen(event.currentTarget.open)} onMouseEnter={() => { clearTimeout(hoverTimer.current); if (matchMedia('(min-width: 700px) and (hover: hover)').matches) setShopOpen(true); }} onMouseLeave={() => { if (matchMedia('(min-width: 700px) and (hover: hover)').matches) hoverTimer.current = setTimeout(() => { if (!shopSummary.current?.parentElement?.contains(document.activeElement)) setShopOpen(false); }, 220); }}>
                    <summary ref={shopSummary}>{item.name}</summary>
                    <div className="mega-menu">{groups.map((group, groupIndex) => <section key={groupIndex}><h2>{group.name}</h2>{Array.isArray(group.links) && group.links.map((link, linkIndex) => safeHref(link.href) && <a key={linkIndex} href={safeHref(link.href)}>{link.name}</a>)}</section>)}</div>
                </details> : safeHref(item.href) && <a key={index} href={safeHref(item.href)}>{item.name}</a>)}
            </nav>
        </header>
    </div>;
}