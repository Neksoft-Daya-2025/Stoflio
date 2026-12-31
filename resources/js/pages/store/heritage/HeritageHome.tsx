import { useEffect, useRef } from 'react';
import { useCart } from '@/contexts/CartContext';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import template from './home.html?raw';
import { applyHeritageContent, type HeritageContent } from './content';
import HeritageHeader from './HeritageHeader';
import WelcomePopup from './WelcomePopup';
import HeritageFooter from './HeritageFooter';
import { getProductCardData, type HeritageCardProduct } from './product-card-data';
import './home.css';
import { applyStoreWhatsAppLinks } from './store-whatsapp';
import BobbyEditorialHome from './BobbyEditorialHome';

type Category = { id: number; name: string; slug: string; image?: string };
type Product = HeritageCardProduct;

export interface HeritageHomeProps {
    store: { id?: number; name?: string; slug?: string; logo?: string; enable_custom_domain?: boolean; enable_custom_subdomain?: boolean };
    content: HeritageContent;
    categories: Category[];
    featuredProducts: Product[];
    trendingProducts: Product[];
    collectorProducts: Product[];
    reelProducts?: Product[];
    storeSettings: Parameters<typeof formatCurrency>[1];
    currencies: Parameters<typeof formatCurrency>[2];
}

export default function HeritageHome(props: HeritageHomeProps) {
    return props.store.slug === 'bobby-suthars-store' ? <BobbyEditorialHome {...props} /> : <LegacyHeritageHome {...props} />;
}

function LegacyHeritageHome({ store, content, categories, featuredProducts, trendingProducts, collectorProducts, storeSettings, currencies }: HeritageHomeProps) {
    const root = useRef<HTMLDivElement>(null);
    const { addToCart } = useCart();
    const cartAction = useRef(addToCart);
    cartAction.current = addToCart;

    useEffect(() => {
        const page = root.current;
        if (!page) return;
        const controller = new AbortController();
        const options = { signal: controller.signal };
        const q = <T extends HTMLElement = HTMLElement>(selector: string) => page.querySelector<T>(selector)!;
        const all = <T extends HTMLElement = HTMLElement>(selector: string) => Array.from(page.querySelectorAll<T>(selector));
        const custom = store.enable_custom_domain || store.enable_custom_subdomain;
        const url = (name: string, params = {}) => generateStoreUrl('store.' + name + (custom ? '.custom' : ''), store, params);
        const catalog = url('products');
        const products = Array.from(new Map([...featuredProducts, ...trendingProducts].map(product => [product.id, product])).values());
        const categoryUrl = (category: Category) => url('category', { slug: category.slug });
        const productUrl = (product: Product) => url('product', { id: product.id });
        const normalized = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

        page.innerHTML = template.slice(template.indexOf('<main>'), template.indexOf('<footer '));
        const originalRows = all('.festive-products, .new-products, .editorial-products');
        const collectors = originalRows[0].cloneNode(true) as HTMLElement;
        collectors.classList.remove('festive-products');
        collectors.classList.add('editorial-products');
        collectors.dataset.heritageSection = 'collectors_sale';
        collectors.dataset.heritageContent = 'collectors_sale';
        collectors.dataset.catalogHeading = "The Collector's Sale";
        collectors.setAttribute('aria-labelledby', 'collectors-sale-title');
        collectors.querySelector('h2')!.id = 'collectors-sale-title';
        collectors.querySelector('h2')!.textContent = "The Collector's Sale";
        collectors.querySelector('.merch-track')!.setAttribute('aria-labelledby', 'collectors-sale-title');
        collectors.querySelector<HTMLAnchorElement>('.merch-all')!.href = catalog;
        originalRows[1].after(collectors);
        originalRows.push(collectors);

        applyHeritageContent(page, content);
        for (const link of all<HTMLAnchorElement>('a[href]')) {
            if (link.hasAttribute('data-custom-destination')) continue;
            const original = new URL(link.href);
            if (!/(^|\.)sheetalbatra(?:india)?\.(com|myshopify\.com)$/.test(original.hostname)) continue;
            const slug = original.pathname.split('/').filter(Boolean).at(-1) || '';
            const category = categories.find(item => [item.slug, item.name].some(value => normalized(value) === normalized(slug)));
            const product = products.find(item => normalized(item.name) === normalized(slug));
            if (original.pathname.includes('/products/')) link.href = product ? productUrl(product) : catalog;
            else if (original.pathname.includes('/collections/')) link.href = category ? categoryUrl(category) : catalog;
        }

        const styleTrack = q('[data-heritage-section="shop_by_style"] .merch-track');
        styleTrack.setAttribute('tabindex', '0');
        const styleCards = Array.from(styleTrack.querySelectorAll<HTMLAnchorElement>('.style-card'));
        styleTrack.replaceChildren(...categories.map((category, index) => {
            const tile = styleCards[index % styleCards.length].cloneNode(true) as HTMLAnchorElement;
            tile.href = categoryUrl(category);
            tile.querySelector('strong')!.textContent = category.name;
            const photo = tile.querySelector('img')!;
            photo.alt = category.name + ' by ' + (store.name || 'our store');
            if (category.image) photo.src = getImageUrl(category.image);
            else photo.removeAttribute('src');
            return tile;
        }));
        if (!categories.length) styleTrack.closest('section')!.hidden = true;

        function bindProduct(card: HTMLElement, product: Product) {
            const data = getProductCardData(product);
            const destination = productUrl(product);
            card.querySelectorAll<HTMLAnchorElement>('a').forEach(link => { link.href = destination; });
            const photo = card.querySelector('img')!;
            const image = data.image;
            if (image) photo.src = getImageUrl(image);
            else photo.removeAttribute('src');
            photo.alt = product.name;
            const secondary = data.secondary;
            if (secondary) {
                const hoverPhoto = document.createElement('img');
                hoverPhoto.className = 'merch-hover-image';
                hoverPhoto.src = getImageUrl(secondary);
                hoverPhoto.alt = '';
                hoverPhoto.loading = 'lazy';
                hoverPhoto.setAttribute('aria-hidden', 'true');
                hoverPhoto.addEventListener('error', () => hoverPhoto.remove(), options);
                photo.parentElement!.append(hoverPhoto);
            }
            card.querySelector('.merch-name')!.textContent = product.name;
            card.querySelectorAll('.merch-badge,.merch-discount,.merch-ribbon').forEach(label => label.remove());
            const ribbonText = data.ribbon;
            if (ribbonText) {
                const ribbon = document.createElement('a');
                ribbon.className = 'merch-ribbon';
                ribbon.textContent = ribbonText;
                ribbon.href = destination;
                card.querySelector('.merch-photo')!.append(ribbon);
            }
            const badgeText = data.badge;
            if (badgeText) {
                const badge = document.createElement('span');
                badge.className = 'merch-badge';
                badge.textContent = badgeText;
                card.querySelector('.merch-photo')!.append(badge);
            }
            const { price, sale } = data;
            const prices = card.querySelector('.merch-prices')!;
            prices.textContent = formatCurrency(price, storeSettings, currencies);
            if (sale !== null) {
                const discount = document.createElement('strong');
                discount.textContent = formatCurrency(sale, storeSettings, currencies);
                const original = document.createElement('del');
                original.textContent = prices.textContent;
                prices.replaceChildren(discount, original);
                const reduction = document.createElement('span');
                reduction.className = 'merch-discount';
                reduction.textContent = data.discount + '% off';
                card.append(reduction);
            }
            const action = card.querySelector<HTMLAnchorElement>('.merch-options')!;
            const hasOptions = data.hasOptions;
            const directAdd = data.canAdd && !storeSettings?.hide_prices;
            action.setAttribute('aria-label', (directAdd ? 'Add to cart: ' : hasOptions ? 'Choose options: ' : 'View product: ') + product.name);
            action.title = directAdd ? 'Add to cart' : hasOptions ? 'Choose options' : 'View product';
            if (directAdd) {
                action.addEventListener('click', async event => {
                    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    if (action.getAttribute('aria-busy') === 'true') return;
                    action.setAttribute('aria-busy', 'true');
                    try { await cartAction.current(product); }
                    finally { action.removeAttribute('aria-busy'); }
                }, options);
            }
        }

        const cardTemplate = q('.merch-product').cloneNode(true) as HTMLElement;
        originalRows.forEach((row, index) => {
            const track = row.querySelector('.merch-track')!;
            const namedCategory = categories.find(category => normalized(category.name) === normalized(row.dataset.catalogHeading || ''));
            const matching = namedCategory ? products.filter(product => product.category?.id === namedCategory.id) : [];
            const isCollectors = row.dataset.heritageSection === 'collectors_sale';
            const items = isCollectors ? collectorProducts
                : index === 0 && featuredProducts.length ? featuredProducts
                : index === 1 && trendingProducts.length ? trendingProducts
                : matching.length ? matching : [...products.slice(index - 2), ...products.slice(0, index - 2)];
            track.replaceChildren(...(isCollectors ? items : items.slice(0, 10)).map(product => {
                const card = cardTemplate.cloneNode(true) as HTMLElement;
                bindProduct(card, product);
                if (isCollectors) {
                    const settings = content.collectors_sale as Record<string, unknown> | undefined;
                    const ribbon = card.querySelector('.merch-ribbon');
                    if (ribbon && typeof settings?.ribbon_text === 'string') ribbon.textContent = settings.ribbon_text;
                }
                return card;
            }));
            const viewAll = row.querySelector<HTMLAnchorElement>('.merch-all')!;
            if (!viewAll.hasAttribute('data-custom-destination')) viewAll.href = namedCategory ? categoryUrl(namedCategory) : catalog;
            row.hidden ||= !items.length;
        });

        all('.look-card').forEach((look, index) => {
            const product = products[index % products.length];
            if (!product) return;
            bindProduct(look.querySelector('.merch-product')!, product);
            look.querySelectorAll<HTMLAnchorElement>('a').forEach(link => { link.href = productUrl(product); });
        });
        if (!products.length) q('.shop-look').hidden = true;

        const observer = new ResizeObserver(entries => entries.forEach(({ target }) => target.dispatchEvent(new Event('scroll'))));
        for (const carousel of all('.merch-carousel')) {
            const track = carousel.querySelector<HTMLElement>('.merch-track')!;
            const previous = carousel.querySelector<HTMLButtonElement>('.merch-prev')!;
            const next = carousel.querySelector<HTMLButtonElement>('.merch-next')!;
            const move = (direction: number) => {
                const card = track.firstElementChild;
                if (card) track.scrollBy({ left: direction * (card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || '0')), behavior: 'instant' });
            };
            previous.addEventListener('click', () => move(-1), options);
            next.addEventListener('click', () => move(1), options);
            track.addEventListener('scroll', () => {
                previous.hidden = track.scrollLeft <= 1;
                next.hidden = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
            }, options);
            observer.observe(track);
        }

        const track = q('.slides');
        const dots = all('.dots button');
        dots.forEach((dot, index) => dot.addEventListener('click', () => track.scrollTo({ left: index * track.clientWidth, behavior: 'instant' }), options));
        track.addEventListener('scroll', () => {
            const active = Math.round(track.scrollLeft / track.clientWidth);
            dots.forEach((dot, index) => dot.setAttribute('aria-current', String(index === active)));
        }, options);
        for (const button of all('.look-toggle')) {
            button.addEventListener('click', () => {
                const open = button.getAttribute('aria-expanded') === 'true';
                button.setAttribute('aria-expanded', String(!open));
                button.setAttribute('aria-label', open ? 'Show featured product' : 'Hide featured product');
                button.textContent = open ? '+' : '−';
            }, options);
        }
        applyStoreWhatsAppLinks(document, content);
        return () => { controller.abort(); observer.disconnect(); };
    }, [store, content, categories, featuredProducts, trendingProducts, collectorProducts, storeSettings, currencies]);

    return <><HeritageHeader store={store} content={content} categories={categories} /><div className="heritage-home" ref={root} /><HeritageFooter store={store} content={content} /><WelcomePopup store={store} content={content} /></>;
}



