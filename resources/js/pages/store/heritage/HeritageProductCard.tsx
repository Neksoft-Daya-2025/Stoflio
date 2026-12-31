import CatalogPurchase from '@/components/store/CatalogPurchase';
import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { useCart } from '@/contexts/CartContext';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import { getProductCardData, type HeritageCardProduct } from './product-card-data';
import './home.css';

type Props = {
    product: HeritageCardProduct;
    store: any;
    storeSettings: Parameters<typeof formatCurrency>[1];
    currencies: Parameters<typeof formatCurrency>[2];
    layout?: 'grid' | 'list';
};

export default function HeritageProductCard({ product, store, storeSettings, currencies, layout = 'grid' }: Props) {
    const data = getProductCardData(product);
    const { addToCart } = useCart();
    const [busy, setBusy] = useState(false);
    const [hoverFailed, setHoverFailed] = useState(false);
    useEffect(() => setHoverFailed(false), [data.secondary]);
    const custom = store.enable_custom_domain || store.enable_custom_subdomain;
    const href = generateStoreUrl('store.product' + (custom ? '.custom' : ''), store, { id: product.id });
    const actionLabel = (data.canAdd ? 'Add to cart: ' : data.hasOptions ? 'Choose options: ' : 'View product: ') + product.name;
    const money = (value: number) => formatCurrency(value, storeSettings, currencies);

    async function quickAdd() {
        if (busy) return;
        setBusy(true);
        try { await addToCart(product); }
        finally { setBusy(false); }
    }

    return <article className={'merch-product' + (layout === 'list' ? ' heritage-card-list' : '')}>
        <div className="merch-photo">
            <Link href={href}>
                <img src={data.image ? getImageUrl(data.image, 'card') : undefined} alt={product.name} loading="lazy" decoding="async" />
                {data.secondary && !hoverFailed && <img className="merch-hover-image" src={getImageUrl(data.secondary, 'card')} alt="" aria-hidden="true" loading="lazy" decoding="async" onError={() => setHoverFailed(true)} />}
            </Link>
            {data.canAdd ? <CatalogPurchase productName={product.name}><button type="button" className="merch-options" aria-label={actionLabel} title="Add to cart" aria-busy={busy} disabled={busy} onClick={quickAdd}>+</button></CatalogPurchase>
                : <Link className="merch-options" href={href} aria-label={actionLabel} title={data.hasOptions ? 'Choose options' : 'View product'}>+</Link>}
            {data.ribbon && <Link className="merch-ribbon" href={href}>{data.ribbon}</Link>}
            {data.badge && <span className="merch-badge">{data.badge}</span>}
        </div>
        <div className="heritage-card-body">
            <Link className="merch-name" href={href}>{product.name}</Link>
            <div className="merch-prices">{data.sale !== null ? <><strong>{money(data.sale)}</strong><del>{money(data.price)}</del></> : money(data.price)}</div>
            {data.sale !== null && <span className="merch-discount">{data.discount}% off</span>}
        </div>
    </article>;
}
