import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import { Search, UserRound, Heart, ShoppingBag, Menu, X, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { generateStoreUrl } from '@/utils/store-url-helper';
import type { HeritageHomeProps } from './HeritageHome';
import './bobby-editorial.css';

type Props = Pick<HeritageHomeProps, 'store'> & { categories?: Array<{ name: string; slug: string }>; hasSale?: boolean };

export default function BobbyEditorialHeader({ store, categories = [], hasSale = false }: Props) {
    const { count } = useCart();
    const { navigationCategories } = usePage<{ navigationCategories?: Array<{ name: string; slug: string }> }>().props;
    const [open, setOpen] = useState(false);
    const [announcement, setAnnouncement] = useState(0);
    const messages = ['Discover the Occasionwear Collection', 'Explore the latest from Bobby Suthar'];
    const custom = store.enable_custom_domain || store.enable_custom_subdomain;
    const url = (name: string, params = {}) => generateStoreUrl('store.' + name + (custom ? '.custom' : ''), store, params);
    const catalog = url('products');
    const home = custom ? '/' : url('home');
    const section = (id: string) => home + '#' + id;
    const menuCategories = Array.isArray(navigationCategories) && navigationCategories.length ? navigationCategories : categories;
    const collectionLinks = menuCategories.map(category => ({ name: category.name, href: url('category', { slug: category.slug }) }));
    const changeAnnouncement = () => setAnnouncement(index => (index + 1) % messages.length);

    return <div className="bobby-reference-home bobby-reference-header">
        <div className="bobby-announcement"><button type="button" aria-label="Previous announcement" onClick={changeAnnouncement}><ChevronLeft /></button><a href={catalog}>{messages[announcement]}</a><button type="button" aria-label="Next announcement" onClick={changeAnnouncement}><ChevronRight /></button></div>
        <header className="bobby-header" onKeyDown={event => { if (event.key === 'Escape') { setOpen(false); event.currentTarget.querySelector<HTMLButtonElement>('.bobby-menu-toggle')?.focus(); } }}>
            <div className="bobby-masthead">
                <button className="bobby-menu-toggle" type="button" aria-controls="bobby-navigation" aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
                <form className="bobby-header-search" action={catalog} role="search"><button type="submit" aria-label="Search products"><Search /></button><input name="search" type="search" aria-label="Search occasionwear" placeholder="Search occasionwear" /></form>
                <a className="bobby-wordmark" href={home} aria-label="Bobby Suthar home"><span>BOBBY</span><span>SUTHAR</span></a>
                <div className="bobby-header-tools"><a href={url('login')} aria-label="My account"><UserRound /></a><a href={url('wishlist')} aria-label="Wishlist"><Heart /></a><a href={url('cart')} aria-label={`Shopping bag (${count})`}><ShoppingBag /><span className="bobby-bag-count">({count})</span></a></div>
            </div>
            <nav id="bobby-navigation" className={open ? 'is-open' : ''} aria-label="Main navigation" onClick={event => { if ((event.target as HTMLElement).closest('a')) setOpen(false); }}>
                <a href={section('new-arrivals')}>New In</a>
                <details><summary>Shop <ChevronDown /></summary><div className="bobby-nav-dropdown"><a href={catalog}>Shop All</a>{collectionLinks.map(link => <a key={link.href} href={link.href}>{link.name}</a>)}</div></details>
                <details><summary>Collections <ChevronDown /></summary><div className="bobby-nav-dropdown"><a href={section('new-arrivals')}>New Arrivals</a><a href={section('shop-by-occasion')}>Shop by Occasion</a><a href={section('collection-edit')}>{hasSale ? "Collector’s Sale" : "Collector’s Edit"}</a></div></details>
                <a href={catalog + '?category=6'}>Wedding</a><a href={catalog + '?category=70'}>Festive</a><a href={catalog + '?category=68'}>Navrang</a><a href={section('best-sellers')}>Best Sellers</a><a href={section('ready-to-ship')}>Ready to Ship</a><a href={url('page', { slug: 'about-us' })}>The Atelier</a><a className="bobby-sale-link" href={section('collection-edit')}>{hasSale ? "Collector’s Sale" : "Collector’s Edit"}</a>
            </nav>
        </header>
    </div>;
}
