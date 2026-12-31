import { Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import B2BPurchase from './B2BPurchase';

/** Per-store B2B WhatsApp/order flow, with the existing website enquiry flow retained for other stores. */
export default function CatalogPurchase({
    children,
    productName,
    productId,
    selectedOptions = {},
    quantity = 1,
    available = true,
}: {
    children?: ReactNode;
    productName?: string;
    productId?: number;
    selectedOptions?: Record<string, string>;
    quantity?: number;
    available?: boolean;
}) {
    const { catalogMode, b2bMode, product, store } = usePage<any>().props;
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const id = useId();
    if (!catalogMode && !b2bMode) return <>{children}</>;
    const base = store?.enable_custom_domain || store?.enable_custom_subdomain ? '' : `/${store?.slug}`;
    if (!product)
        return (
            <Link className="catalog-enquiry-button" href={`${base}/product${productId ? `/${productId}` : '-list'}`}>
                Enquire now
            </Link>
        );
    const variants = Array.isArray(product.variants) ? product.variants : JSON.parse(product.variants || '[]');
    const missing = variants.filter((v: any) => !selectedOptions[v.name]).map((v: any) => v.name);
    if (b2bMode)
        return (
            <B2BPurchase
                store={store}
                product={product}
                selectedOptions={selectedOptions}
                quantity={quantity}
                available={available}
                missing={missing}
            />
        );
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        if (missing.length) {
            setError(`Please choose ${missing.join(' and ')} above.`);
            return;
        }
        const form = event.currentTarget;
        const fields = new FormData(form);
        setBusy(true);
        setError('');
        try {
            const response = await axios.post('/api/product-enquiries', {
                store_slug: store.slug,
                product_id: product.id,
                selected_options: selectedOptions,
                ...Object.fromEntries(fields.entries()),
            });
            setSuccess(`${response.data.message} Reference #${response.data.reference}.`);
            form.reset();
        } catch (e: any) {
            const errors = e.response?.data?.errors;
            setError(
                errors
                    ? String(Object.values(errors).flat()[0])
                    : e.response?.status === 429
                      ? 'Too many enquiries. Please wait a minute and try again.'
                      : 'Unable to submit. Please try again.',
            );
        } finally {
            setBusy(false);
        }
    }
    return (
        <div className="catalog-enquiry">
            <button type="button" className="catalog-enquiry-button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
                Enquire now
            </button>
            {open && (
                <div id={id} className="catalog-enquiry-panel">
                    <h2>Enquire about {productName || product.name}</h2>
                    <p>
                        {Object.entries(selectedOptions)
                            .map(([name, value]) => `${name}: ${value}`)
                            .join(' · ')}
                    </p>
                    {missing.length > 0 && <p>Please choose {missing.join(' and ')} above.</p>}
                    {success ? (
                        <p role="status">{success}</p>
                    ) : (
                        <form onSubmit={submit} className="catalog-enquiry-form">
                            <label htmlFor={`${id}-name`}>
                                Your name
                                <input id={`${id}-name`} name="name" required maxLength={120} autoComplete="name" />
                            </label>
                            <label htmlFor={`${id}-email`}>
                                Email address
                                <input id={`${id}-email`} name="email" type="email" required maxLength={255} autoComplete="email" />
                            </label>
                            <label htmlFor={`${id}-phone`}>
                                Phone (optional)
                                <input id={`${id}-phone`} name="phone" type="tel" maxLength={50} autoComplete="tel" />
                            </label>
                            <label htmlFor={`${id}-company`}>
                                Company (optional)
                                <input id={`${id}-company`} name="company" maxLength={160} autoComplete="organization" />
                            </label>
                            <label htmlFor={`${id}-message`}>
                                Your enquiry
                                <textarea id={`${id}-message`} name="message" rows={4} maxLength={4000} />
                            </label>
                            <div style={{ display: 'none' }} aria-hidden="true">
                                <label>
                                    Website
                                    <input name="website" tabIndex={-1} autoComplete="off" />
                                </label>
                            </div>
                            <p>Your contact details and selected product options will be sent to the store to answer your enquiry.</p>
                            {error && <p role="alert">{error}</p>}
                            <button className="catalog-enquiry-button" type="submit" disabled={busy || missing.length > 0}>
                                {busy ? 'Sending…' : 'Send enquiry'}
                            </button>
                        </form>
                    )}
                </div>
            )}
        </div>
    );
}
