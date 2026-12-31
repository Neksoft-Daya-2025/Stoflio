import { usePage } from '@inertiajs/react';
import BobbyEditorialHeader from './BobbyEditorialHeader';
import BobbyReels from './BobbyReels';
import BobbyHeroSlider, { type BobbyHeroSlide } from './BobbyHeroSlider';
import BobbyEditorialFooter from './BobbyEditorialFooter';
import WelcomePopup from './WelcomePopup';
import type { HeritageHomeProps } from './HeritageHome';
import type { HeritageCardProduct } from './product-card-data';
import { getProductCardData } from './product-card-data';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { ArrowRight } from 'lucide-react';
import { occasionDefaults, occasionImages, type OccasionKey } from '@/utils/bobby-occasion-images';
import './bobby-editorial.css';

export default function BobbyEditorialHome({ store, content, categories, featuredProducts, trendingProducts, collectorProducts, reelProducts = [], storeSettings, currencies }: HeritageHomeProps) {
    const custom = store.enable_custom_domain || store.enable_custom_subdomain;
    const url = (name: string, params = {}) => generateStoreUrl('store.' + name + (custom ? '.custom' : ''), store, params);
    const catalog = url('products');
    const products = [...new Map([...featuredProducts, ...trendingProducts, ...collectorProducts].map(product => [product.id, product])).values()];
    type PickItem = HeritageCardProduct & { placement: { arrivals:boolean; best:boolean; edit:boolean; ready?:boolean; position:number } };
    const picks = (usePage().props.homepagePicks ?? []) as PickItem[];
    const sectionItems = (key: 'arrivals' | 'best' | 'edit' | 'ready') => picks.filter(p => p.placement[key]).sort((a,b) => a.placement.position - b.placement.position || b.id - a.id);
    const arrivals = sectionItems('arrivals');
    const bestSellers = sectionItems('best');
    const curated = sectionItems('edit');
    const readyToShip = sectionItems('ready').filter(product => Number(product.stock) > 0);
    const sale = curated.slice(0, 1).filter(product => getProductCardData(product).sale !== null);
    const editProduct = curated[0];
    const editImage = editProduct && getProductCardData(editProduct);
    const look = products.find(product => /embroidered|lehenga/i.test(product.name) && getProductCardData(product).secondary) || products[0];
    const lookData = look && getProductCardData(look);
    const artwork = occasionImages(content.shop_by_occasion);
    const reception = products.find(product => /draped|saree|sari/i.test(product.name));
    const occasions: { key: OccasionKey; name: string; query: string }[] = [
        { key: 'wedding_image', name: 'Wedding', query: '?category=6' },
        { key: 'reception_image', name: 'Reception', query: '?search=draped' },
        { key: 'festive_image', name: 'Festive', query: '?category=70' },
        { key: 'navrang_image', name: 'Navrang', query: '?category=68' },
    ];
    const money = (value: number) => formatCurrency(value, storeSettings, currencies);
    const productLink = (product: HeritageCardProduct) => url('product', { id: product.id });
    const heroSlides: BobbyHeroSlide[] = [
        { image: '/images/bobby-mint-blush-hero-v2.png', alt: 'Bobby Suthar embroidered mint and blush occasionwear',
          title: 'The Occasion Edit', description: 'Thoughtful details, graceful silhouettes and occasionwear for the moments you will remember.',
          label: 'Shop Occasionwear', href: catalog },
        { image: '/images/bobby-wide-hero-20261211/lehenga.webp', alt: 'Royal blue and pink embroidered Bobby Suthar lehengas',
          title: 'A Celebration of Craft', description: 'Discover embroidered lehengas made for memorable entrances.',
          label: 'Explore Lehengas', href: catalog + '?search=lehenga' },
        { image: '/images/bobby-wide-hero-20261211/draped.webp', alt: 'Pink and magenta Bobby Suthar draped occasionwear',
          title: 'Draped in Elegance', description: 'Fluid silhouettes and refined details for celebrations that carry into the evening.',
          label: 'Discover Draped Sets', href: catalog + '?search=draped' },
    ];

    const card = (product: HeritageCardProduct) => {
        const data = getProductCardData(product);
        return <article className="bobby-reference-product" key={product.id}>
            <a className="bobby-product-image" href={productLink(product)}>{data.image && <img src={getImageUrl(data.image, 'card')} alt={product.name} loading="lazy" />}</a>
            <a className="bobby-product-name" href={productLink(product)}>{product.name}</a>
            <p className="bobby-product-price">{money(data.sale ?? data.price)}{data.sale !== null && <del>{money(data.price)}</del>}</p>
            <a className="bobby-view-details" href={productLink(product)}>View Details</a>
        </article>;
    };
    const productSection = (id: string, title: string, items: HeritageCardProduct[], viewAll = false) => items.length > 0 && <section className="bobby-product-section" id={id} aria-labelledby={id + '-title'}>
        <div className="bobby-reference-heading"><h2 id={id + '-title'}>{title}</h2><span />{viewAll && <a className="bobby-plum-button" href={catalog}>View All <ArrowRight /></a>}</div>
        <div className="bobby-reference-products">{items.map(card)}</div>
    </section>;

    return <div className="bobby-reference-home">
        <BobbyEditorialHeader store={store} categories={categories} hasSale={sale.length > 0} />
        <main>
            <BobbyHeroSlider slides={heroSlides} />
            {categories.length > 0 && <nav className="bobby-category-strip" aria-label="Shop by silhouette">{categories.slice(0, 4).map(category => <a key={category.id} href={url('category', { slug: category.slug })}>{category.name}</a>)}</nav>}
            <div className="bobby-reference-content">
                {productSection('new-arrivals', 'New Arrivals', arrivals, true)}
                <section className="bobby-occasions" id="shop-by-occasion" aria-labelledby="bobby-occasions-title">
                    <div className="bobby-occasion-heading"><span /><h2 id="bobby-occasions-title">Shop by Occasion</h2><span /></div>
                    <div className="bobby-occasion-grid">
                        {occasions.map(({ key, name, query }) => {
                            const fallback = occasionDefaults[key] || (reception && getImageUrl(getProductCardData(reception).image, 'card'));
                            const customImage = artwork[key] && artwork[key] !== occasionDefaults[key];
                            const image = customImage ? getImageUrl(artwork[key], 'card') : fallback;
                            if (!image) return null;
                            return <a key={key} href={catalog + query} className="bobby-occasion-card">
                                <img src={image} alt={name + ' occasionwear'} loading="lazy" decoding="async"

                                    onError={event => {
                                        const img = event.currentTarget;
                                        if (fallback && img.getAttribute('src') !== fallback) img.src = fallback;
                                    }} />
                                <div><h3>{name}</h3><span className="bobby-cream-button">Shop {name} <ArrowRight /></span></div>
                            </a>;
                        })}
                    </div>
                </section>
                {productSection('best-sellers', 'Best Sellers', bestSellers)}
                <BobbyReels store={store} products={reelProducts} storeSettings={storeSettings} currencies={currencies} />
            </div>
            {editImage?.image && <section className="bobby-sale-banner" id="collection-edit" aria-labelledby="bobby-sale-title"><img src={getImageUrl(editImage.secondary || editImage.image)} alt={`Embroidery from ${editProduct.name}`} loading="lazy" /><div><h2 id="bobby-sale-title">Collector’s {sale.length ? 'Sale' : 'Edit'}</h2><p>{sale.length ? 'Selected pieces from the collection, now at special prices.' : 'Distinctive silhouettes and thoughtful details, selected from our collection.'}</p><a className="bobby-cream-button" href={productLink(editProduct)}>Shop the {sale.length ? 'Sale' : 'Edit'} <ArrowRight /></a></div></section>}
            <div className="bobby-reference-content">
                {productSection('collector-picks', 'More from the collection', curated.slice(1))}
                {productSection('ready-to-ship', 'Ready to Ship', readyToShip)}
                {lookData?.image && <section className="bobby-shop-look" aria-labelledby="bobby-look-title"><a className="bobby-look-image" href={productLink(look)}><img src={getImageUrl(lookData.image)} alt={look.name} loading="lazy" /></a><div className="bobby-look-copy"><h2 id="bobby-look-title">Shop the Look</h2><p>A complete ensemble with thoughtful details, heritage craftsmanship and modern grace.</p><div className="bobby-look-details"><a href={productLink(look)}><img src={getImageUrl(lookData.image)} alt={`${look.name}, silhouette`} loading="lazy" /><span>The Silhouette</span></a>{lookData.secondary && <a href={productLink(look)}><img src={getImageUrl(lookData.secondary)} alt={`${look.name}, detailing`} loading="lazy" /><span>The Details</span></a>}</div><h3>{look.name}</h3><p className="bobby-product-price">{money(lookData.sale ?? lookData.price)}</p><a className="bobby-plum-button" href={productLink(look)}>Shop the Look <ArrowRight /></a></div></section>}
            </div>
        </main>
        <BobbyEditorialFooter store={store} content={content} />
        <WelcomePopup store={store} content={content} />
    </div>;
}
