import { collectionDestination } from './destinations';
import { useRef } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Shirt } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { enzoUrl, type EnzoStore } from './EnzoChrome';
import { getProductCardData, type HeritageCardProduct } from '../heritage/product-card-data';
import { getStoreWhatsApp } from '../heritage/store-whatsapp';
import { safeUrl } from '../heritage/content';
import EnzoSlideshow, { type EnzoSlide } from './EnzoSlideshow';
import './enzo.css';
import { refineVickyCopy } from './vicky-copy';

type Product = HeritageCardProduct;
type Category = { id: number; name: string; slug?: string; image?: string; href?: string };
type Section = { title?: string; enabled?: boolean };
interface Props {
    store: EnzoStore;
    content: { hero?: { slides?: EnzoSlide[] }; sale_products?: Section; new_arrivals?: Section; featured_products?: Section; categories?: Section; retailer_section?: { enabled?: boolean; title?: string; description?: string; button_text?: string; contact_button_text?: string; image?: string; image_alt_text?: string; eyebrow?: string }; whatsapp_contact?: { phone?: string }; collection_campaigns?: { enabled?: boolean; items?: Array<{ heading: string; text: string; image: string; image_alt_text: string; button_text: string; destination_link: string; category_slug?: string; image_has_text?: boolean; eyebrow?: string; full_bleed?: boolean }> }; footer?: { email?: string }; wholesale_contact?: { enabled?: boolean; heading?: string; description?: string; button_text?: string }; retailer_services?: { enabled?: boolean; items?: Array<{ heading: string; text: string }> } };
    categories: Category[];
    featuredProducts: Product[];
    trendingProducts: Product[];
    saleProducts?: Product[];
    storeSettings: Parameters<typeof formatCurrency>[1];
    currencies: Parameters<typeof formatCurrency>[2];
}
function ProductRow({ id, title, products, store, storeSettings, currencies, destination, sale = false }: { id: string; title: string; products: Product[]; store: EnzoStore; storeSettings: Props['storeSettings']; currencies: Props['currencies']; destination: string; sale?: boolean }) {
    const track = useRef<HTMLDivElement>(null);
    if (!products.length) return null;
    const scroll = (direction: number) => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        track.current?.scrollBy({ left: direction * track.current.clientWidth, behavior: reduce ? 'instant' : 'smooth' });
    };
    return <section id={id} className={`enzo-catalog-section enzo-container${sale ? ' enzo-sale-section' : ''}`} aria-labelledby={`${id}-title`}>
        <div className="enzo-catalog-heading"><h2 id={`${id}-title`}>{title}</h2><div className="enzo-row-controls">
            <button type="button" aria-label={`Previous ${title} products`} onClick={() => scroll(-1)}><ArrowLeft size={17} /></button>
            <button type="button" aria-label={`Next ${title} products`} onClick={() => scroll(1)}><ArrowRight size={17} /></button>
        </div></div>
        <div className="enzo-product-track" ref={track} tabIndex={0} aria-label={`${title} products`}>
            {products.map(product => {
                const cardData = getProductCardData(product);
                const price = Number(product.price);
                const discounted = product.sale_price != null && Number(product.sale_price) > 0 && Number(product.sale_price) < price;
                const saving = discounted && price > 0 ? Math.round((1 - Number(product.sale_price) / price) * 100) : 0;
                const href = enzoUrl(store, 'product', { id: product.id });
                return <article className="enzo-product" key={product.id}>
                    <Link href={href} className="enzo-product-image">{product.cover_image ? <img src={getImageUrl(product.cover_image)} alt={product.name} loading="lazy" decoding="async" /> : <Shirt size={64} strokeWidth={0.8} />}
                        {cardData.secondary && <img key={cardData.secondary} className="enzo-product-secondary" src={getImageUrl(cardData.secondary)} alt="" loading="lazy" decoding="async" aria-hidden="true" onError={event => { event.currentTarget.style.display = 'none'; }} />}{discounted && <span className="enzo-sale-badge">SALE</span>}
                    </Link>
                    <h3><Link href={href}>{product.name}</Link></h3><p className="enzo-product-price">{discounted && <del>{formatCurrency(price, storeSettings, currencies)}</del>}<span>{formatCurrency(discounted ? product.sale_price! : price, storeSettings, currencies)}</span>{saving > 0 && <span className="enzo-saving">Save {saving}%</span>}</p>
                    <Link href={href} className="enzo-card-cta">{cardData.hasOptions ? 'Choose sizes & options' : 'View product'}<ArrowRight size={14} aria-hidden="true" /></Link>
                </article>;
            })}
        </div>
        <Link className="enzo-view-all" href={destination}>View all</Link>
    </section>;
}
export default function EnzoHome({ store, content: savedContent, categories, trendingProducts, saleProducts = [], storeSettings, currencies }: Props) {
    const content = refineVickyCopy(store, savedContent);
    const { enquiryEmail } = usePage<any>().props;
    const catalog = enzoUrl(store, 'products');
    const rowProps = { store, storeSettings, currencies, destination: catalog };
    const whatsapp = getStoreWhatsApp(content).href;
    const contactEmail = enquiryEmail || content.footer?.email || '';
    const enquiry = whatsapp ? whatsapp + '?text=' + encodeURIComponent('Hello ' + (store.name || 'team') + ', I would like to discuss wholesale clothing, size packs and order terms for my business.') : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) ? 'mailto:' + contactEmail + '?subject=' + encodeURIComponent('Wholesale enquiry for ' + (store.name || 'our store')) : '';
    const campaigns = content.collection_campaigns?.enabled === false ? [] : content.collection_campaigns?.items || [];
    return <div className="enzo-home">
        <EnzoSlideshow slides={content.hero?.slides?.map(slide => ({ ...slide, destination_link: collectionDestination(slide, categories, catalog, !!saleProducts.length) }))} catalog={catalog} accountUrl={enzoUrl(store, 'login')} />
        {campaigns.length > 0 && <section className="enzo-campaign-grid enzo-container" aria-label="Discover the collections">{campaigns.map((campaign, index) => <article key={index} className={`enzo-campaign${campaign.image_has_text ? ' is-artwork' : ''}`}>
            <a className="enzo-campaign-link" aria-labelledby={`enzo-campaign-${index}`} href={collectionDestination(campaign, categories, catalog, !!saleProducts.length)}>
                {campaign.image && <div className="enzo-campaign-image"><img src={getImageUrl(campaign.image)} alt={campaign.image_alt_text || ''} loading="lazy" decoding="async" /></div>}
                <div className="enzo-campaign-copy">{!campaign.image_has_text && campaign.eyebrow && <p className="enzo-eyebrow">{campaign.eyebrow}</p>}<h2 id={`enzo-campaign-${index}`} className={campaign.image_has_text ? 'sr-only' : undefined}>{campaign.heading}</h2><span className="enzo-campaign-cta">{campaign.button_text || 'Explore collection'}<ArrowRight size={16} aria-hidden="true" /></span></div>
            </a>
        </article>)}</section>}
        {content.retailer_services?.enabled !== false && !!content.retailer_services?.items?.length && <section className="enzo-service-band" aria-label="Buying with Vicky Fashion"><div className="enzo-container">{content.retailer_services.items.map((service, index) => <div key={index}><span className="enzo-service-number">0{index + 1}</span><div><h2>{service.heading}</h2><p>{service.text}</p></div></div>)}</div></section>}
        {enquiry && content.wholesale_contact?.enabled !== false && <section className="enzo-contact-strip enzo-container"><div><h2>{content.wholesale_contact?.heading || 'Buying for your boutique?'}</h2><p>{content.wholesale_contact?.description || 'Talk through collections, size packs and wholesale terms with our team.'}</p></div><a className="enzo-cta-primary" href={enquiry}>{content.wholesale_contact?.button_text || 'Talk to our wholesale team'} <ArrowRight size={17} aria-hidden="true" /></a></section>}
        <div id="enzo-collection">
            {content.sale_products?.enabled !== false && <ProductRow id="enzo-sale" title={content.sale_products?.title || 'Winter Sale'} products={saleProducts} sale {...rowProps} destination={`${catalog}?on_sale=1`} />}
            {content.new_arrivals?.enabled !== false && <ProductRow id="enzo-new" title={content.new_arrivals?.title || 'New Arrivals'} products={trendingProducts} {...rowProps} destination={`${catalog}?sort=newest`} />}
        </div>
        {content.retailer_section?.enabled !== false && <section id="enzo-buying" className={`enzo-retailer${content.retailer_section?.image ? ' has-image' : ''}`}>{content.retailer_section?.image && <img className="enzo-retailer-image" src={getImageUrl(content.retailer_section.image)} alt={content.retailer_section.image_alt_text || ''} loading="lazy" decoding="async" />}<div className="enzo-container">
            <p className="enzo-eyebrow">{content.retailer_section?.eyebrow || (store.name || 'Vicky Fashion') + ' / WHOLESALE CLOTHING'}</p><h2>{content.retailer_section?.title || 'For your store. For your customers.'}</h2>
            <p>{content.retailer_section?.description || 'Explore the collection and manage orders through your retailer account. Contact the store to confirm wholesale terms, size packs and availability.'}</p>
            <div className="enzo-cta-group">{enquiry ? <a className="enzo-cta-primary" href={enquiry}>{content.retailer_section?.contact_button_text || 'Discuss your wholesale order'}<ArrowRight size={17} aria-hidden="true" /></a> : <Link className="enzo-cta-primary" href={enzoUrl(store, 'register')}>{content.retailer_section?.button_text || 'Create your account'}<ArrowRight size={17} aria-hidden="true" /></Link>}<Link className="enzo-cta-secondary" href={enzoUrl(store, 'login')}>Retailer sign in</Link></div>
        </div></section>}
    </div>;
}
