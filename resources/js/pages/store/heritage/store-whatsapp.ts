export function getStoreWhatsApp(content: Record<string, any>) {
    const phone = typeof content.whatsapp_contact?.phone === 'string' ? content.whatsapp_contact.phone.trim() : '';
    const digits = phone.replace(/\D/g, '');
    const valid = /^\+?[\d ()-]+$/.test(phone) && /^[1-9]\d{7,14}$/.test(digits);
    return { phone, digits, href: valid ? `https://wa.me/${digits}` : '' };
}

export function storeWhatsAppLink(href: string, content: Record<string, any>) {
    try {
        const url = new URL(href);
        if (!['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname)) return href;
        const target = getStoreWhatsApp(content).href;
        const message = url.searchParams.get('text');
        return target ? target + (message ? '?text=' + encodeURIComponent(message) : '') : '';
    } catch { return href; }
}

export function applyStoreWhatsAppLinks(root: ParentNode, content: Record<string, any>) {
    for (const link of root.querySelectorAll<HTMLAnchorElement>('a[href]')) {
        const href = link.hasAttribute('data-store-whatsapp') ? getStoreWhatsApp(content).href : storeWhatsAppLink(link.href, content);
        if (href !== link.href) {
            if (href) link.href = href;
            else { link.removeAttribute('href'); link.setAttribute('aria-disabled', 'true'); }
        }
    }
}
