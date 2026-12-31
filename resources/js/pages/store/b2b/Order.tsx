import { readBasket, saveBasket, type B2BItem } from '@/components/store/b2b-basket';
import { getImageUrl } from '@/utils/image-helper';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import './b2b.css';
export default function BusinessOrder({ store, customer, business, image, returnProductUrl }: any) {
    const [items, setItems] = useState<B2BItem[]>([]);
    const [signedIn, setSignedIn] = useState(!!customer);
    const [profile, setProfile] = useState(business);
    const [mode, setMode] = useState<'register' | 'login'>('register');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [done, setDone] = useState<any>(null);
    const key = useRef('');
    const api = `/api/b2b/${encodeURIComponent(store.slug)}`;
    const [fields, setFields] = useState({
        first_name: customer?.first_name || '',
        last_name: customer?.last_name || '',
        email: customer?.email || '',
        phone: customer?.phone || '',
        company: business?.company || '',
        kvk: business?.kvk || '',
        vat: business?.vat || '',
        password: '',
        password_confirmation: '',
        consent: false,
        website: '',
    });
    const [delivery, setDelivery] = useState({ address: '', postal_code: '', city: '', country: 'NL' });
    const [notes, setNotes] = useState('');
    useEffect(() => {
        setItems(readBasket(store.id));
        key.current = crypto.randomUUID();
    }, [store.id]);
    function changeItems(next: B2BItem[]) {
        setError('');
        try {
            saveBasket(store.id, next);
            setItems(next);
            key.current = crypto.randomUUID();
        } catch {
            setError('Your browser could not save the order. Please enable site storage.');
        }
    }
    function failure(e: any) {
        setError(
            String(Object.values(e.response?.data?.errors || {}).flat()[0] || e.response?.data?.message || 'Unable to continue. Please try again.'),
        );
    }
    async function account(e: FormEvent) {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            const r = await axios.post(api + (signedIn ? '/profile' : mode === 'login' ? '/login' : '/register'), fields);
            if (r.data.csrf_token) {
                document.querySelector('meta[name="csrf-token"]')?.setAttribute('content', r.data.csrf_token);
                if ((window as any).page?.props) (window as any).page.props.csrf_token = r.data.csrf_token;
            }
            if (returnProductUrl && r.data.business) {
                window.location.assign(returnProductUrl);
                return;
            }
            setSignedIn(true);
            setProfile(r.data.business);
            if (r.data.customer) setFields((f) => ({ ...f, ...r.data.customer }));
            setFields((f) => ({ ...f, password: '', password_confirmation: '' }));
        } catch (e) {
            failure(e);
        } finally {
            setBusy(false);
        }
    }
    async function order(e: FormEvent) {
        e.preventDefault();
        if (busy || !items.length) return;
        setBusy(true);
        setError('');
        try {
            const r = await axios.post(api + '/orders', {
                request_key: key.current,
                items: items.map(({ product_id, quantity, selected_options }) => ({ product_id, quantity, selected_options })),
                delivery,
                notes,
                website: '',
            });
            setDone(r.data);
            try {
                saveBasket(store.id, []);
            } catch {
                /* The submitted order remains saved on the server. */
            }
            setItems([]);
        } catch (e) {
            failure(e);
        } finally {
            setBusy(false);
        }
    }
    const field = (name: keyof typeof fields, label: string, type = 'text', required = true) => (
        <label>
            {label}
            {required && <span aria-hidden="true"> *</span>}
            <input
                name={name}
                type={type}
                value={String(fields[name])}
                onChange={(e) => setFields((f) => ({ ...f, [name]: e.target.value }))}
                required={required}
                maxLength={name === 'kvk' ? 8 : name === 'password' || name === 'password_confirmation' ? 128 : 254}
                minLength={name === 'password' && mode === 'register' ? 10 : undefined}
                autoComplete={
                    name === 'password'
                        ? mode === 'login'
                            ? 'current-password'
                            : 'new-password'
                        : name === 'password_confirmation'
                          ? 'new-password'
                          : name === 'email'
                            ? 'email'
                            : name === 'first_name'
                              ? 'given-name'
                              : name === 'last_name'
                                ? 'family-name'
                                : name === 'phone'
                                  ? 'tel'
                                  : 'off'
                }
            />
        </label>
    );
    return (
        <div className="vf-b2b">
            <Head title={`Business order · ${store.name}`} />
            <header>
                <Link href={`/${store.slug}`}>{store.name}</Link>
                <Link href={`/${store.slug}/product-list`}>Continue browsing →</Link>
            </header>
            <main>
                {done ? (
                    <section className="vf-b2b-success" role="status">
                        <h1>Thank you for your order.</h1>
                        <p>{done.message}</p>
                        <p>
                            Order reference: <strong>{done.reference}</strong>
                        </p>
                        <Link href={`/${store.slug}`}>Back to the store</Link>
                    </section>
                ) : (
                    <>
                        <section className="vf-b2b-account">
                            <div className="vf-b2b-photo">
                                {image && <img src={getImageUrl(image)} alt={`${store.name} collection`} />}
                                <div>
                                    <p>FOR INDEPENDENT RETAILERS</p>
                                    <h2>
                                        Your business.
                                        <br />
                                        Our next collection.
                                    </h2>
                                </div>
                            </div>
                            <div className="vf-b2b-account-form">
                                {!signedIn || !profile ? (
                                    <>
                                        <h1>
                                            {signedIn
                                                ? 'Complete your business details'
                                                : mode === 'login'
                                                  ? 'Business account login'
                                                  : 'Create your business account'}
                                        </h1>
                                        <p>Register your official business name, KVK and VAT details before placing a B2B order.</p>
                                        {!signedIn && (
                                            <div className="vf-b2b-tabs">
                                                <button
                                                    type="button"
                                                    aria-pressed={mode === 'register'}
                                                    onClick={() => {
                                                        setMode('register');
                                                        setError('');
                                                    }}
                                                >
                                                    Register business
                                                </button>
                                                <button
                                                    type="button"
                                                    aria-pressed={mode === 'login'}
                                                    onClick={() => {
                                                        setMode('login');
                                                        setError('');
                                                    }}
                                                >
                                                    Already registered? Log in
                                                </button>
                                            </div>
                                        )}
                                        <form onSubmit={account}>
                                            {(signedIn || mode === 'register') && (
                                                <div className="vf-b2b-two">
                                                    {field('first_name', 'First name')}
                                                    {field('last_name', 'Last name')}
                                                </div>
                                            )}
                                            {!signedIn && field('email', 'Business email', 'email')}
                                            {(signedIn || mode === 'register') && (
                                                <>
                                                    {field('company', 'Official business name (as registered at KVK)')}
                                                    {field('kvk', 'KVK number (8 digits)')}
                                                    {field('vat', 'BTW / VAT number')}
                                                    {!signedIn && field('phone', 'Phone (optional)', 'tel', false)}
                                                </>
                                            )}
                                            {!signedIn && field('password', 'Password', 'password')}
                                            {!signedIn && mode === 'register' && field('password_confirmation', 'Confirm password', 'password')}
                                            {(signedIn || mode === 'register') && (
                                                <label className="vf-b2b-consent">
                                                    <input
                                                        type="checkbox"
                                                        checked={fields.consent}
                                                        onChange={(e) => setFields((f) => ({ ...f, consent: e.target.checked }))}
                                                        required
                                                    />
                                                    I confirm these business details are correct and consent to being contacted about my B2B orders.
                                                </label>
                                            )}
                                            <div hidden aria-hidden="true">
                                                <label>
                                                    Website
                                                    <input
                                                        tabIndex={-1}
                                                        name="website"
                                                        value={fields.website}
                                                        onChange={(e) => setFields((f) => ({ ...f, website: e.target.value }))}
                                                    />
                                                </label>
                                            </div>
                                            <button disabled={busy}>
                                                {busy
                                                    ? 'Please wait…'
                                                    : signedIn
                                                      ? 'Save business details'
                                                      : mode === 'login'
                                                        ? 'Log in'
                                                        : 'Create business account'}
                                            </button>
                                            <p className="vf-b2b-hint">
                                                Business details are recorded for your orders. KVK and VAT registration are not automatically
                                                verified.
                                            </p>
                                        </form>
                                    </>
                                ) : (
                                    <div className="vf-b2b-profile">
                                        <p>BUSINESS ACCOUNT</p>
                                        <h1>{profile.company}</h1>
                                        <p>
                                            {profile.first_name} {profile.last_name} · {profile.email}
                                        </p>
                                        <dl>
                                            <div>
                                                <dt>KVK</dt>
                                                <dd>{profile.kvk}</dd>
                                            </div>
                                            <div>
                                                <dt>VAT</dt>
                                                <dd>{profile.vat}</dd>
                                            </div>
                                        </dl>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setFields((f) => ({
                                                    ...f,
                                                    company: profile.company,
                                                    kvk: profile.kvk,
                                                    vat: profile.vat,
                                                    consent: false,
                                                }));
                                                setProfile(null);
                                            }}
                                        >
                                            Edit business details
                                        </button>
                                    </div>
                                )}
                            </div>
                        </section>
                        <section className="vf-b2b-order">
                            <h2>Your B2B order</h2>
                            <p>Review quantities and delivery details. {store.name} will confirm availability and terms after submission.</p>
                            {!items.length ? (
                                <p>Your order is empty. Open a product and choose “Add to B2B order”.</p>
                            ) : (
                                <>
                                    <div className="vf-b2b-lines">
                                        {items.map((item, i) => (
                                            <article key={i}>
                                                <div>
                                                    <Link href={`/${store.slug}/product/${item.product_id}`}>{item.name}</Link>
                                                    <p>
                                                        {Object.entries(item.selected_options)
                                                            .map(([k, v]) => `${k}: ${v}`)
                                                            .join(' · ')}
                                                    </p>
                                                </div>
                                                <label>
                                                    Quantity
                                                    <input
                                                        type="number"
                                                        min={1}
                                                        max={1000}
                                                        step={1}
                                                        value={item.quantity}
                                                        onChange={(e) =>
                                                            changeItems(
                                                                items.map((x, n) => (n === i ? { ...x, quantity: Number(e.target.value) } : x)),
                                                            )
                                                        }
                                                    />
                                                </label>
                                                <button type="button" onClick={() => changeItems(items.filter((_, n) => n !== i))}>
                                                    Remove
                                                </button>
                                            </article>
                                        ))}
                                    </div>
                                    {signedIn && profile ? (
                                        <form onSubmit={order}>
                                            <h3>Delivery details</h3>
                                            <label>
                                                Street and house number
                                                <input
                                                    value={delivery.address}
                                                    maxLength={255}
                                                    required
                                                    autoComplete="street-address"
                                                    onChange={(e) => setDelivery((d) => ({ ...d, address: e.target.value }))}
                                                />
                                            </label>
                                            <div className="vf-b2b-two">
                                                <label>
                                                    Postal code
                                                    <input
                                                        value={delivery.postal_code}
                                                        maxLength={20}
                                                        required
                                                        autoComplete="postal-code"
                                                        onChange={(e) => setDelivery((d) => ({ ...d, postal_code: e.target.value }))}
                                                    />
                                                </label>
                                                <label>
                                                    City
                                                    <input
                                                        value={delivery.city}
                                                        maxLength={120}
                                                        required
                                                        autoComplete="address-level2"
                                                        onChange={(e) => setDelivery((d) => ({ ...d, city: e.target.value }))}
                                                    />
                                                </label>
                                            </div>
                                            <label>
                                                Country code
                                                <input
                                                    value={delivery.country}
                                                    minLength={2}
                                                    maxLength={2}
                                                    required
                                                    autoComplete="country"
                                                    onChange={(e) => setDelivery((d) => ({ ...d, country: e.target.value.toUpperCase() }))}
                                                />
                                            </label>
                                            <label>
                                                Order notes (optional)
                                                <textarea value={notes} maxLength={2000} rows={3} onChange={(e) => setNotes(e.target.value)} />
                                            </label>
                                            <button
                                                disabled={
                                                    busy || items.some((i) => !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 1000)
                                                }
                                            >
                                                {busy ? 'Submitting…' : 'Submit B2B order'}
                                            </button>
                                            <p>No payment is collected here. The store will confirm your order directly.</p>
                                        </form>
                                    ) : (
                                        <p className="vf-b2b-login-note">Complete your business registration or log in above to submit this order.</p>
                                    )}
                                </>
                            )}
                        </section>
                        {error && (
                            <p className="vf-b2b-error" role="alert">
                                {error}
                            </p>
                        )}
                    </>
                )}
            </main>
        </div>
    );
}
