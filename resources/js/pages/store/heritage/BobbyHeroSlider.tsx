import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import './bobby-hero-slider.css';

export type BobbyHeroSlide = {
    image: string;
    alt: string;
    title: string;
    description: string;
    label: string;
    href: string;
};

export default function BobbyHeroSlider({ slides }: { slides: BobbyHeroSlide[] }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(true);
    const [hidden, setHidden] = useState(false);
    const count = slides.length;
    const active = index % Math.max(count, 1);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const motion = () => setReducedMotion(media.matches);
        const visibility = () => setHidden(document.hidden);
        motion();
        visibility();
        media.addEventListener('change', motion);
        document.addEventListener('visibilitychange', visibility);
        return () => {
            media.removeEventListener('change', motion);
            document.removeEventListener('visibilitychange', visibility);
        };
    }, []);

    useEffect(() => {
        if (count < 2 || paused || hovered || focused || reducedMotion || hidden) return;
        const timer = window.setTimeout(() => setIndex((active + 1) % count), 6500);
        return () => window.clearTimeout(timer);
    }, [active, count, paused, hovered, focused, reducedMotion, hidden]);

    if (!count) return null;
    const slide = slides[active];
    const move = (step: number) => setIndex((active + step + count) % count);

    return <section className="bobby-hero-slider" aria-label="Bobby Suthar collections" aria-roledescription="carousel"
        onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
        <div key={active} className="bobby-hero-slide" role="group" aria-roledescription="slide" aria-label={`${active + 1} of ${count}`}>
            <img src={getImageUrl(slide.image)} alt={slide.alt} fetchPriority={active === 0 ? 'high' : 'auto'} decoding="async" />
            <div className="bobby-hero-slide-copy">
                <h1>{slide.title}</h1>
                <p>{slide.description}</p>
                <a className="bobby-cream-button" href={slide.href}>{slide.label} <ArrowRight /></a>
            </div>
        </div>
        {count > 1 && <div className="bobby-hero-controls">
            <button type="button" aria-label="Previous hero slide" onClick={() => move(-1)}><ArrowLeft /></button>
            <div className="bobby-hero-dots">{slides.map((item, position) => <button key={item.image} type="button" aria-label={`Show slide ${position + 1}: ${item.title}`} aria-pressed={position === active} onClick={() => setIndex(position)} />)}</div>
            {!reducedMotion && <button type="button" aria-label={paused ? 'Resume hero slideshow' : 'Pause hero slideshow'} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</button>}
            <button type="button" aria-label="Next hero slide" onClick={() => move(1)}><ArrowRight /></button>
        </div>}
    </section>;
}
