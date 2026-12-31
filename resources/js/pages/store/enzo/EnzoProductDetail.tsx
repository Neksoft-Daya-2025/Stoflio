import { useEffect, useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { useCart } from '@/contexts/CartContext';
import CatalogPurchase from '@/components/store/CatalogPurchase';
import ProductVideo from '@/components/store/ProductVideo';
import { formatCurrency } from '@/utils/currency-formatter';
import { getImageUrl } from '@/utils/image-helper';
import { enzoUrl } from './EnzoChrome';
import { getProductCardData } from '../heritage/product-card-data';
import './enzo.css';

function list(value: any): any[] {
    if (Array.isArray(value)) return value;
    try { const parsed = JSON.parse(value || '[]'); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}

function colourSwatchImage(variants: any[], options: any[], colourField: string, colour: string) {
    const parts = variants.map(variant => {
        const values = variant.name === colourField ? [colour] : list(variant.values);
        return '(?:' + values.map(value => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')';
    });
    const names = [' - ', '-'].map(separator => new RegExp('^' + parts.join(separator) + '$', 'i'));
    const option = options.find(option => {
        const name = String(option.name || option.variant || '');
        return (option.image || list(option.images)[0]) && names.some(pattern => pattern.test(name));
    });
    return option?.image || list(option?.images)[0];
}

export function productSelection(product: any, selected: Record<string, string>) {
    const variants = list(product.variants);
    const complete = variants.every(variant => Array.isArray(variant.values) && variant.values.includes(selected[variant.name]));
    const parts = variants.map(variant => selected[variant.name]);
    const names = [parts.join(' - '), parts.join('-')].map(name => name.toLowerCase());
    const options = list(product.variant_options);
    const option = complete && variants.length ? options.find(option => names.includes(String(option.name || option.variant || '').toLowerCase())) : undefined;
    // A single-value size need not be clicked just to preview a colour photo.
    const previewParts = variants.map(variant => selected[variant.name] || (variant.values?.length === 1 ? variant.values[0] : ''));
    const previewNames = [previewParts.join(' - '), previewParts.join('-')].map(name => name.toLowerCase());
    const preview = variants.length && previewParts.every(Boolean) ? options.find(option => previewNames.includes(String(option.name || option.variant || '').toLowerCase())) : undefined;
    const price = Number(option?.price) > 0 ? Number(option.price) : Number(product.price);
    const candidate = Number(option ? option.sale_price : product.sale_price);
    const sale = candidate > 0 && candidate < price ? candidate : null;
    const stock = Number(option?.stock ?? option?.quantity ?? product.stock ?? 0);
    return { variants, complete, price, sale, stock, image: preview?.image || list(preview?.images)[0], available: product.is_active !== false && stock > 0 && (!variants.length || !options.length || !!option) };
}

/** Uses the existing product, variant, stock and cart APIs; no separate Enzo catalogue. */
export default function EnzoProductDetail({ product, store, relatedProducts = [], storeSettings = {}, currencies = [] }: any) {
    const { catalogMode, b2bMode } = usePage<any>().props;
    const { addToCart } = useCart();
    const [selected, setSelected] = useState<Record<string, string>>({});
    const [quantity, setQuantity] = useState(1);
    const [activeImage, setActiveImage] = useState(0);
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState('');
    useEffect(() => { setSelected({}); setQuantity(1); setActiveImage(0); setNotice(''); }, [product.id]);
    const selection = productSelection(product, selected);
    const colourVariant = store.slug === 'vicky-fashion'
        ? selection.variants.find(variant => /^colou?r$/i.test(variant.name))
        : undefined;
    const options = list(product.variant_options);
    const swatches = new Map<string, string>(
        list(colourVariant?.values).map(value => [
            value, colourSwatchImage(selection.variants, options, colourVariant.name, value),
        ]),
    );
    const selectedColour = selected[colourVariant?.name];
    const previewImage = selection.image || swatches.get(selectedColour);
    const images = useMemo(() => [...new Set<string>([product.cover_image, ...(product.images || '').split(','), previewImage].map(image => image?.trim()).filter(Boolean))], [product.cover_image, product.images, previewImage]);
    useEffect(() => {
        if (previewImage) setActiveImage(images.indexOf(previewImage.trim()));
    }, [images, previewImage]);
    const money = (amount: number) => formatCurrency(amount, storeSettings, currencies);
    const catalog = enzoUrl(store, 'products');
    async function add() {
        if (busy || !selection.complete || !selection.available || quantity > selection.stock) return;
        setBusy(true); setNotice('');
        try { const added = await addToCart(product, selected, quantity); setNotice(added ? 'Added to your order bag.' : 'Unable to add this item. Please try again.'); }
        catch { setNotice('Unable to add this item. Please try again.'); }
        finally { setBusy(false); }
    }
    return <div className="enzo-product-page enzo-container">
        <nav className="enzo-product-breadcrumb" aria-label="Breadcrumb"><Link href={enzoUrl(store, 'home')}>Home</Link><span>/</span><Link href={catalog}>All clothing</Link><span>/</span><span aria-current="page">{product.name}</span></nav>
        <div className="enzo-product-detail-grid">
            <section className="enzo-product-gallery" aria-label={`${product.name} images`}>
                <div className="enzo-product-main-photo">{product.video_url && activeImage === images.length ? <ProductVideo key={product.video_url} src={product.video_url} poster={product.cover_image} name={product.name} /> : images.length ? <img src={getImageUrl(images[activeImage] || images[0])} alt={product.name} fetchPriority="high" /> : <p>Image coming soon</p>}</div>
                {(images.length > 1 || product.video_url) && <div className="enzo-product-thumbnails">{images.map((image, index) => <button type="button" key={image} onClick={() => setActiveImage(index)} aria-label={`View image ${index + 1}`} aria-pressed={activeImage === index}><img src={getImageUrl(image)} alt="" loading="lazy" /></button>)}{product.video_url && <button type="button" className="enzo-video-thumbnail" onClick={() => setActiveImage(images.length)} aria-label={`Watch ${product.name} video`} aria-pressed={activeImage === images.length}><span aria-hidden="true">▶</span><span>Video</span></button>}</div>}
            </section>
            <section className="enzo-product-information" aria-labelledby="enzo-product-name">
                <p className="enzo-eyebrow">{product.category?.name || `${store.name || 'Vicky Fashion'} collection`}</p>
                <h1 id="enzo-product-name">{product.name}</h1>
                {product.sku && <p className="enzo-product-sku">Style reference · {product.sku}</p>}
                <div className="enzo-detail-price">{catalogMode ? <span>Enquire for price</span> : <>{selection.sale !== null && <del>{money(selection.price)}</del>}<span>{money(selection.sale ?? selection.price)}</span></>}</div>
                <p className="enzo-detail-intro">Explore the style, choose your options and {catalogMode ? 'contact our team about your wholesale requirements.' : 'add it to your wholesale order.'}</p>
                {selection.variants.map(variant => (
                    <fieldset className="enzo-product-options" key={variant.name}>
                        <legend>{variant.name}</legend>
                        <div>{list(variant.values).map((value: string) => {
                            const image = variant === colourVariant ? swatches.get(value) : undefined;
                            return <button
                                type="button"
                                key={value}
                                className={image ? 'enzo-colour-swatch' : undefined}
                                aria-label={image ? value : undefined}
                                title={image ? value : undefined}
                                aria-pressed={selected[variant.name] === value}
                                onClick={() => {
                                    setSelected(current => ({ ...current, [variant.name]: value }));
                                    setQuantity(1);
                                    setNotice('');
                                }}
                            >{image ? <img src={getImageUrl(image)} alt="" /> : value}</button>;
                        })}</div>
                        {variant === colourVariant && swatches.get(selectedColour) && (
                            <p className="enzo-selected-colour">{selectedColour}</p>
                        )}
                    </fieldset>
                ))}
                {(!catalogMode || b2bMode) && <div className="enzo-product-order"><label htmlFor="enzo-quantity">Quantity</label><input id="enzo-quantity" type="number" min={1} max={selection.stock > 0 ? selection.stock : 1} value={quantity} onChange={event => setQuantity(Math.max(1, Math.min(selection.stock || 1, Math.floor(Number(event.target.value) || 1))))} /><p>{!selection.complete ? 'Choose your options to check availability.' : selection.available ? 'Available to order' : 'Currently unavailable'}</p></div>}
                <div className="enzo-detail-actions"><CatalogPurchase productName={product.name} selectedOptions={selected} quantity={quantity} available={selection.available && quantity <= selection.stock}><button type="button" className="enzo-cta-primary" onClick={add} disabled={busy || !selection.complete || !selection.available}>{busy ? 'Adding…' : !selection.complete ? 'Choose options' : selection.available ? 'Add to order bag' : 'Currently unavailable'}</button></CatalogPurchase><Link className="enzo-cta-secondary" href={catalog}>Continue browsing</Link></div>
                <p role="status" aria-live="polite" className="enzo-product-notice">{notice}</p>
                {[['Description', product.description], ['Product details', product.details], ['Specifications', product.specifications]].filter(([, text]) => !!text).map(([title, text], index) => <details className="enzo-product-accordion" key={title} open={index === 0}><summary>{title}</summary><div>{String(text).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')}</div></details>)}
            </section>
        </div>
        {!!relatedProducts.length && <section className="enzo-related-products"><div className="enzo-catalog-heading"><h2>Complete your collection</h2><Link className="enzo-view-all" href={catalog}>View all</Link></div><div className="enzo-related-grid">{relatedProducts.slice(0, 4).map((item: any) => { const data = getProductCardData(item); const href = enzoUrl(store, 'product', { id: item.id }); return <article className="enzo-product" key={item.id}><Link className="enzo-product-image" href={href}>{data.image && <img src={getImageUrl(data.image)} alt={item.name} loading="lazy" />}</Link><h3><Link href={href}>{item.name}</Link></h3><p className="enzo-product-price">{catalogMode ? 'Enquire for price' : money(data.sale ?? data.price)}</p></article>; })}</div></section>}
    </div>;
}

