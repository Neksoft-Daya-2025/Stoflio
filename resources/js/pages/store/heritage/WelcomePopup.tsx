import { useEffect, useState, type FormEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import axios from 'axios';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { safeUrl } from './content';
import './home.css';

export default function WelcomePopup({ store, content }: { store: { name?: string; slug?: string; logo?: string }; content: Record<string, any> }) {
    const settings = content.welcome_popup || {};
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState('');
    const [code, setCode] = useState('');
    const [joined, setJoined] = useState(false);
    const [errors, setErrors] = useState<Record<string, string[]>>({});
    const storageKey = `welcome-popup-${store.slug}`;
    useEffect(() => {
        if (!store.slug || settings.visible !== true || /cart|checkout|store-login|store-register|store-forgot/.test(location.pathname)) return;
        try { if (Number(localStorage.getItem(storageKey)) > Date.now()) return; } catch { /* Storage may be unavailable in private browsing. */ }
        const timer = window.setTimeout(() => setOpen(true), 5000);
        return () => window.clearTimeout(timer);
    }, [store.slug, settings.visible, storageKey]);
    function close() {
        setOpen(false);
        try { localStorage.setItem(storageKey, String(Date.now() + 7 * 86400000)); } catch { /* Closing still works without storage. */ }
    }
    async function subscribe(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const form = new FormData(event.currentTarget);
        const day = String(form.get('day') || ''), month = String(form.get('month') || ''), year = String(form.get('year') || '');
        if ((day || month || year) && !(day && month && year)) { setStatus('Please complete all three birthday fields, or leave them blank.'); return; }
        setBusy(true); setStatus(''); setErrors({});
        try {
            const response = await axios.post(route('api.newsletter.subscribe'), {
                email: form.get('email'), store_slug: store.slug, source: 'welcome_popup',
                phone: form.get('phone') ? `${form.get('dial_code')}${form.get('phone')}` : null,
                birth_date: year ? `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}` : null,
                email_consent: form.get('email_consent') === 'on', sms_consent: form.get('sms_consent') === 'on',
            });
            if (response.data.success) { try { localStorage.setItem(storageKey, String(Date.now() + 7 * 86400000)); } catch {} setJoined(true); setCode(response.data.coupon_code || ''); setStatus(response.data.message); }
        } catch (error: any) {
            setErrors(error.response?.data?.errors || {});
            setStatus(error.response?.data?.message || 'Unable to subscribe. Please try again.');
        } finally { setBusy(false); }
    }
    const privacy = safeUrl(settings.privacy_link || `/${store.slug}/page/privacy-policy`);
    const terms = safeUrl(settings.terms_link || `/${store.slug}/page/terms-of-service`);
    return <Dialog.Root open={open} onOpenChange={value => { if (!value) close(); }}><Dialog.Portal>
        <Dialog.Overlay className="heritage-welcome-overlay" />
        <Dialog.Content className="heritage-welcome" aria-describedby="welcome-description">
            <div className="welcome-image"><img src={safeUrl(settings.image, true)} alt="Bobby Suthar embroidered occasionwear" /></div>
            <div className="welcome-body">
                {safeUrl(store.logo, true) && <img className="welcome-logo" src={safeUrl(store.logo, true)} alt={store.name || 'Bobby Suthar'} />}
                <Dialog.Title>{settings.heading || 'Sign Up & Get ₹1,000 Off Your First Order'}</Dialog.Title>
                <Dialog.Description id="welcome-description">{settings.text || 'Welcome to Bobby Suthar. Discover new collections, exclusive offers and occasionwear made for you.'}</Dialog.Description>
                {joined ? <div className="welcome-success" role="status"><p>{status}</p>{code && <><strong>{code}</strong><p>Sign in with your subscribed email and enter this code in your bag. Valid once, on your first order, for 30 days.</p><a href={generateStoreUrl('store.login', store)}>Sign in to use your offer</a></>}<button onClick={close}>Continue shopping</button></div> : <form onSubmit={subscribe}>
                    <label className="welcome-sr" htmlFor="welcome-email">Email address</label>
                    <input id="welcome-email" name="email" type="email" autoComplete="email" placeholder="Email address*" required maxLength={255} aria-invalid={!!errors.email} />
                    <div className="welcome-phone"><label className="welcome-sr" htmlFor="welcome-dial">Country calling code</label><select id="welcome-dial" name="dial_code" defaultValue="+91"><option value="+91">🇮🇳 +91</option><option value="+1">🇺🇸 +1</option><option value="+44">🇬🇧 +44</option><option value="+971">🇦🇪 +971</option><option value="+61">🇦🇺 +61</option><option value="+65">🇸🇬 +65</option></select><label className="welcome-sr" htmlFor="welcome-phone">Phone number (optional)</label><input id="welcome-phone" name="phone" type="tel" autoComplete="tel-national" placeholder="Phone number" pattern="[0-9]{7,12}" maxLength={12} /></div>
                    <fieldset><legend>Birthday <small>(optional)</small></legend><div className="welcome-birthday"><input aria-label="Birth day" name="day" type="number" placeholder="DD" min="1" max="31" inputMode="numeric" /><input aria-label="Birth month" name="month" type="number" placeholder="MM" min="1" max="12" inputMode="numeric" /><input aria-label="Birth year" name="year" type="number" placeholder="YYYY" min="1900" max={new Date().getFullYear()} inputMode="numeric" /></div></fieldset>
                    <label className="welcome-consent"><input name="email_consent" type="checkbox" required /><span>I agree to receive Bobby Suthar news and promotional offers by email. I can unsubscribe at any time. View our <a href={privacy}>Privacy Policy</a>.</span></label>
                    <label className="welcome-consent"><input name="sms_consent" type="checkbox" /><span>I agree to receive promotional SMS from Bobby Suthar at the number provided (optional). Consent is not a condition of purchase. <a href={terms}>Terms & Conditions</a>.</span></label>
                    <p className="welcome-status" role="status">{status}{Object.values(errors).flat().map(message => <span key={message}>{message}</span>)}</p>
                    <button className="welcome-submit" type="submit" disabled={busy}>{busy ? 'Joining…' : settings.button_text || 'Join the Bobby Suthar Family'}</button>
                    <p className="welcome-offer-note">₹1,000 off your first order. Sign-in required. One use per customer; valid for 30 days.</p>
                </form>}
                {!joined && <button className="welcome-decline" onClick={close}>No, thanks</button>}
            </div>
            <Dialog.Close className="welcome-close" aria-label="Close sign-up popup"><X size={28} strokeWidth={1.5} /></Dialog.Close>
        </Dialog.Content>
    </Dialog.Portal></Dialog.Root>;
}
