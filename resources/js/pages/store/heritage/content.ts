type Fields = Record<string, unknown>;
export type HeritageContent = Record<string, unknown>;

function fields(value: unknown): Fields {
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Fields : {};
}

export function safeUrl(value: unknown, image = false) {
    if (typeof value !== 'string' || !value.trim()) return;
    try {
        const url = new URL(value.trim(), window.location.origin + '/');
        const protocols = image ? ['http:', 'https:'] : ['http:', 'https:', 'mailto:', 'tel:'];
        if (protocols.includes(url.protocol)) return url.href;
    } catch {
        return undefined;
    }
}

export function applyHeritageContent(page: HTMLElement, content: HeritageContent) {
    const main = page.querySelector('main')!;
    const sections = new Map(Array.from(main.querySelectorAll<HTMLElement>(':scope > [data-heritage-section]'),
        section => [section.dataset.heritageSection!, section]));
    const order = Array.isArray(content.homepage_section_order) ? content.homepage_section_order : [];
    for (const key of new Set([...order, ...sections.keys()])) {
        const section = sections.get(key);
        if (section) main.append(section);
    }

    for (const section of page.querySelectorAll<HTMLElement>('[data-heritage-content]')) {
        const settings = fields(content[section.dataset.heritageContent!]);
        section.hidden = settings.visible === false;
        if (section.dataset.heritageContent === 'stylist_campaign' && typeof settings.background_color === 'string' && /^#[0-9a-f]{6}$/i.test(settings.background_color)) {
            section.style.backgroundColor = settings.background_color;
        }
        for (const element of [section, ...section.querySelectorAll<HTMLElement>('[data-edit-text], [data-edit-image], [data-edit-source], [data-edit-link], [data-edit-alt]')]) {
            const { editText, editImage, editSource, editLink, editAlt } = element.dataset;
            if (editText && (typeof settings[editText] === 'string' || settings[editText] === null)) element.textContent = settings[editText] ?? '';
            if (editAlt && typeof settings[editAlt] === 'string') element.setAttribute('alt', settings[editAlt]);
            for (const [field, attribute] of [[editImage, 'src'], [editSource, 'srcset'], [editLink, 'href']]) {
                if (!field) continue;
                const value = safeUrl(settings[field], attribute !== 'href');
                if (value) {
                    if (attribute === 'href' && settings[field] !== element.getAttribute('href')) {
                        element.setAttribute('data-custom-destination', '');
                    }
                    element.setAttribute(attribute, value);
                }
            }
        }
    }

    const hero = fields(content.hero_slides);
    const campaign = sections.get('hero_slides')!;
    campaign.hidden = hero.visible === false;
    if (!Array.isArray(hero.slides)) return;
    const track = campaign.querySelector('.slides')!;
    const dots = campaign.querySelector('.dots')!;
    const prototype = track.firstElementChild!;
    track.replaceChildren();
    dots.replaceChildren();

    for (const value of hero.slides.slice(0, 30)) {
        const slide = fields(value);
        const desktop = safeUrl(slide.desktop_image, true);
        if (!desktop) continue;
        const number = track.children.length + 1;
        const card = prototype.cloneNode(true) as HTMLAnchorElement;
        const label = typeof slide.heading === 'string' && slide.heading.trim() ? slide.heading : 'Shop campaign ' + number;
        card.classList.toggle('slide-portrait', slide.layout === 'portrait');
        card.id = 'campaign-' + number;
        card.href = safeUrl(slide.destination_link) ?? '#';
        card.setAttribute('aria-label', label);
        const img = card.querySelector('img')!;
        img.src = desktop;
        img.alt = typeof slide.alt_text === 'string' ? slide.alt_text : '';
        card.querySelector('source')!.srcset = safeUrl(slide.mobile_image, true) ?? desktop;
        const caption = document.createElement('span');
        caption.className = 'heritage-slide-caption';
        for (const [key, tag] of [['heading', 'strong'], ['subtitle', 'span']]) {
            const text = slide[key];
            if (typeof text !== 'string' || !text.trim()) continue;
            const line = document.createElement(tag);
            line.textContent = text;
            caption.append(line);
        }
        if (caption.children.length) card.append(caption);
        track.append(card);

        const dot = document.createElement('button');
        dot.type = 'button';
        dot.setAttribute('aria-label', 'Campaign ' + number);
        dot.setAttribute('aria-current', String(number === 1));
        dots.append(dot);
    }
    campaign.hidden ||= !track.children.length;
}



export function applyHeritageMenu(page: HTMLElement, content: HeritageContent) {
    const { items, groups } = fields(content.navigation_menu);
    const nav = page.querySelector('#main-navigation')!;
    const shop = nav.querySelector<HTMLDetailsElement>('.shop-menu')!;
    const mega = shop.querySelector('.mega-menu')!;
    const makeLink = (entry: Fields) => {
        const link = document.createElement('a');
        link.textContent = typeof entry.name === 'string' ? entry.name : '';
        const destination = safeUrl(entry.href);
        if (destination) link.href = destination;
        return link;
    };
    if (Array.isArray(items)) {
        nav.replaceChildren();
        for (const value of items) {
            const entry = fields(value);
            if (entry.type === 'shop') {
                shop.querySelector('summary')!.textContent = typeof entry.name === 'string' ? entry.name : 'Shop';
                nav.append(shop);
            } else {
                const link = makeLink(entry);
                if (link.textContent && link.hasAttribute('href')) nav.append(link);
            }
        }
        // The drawer and menu listeners still need the disclosure when it is removed from navigation.
        if (!nav.contains(shop)) {
            shop.hidden = true;
            nav.append(shop);
        }
    }
    if (Array.isArray(groups)) {
        mega.replaceChildren();
        for (const value of groups) {
            const group = fields(value);
            const section = document.createElement('section');
            const title = document.createElement('h2');
            title.textContent = typeof group.name === 'string' ? group.name : '';
            section.append(title);
            if (Array.isArray(group.links)) {
                for (const item of group.links) {
                    const link = makeLink(fields(item));
                    if (link.textContent && link.hasAttribute('href')) section.append(link);
                }
            }
            mega.append(section);
        }
    }
}
