import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';

export interface EnzoSlide {
    heading: string;
    subtitle: string;
    eyebrow: string;
    desktop_image: string;
    mobile_image: string;
    alt_text: string;
    button_text: string;
    secondary_button_text?: string;
    destination_link: string;
    category_slug?: string;
    background_color: string;
    text_color: string;
    full_bleed: boolean;
    image_position?: string;
}

function slideLink(value: string, fallback: string) {
    if (!value || !/^(\/|#|https?:\/\/)/i.test(value) || value.startsWith('//')) return fallback;
    return value;
}

export default function EnzoSlideshow({ slides = [], catalog, accountUrl }: { slides?: EnzoSlide[]; catalog: string; accountUrl?: string }) {
    const [index, setIndex] = useState(0);
    const [previous, setPrevious] = useState<number | null>(null);
    const [imageReady, setImageReady] = useState(false);
    const [visible, setVisible] = useState(true);
    const [tabVisible, setTabVisible] = useState(true);
    const section = useRef<HTMLElement>(null);
    const [paused, setPaused] = useState(false);
    const [interacting, setInteracting] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(true);
    const current = slides.length ? index % slides.length : 0;

    const goToSlide = useCallback((position: number) => {
        if (position === current) return;
        setPrevious(current);
        setImageReady(false);
        setIndex(position);
    }, [current]);

    useEffect(() => {
        const updateVisibility = () => setTabVisible(!document.hidden);
        updateVisibility();
        document.addEventListener('visibilitychange', updateVisibility);
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
        if (section.current) observer.observe(section.current);
        return () => { observer.disconnect(); document.removeEventListener('visibilitychange', updateVisibility); };
    }, [slides.length]);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReducedMotion(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);

    useEffect(() => {
        if (paused || interacting || reducedMotion || !visible || !tabVisible || slides.length < 2 || (!imageReady && !!slides[current]?.desktop_image)) return;
        const timer = window.setTimeout(() => goToSlide((current + 1) % slides.length), 6500);
        return () => window.clearTimeout(timer);
    }, [paused, interacting, reducedMotion, visible, tabVisible, slides.length, imageReady, current, goToSlide]);

    // Prepare only the next image after the visible hero has finished loading.
    useEffect(() => {
        if (!imageReady || paused || interacting || reducedMotion || !visible || !tabVisible || slides.length < 2) return;
        const timer = window.setTimeout(() => {
            const next = slides[(current + 1) % slides.length];
            if (!next.desktop_image && !next.mobile_image) return;
            const image = new Image();
            image.decoding = 'async';
            image.fetchPriority = 'low';
            image.src = getImageUrl(window.matchMedia('(max-width: 640px)').matches && next.mobile_image ? next.mobile_image : next.desktop_image);
        }, 2000);
        return () => window.clearTimeout(timer);
    }, [imageReady, paused, interacting, reducedMotion, visible, tabVisible, current, slides]);

    if (!slides.length) return null;

    return <section ref={section} style={{ backgroundColor: slides[current]?.background_color || '#e7e5de', color: slides[current]?.text_color || '#282b25' }} className="enzo-slideshow" aria-roledescription="carousel" aria-label="Vicky Fashion collections"
        onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
        onFocusCapture={() => setInteracting(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
        <div className="enzo-slideshow-stage">
            {slides.map((slide, position) => <article key={position} className={`enzo-slide${current === position ? ' is-active' : ''}${slide.full_bleed ? ' is-full-bleed' : ''}`}
                style={{ backgroundColor: slide.background_color || '#e7e5de', color: slide.text_color || '#282b25' }}
                aria-hidden={position !== current} aria-roledescription="slide" aria-label={`${position + 1} of ${slides.length}`}>
                {slide.desktop_image && (position === current || position === previous) && <picture className="enzo-slide-photo">
                    {slide.mobile_image && <source media="(max-width: 640px)" srcSet={getImageUrl(slide.mobile_image)} />}
                    <img src={getImageUrl(slide.desktop_image)} alt={slide.alt_text || ''} style={{objectPosition: slide.image_position || 'center'}} fetchPriority={position === current ? 'high' : 'low'} decoding="async" onLoad={() => { if (position === current) setImageReady(true); }} onError={() => { if (position === current) setImageReady(true); }} />
                </picture>}
                <div className="enzo-slide-inner enzo-container"><div className="enzo-slide-copy">
                    <p className="enzo-eyebrow">{slide.eyebrow}</p><h1>{slide.heading}</h1><p className="enzo-slide-description">{slide.subtitle}</p>
                    <div className="enzo-cta-group">{slide.button_text && <a className="enzo-slide-cta enzo-cta-primary" href={slideLink(slide.destination_link, catalog)} tabIndex={current === position ? 0 : -1}>{slide.button_text}<ArrowRight size={17} aria-hidden="true" /></a>}{accountUrl && slide.secondary_button_text && <a className="enzo-cta-secondary" href={accountUrl} tabIndex={current === position ? 0 : -1}>{slide.secondary_button_text || 'Retailer sign in'}</a>}</div>
                </div></div>
            </article>)}
        </div>
        {slides.length > 1 && <div className="enzo-slide-controls enzo-container">
            <span className="enzo-slide-count" aria-live={paused || reducedMotion ? 'polite' : 'off'}>{String(current + 1).padStart(2, '0')} <span>/ {String(slides.length).padStart(2, '0')}</span></span>
            <div className="enzo-slide-dots">{slides.map((_, position) => <button key={position} type="button" aria-label={`Show slide ${position + 1}`} aria-current={current === position ? 'true' : undefined} onClick={() => goToSlide(position)}><span /></button>)}</div>
            <div className="enzo-slide-arrows"><button type="button" aria-label="Previous slide" onClick={() => goToSlide((current - 1 + slides.length) % slides.length)}><ArrowLeft size={18} /></button>
                {!reducedMotion && <button type="button" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setPaused(!paused)}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>}
                <button type="button" aria-label="Next slide" onClick={() => goToSlide((current + 1) % slides.length)}><ArrowRight size={18} /></button></div>
        </div>}
    </section>;
}
