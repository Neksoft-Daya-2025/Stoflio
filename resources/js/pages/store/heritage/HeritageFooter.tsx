import { useState, type FormEvent } from 'react';
import axios from 'axios';
import { safeUrl } from './content';
import './home.css';
import { getStoreWhatsApp } from './store-whatsapp';

export default function HeritageFooter({ store, content }: { store: { name?: string; slug?: string }; content: Record<string, unknown> }) {
    const data = (content.heritage_footer || {}) as Record<string, unknown>;
    const field = (key: string, fallback = '') => typeof data[key] === 'string' ? data[key] as string : fallback;
    const [email, setEmail] = useState('');
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState('');
    const whatsapp = getStoreWhatsApp(content);
    const phone = field('phone');
    const phoneDigits = phone.replace(/\D/g, '');
    const contactEmail = field('email');
    const usablePhone = phoneDigits.length >= 7 && phoneDigits.length <= 15;
    const usableEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail);
    const links = (indices: number[]) => <ul>{indices.map(index => {
        const text = field('link_text_' + index);
        const destination = field('destination_link_' + index);
        const href = destination !== '#' ? safeUrl(destination) : undefined;
        return text && href ? <li key={index}><a href={href}>{text}</a></li> : null;
    })}</ul>;
    const social = [[15, 16], [16, 17], [17, 18]].map(([destinationIndex, textIndex]) => {
        const destination = field('destination_link_' + destinationIndex);
        return { text: field('link_text_' + textIndex), href: destination !== '#' ? safeUrl(destination) : undefined };
    }).filter(link => link.text && link.href);

    async function subscribe(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        setBusy(true); setStatus('');
        try {
            const response = await axios.post(route('api.newsletter.subscribe'), { email, store_slug: store.slug });
            setStatus(response.data.message || 'Thank you for subscribing.');
            if (response.data.success) setEmail('');
        } catch (error: any) {
            setStatus(error.response?.data?.message || 'Unable to subscribe. Please try again.');
        } finally { setBusy(false); }
    }

    if (data.visible === false) return null;
    return <div className="heritage-home heritage-footer"><footer className="store-footer" aria-label={(store.name || 'Store') + ' footer'}>
        <div className="footer-columns">
            <section>
                <h2>{field('heading', 'About Us')}</h2>
                <p>{field('text')}</p>
                <div className="footer-contact">
                    <strong>{field('text_2', 'Contact Us')}</strong>
                    {field('address') && <p className="footer-address">{field('address')}</p>}
                    {usablePhone && <a href={'tel:+' + phoneDigits}>{phone}</a>}
                    {usableEmail && <a href={'mailto:' + contactEmail}>{contactEmail}</a>}
                    {whatsapp.href && <a href={whatsapp.href}>{field('whatsapp_label', 'Chat on WhatsApp')}</a>}
                </div>
            </section>
            <section><h2>{field('heading_2', 'Information')}</h2>{links([5, 6, 7, 8, 9, 10])}</section>
            <section><h2>{field('heading_3', 'Legal')}</h2>{links([11, 12, 13, 14])}</section>
            <section>
                <h2>{field('heading_4', 'Newsletter')}</h2>
                <p>{field('text_10', 'Receive news about new arrivals and collections.')}</p>
                <form className="footer-newsletter" onSubmit={subscribe}>
                    <label htmlFor="footer-newsletter-email">{field('text_11', 'E-mail')}</label>
                    <input id="footer-newsletter-email" name="email" type="email" autoComplete="email" placeholder={field('text_11', 'E-mail')} required value={email} onChange={event => setEmail(event.target.value)} />
                    <button className="merch-all" type="submit" disabled={busy || !store.slug}>{busy ? 'Subscribing…' : field('link_text_15', 'Subscribe')}</button>
                    <p className="footer-newsletter-status" role="status" aria-live="polite">{status}</p>
                </form>
                {social.length > 0 && <div className="footer-social">{social.map(link => <a key={link.href} href={link.href}>{link.text}</a>)}</div>}
            </section>
        </div>
        <div className="footer-bottom">{field('text_13', '© ' + new Date().getFullYear() + ' ' + (store.name || 'Store') + '. All rights reserved.')}</div>
    </footer></div>;
}