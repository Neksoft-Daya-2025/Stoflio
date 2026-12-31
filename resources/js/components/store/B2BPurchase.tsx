import { Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import { ShoppingBag, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { addBasket } from './b2b-basket';
import './b2b-purchase.css';
export default function B2BPurchase({
    store,
    product,
    selectedOptions,
    quantity,
    missing,
    available = true,
}: {
    store: any;
    product: any;
    selectedOptions: Record<string, string>;
    quantity: number;
    missing: string[];
    available?: boolean;
}) {
    const [error, setError] = useState('');
    const [added, setAdded] = useState<{ name: string; quantity: number; options: Record<string, string> } | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const id = useId();
    useEffect(() => {
        if (added && !dialog.current?.open) dialog.current?.showModal();
    }, [added]);
    const [busy, setBusy] = useState(false);
    const { canAddBusinessCart } = usePage<{ canAddBusinessCart?: boolean }>().props;
    const canAddToCart = store.slug !== 'vicky-fashion' || canAddBusinessCart === true;
    const orderUrl = `/${encodeURIComponent(store.slug)}/business-order`;
    const api = `/api/b2b/${encodeURIComponent(store.slug)}`;
    function valid() {
        if (missing.length) {
            setError(`Please choose ${missing.join(' and ')} above.`);
            return false;
        }
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
            setError('Choose a quantity from 1 to 1,000.');
            return false;
        }
        setError('');
        return true;
    }
    async function whatsapp() {
        if (!valid() || busy) return;
        const popup = window.open('about:blank', '_blank');
        if (popup) popup.opener = null;
        setBusy(true);
        try {
            const r = await axios.post(api + '/whatsapp', { product_id: product.id, quantity, selected_options: selectedOptions });
            if (popup) popup.location.href = r.data.url;
            else window.location.href = r.data.url;
        } catch (e: any) {
            popup?.close();
            setError(
                String(
                    Object.values(e.response?.data?.errors || {}).flat()[0] ||
                        e.response?.data?.message ||
                        'Unable to open WhatsApp. Please try again.',
                ),
            );
        } finally {
            setBusy(false);
        }
    }
    return (
        <div className="catalog-enquiry">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button
                    type="button"
                    className="catalog-enquiry-button b2b-whatsapp-button"
                    aria-label="Enquire now on WhatsApp"
                    onClick={whatsapp}
                    disabled={busy}
                >
                    <FaWhatsapp className="b2b-whatsapp-icon" aria-hidden="true" />
                    {busy ? 'Opening…' : 'Enquire now'}
                </button>
                {canAddToCart ? <button
                    type="button"
                    className="catalog-enquiry-button"
                    disabled={!available || product.stock === 0}
                    onClick={() => {
                        if (!valid()) return;
                        try {
                            addBasket(store.id, { product_id: product.id, name: product.name, quantity, selected_options: { ...selectedOptions } });
                            setAdded({ name: product.name, quantity, options: { ...selectedOptions } });
                        } catch (e: any) {
                            setError(e.message);
                        }
                    }}
                >
                    <ShoppingBag size={18} aria-hidden="true" />
                    Add to cart
                </button> : (
                    <Link className="catalog-enquiry-button" href={`${orderUrl}?product=${encodeURIComponent(product.id)}`}>
                        Order now
                    </Link>
                )}
            </div>
            <dialog
                ref={dialog}
                className="b2b-cart-dialog"
                aria-labelledby={`${id}-title`}
                aria-describedby={`${id}-description`}
                onClose={() => setAdded(null)}
            >
                <button className="b2b-cart-close" type="button" aria-label="Close cart confirmation" onClick={() => dialog.current?.close()}>
                    <X size={20} />
                </button>
                {added && (
                    <div className="b2b-cart-confirmation">
                        <span className="b2b-cart-mark">
                            <ShoppingBag size={25} aria-hidden="true" />
                        </span>
                        <h2 id={`${id}-title`}>Added to cart</h2>
                        <p id={`${id}-description`}>Your selection is saved in your {store.name} cart.</p>
                        <div className="b2b-cart-item">
                            <h3>{added.name}</h3>
                            <dl>
                                {Object.entries(added.options).map(([name, value]) => (
                                    <div key={name}>
                                        <dt>{name}</dt>
                                        <dd>{value}</dd>
                                    </div>
                                ))}
                                <div>
                                    <dt>Quantity added</dt>
                                    <dd>{added.quantity}</dd>
                                </div>
                            </dl>
                        </div>
                        {store.slug !== 'vicky-fashion' && <p className="b2b-cart-information">
                            A business account with your company, KVK and VAT details is required to place your order. You can register or log in when
                            you continue.
                        </p>}
                        <div className="b2b-cart-actions">
                            <button type="button" onClick={() => dialog.current?.close()}>
                                Continue shopping
                            </button>
                            <Link href={orderUrl} onClick={() => dialog.current?.close()}>
                                View cart & continue →
                            </Link>
                        </div>
                    </div>
                )}
            </dialog>
            {missing.length > 0 && <p>Please choose {missing.join(' and ')} above.</p>}
            {error && <p role="alert">{error}</p>}
        </div>
    );
}
