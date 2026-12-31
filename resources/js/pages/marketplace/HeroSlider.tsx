import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export type HeroSlide = { heading: string; description?: string; image: string; mobile_image?: string; button: string; url: string };

export default function HeroSlider({ slides }: { slides: HeroSlide[] }) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [reduced, setReduced] = useState(true);
    const [visible, setVisible] = useState(true);
    const start = useRef<{ x: number; y: number } | null>(null);
    const swiped = useRef(false);
    const active = index % Math.max(slides.length, 1);
    const multiple = slides.length > 1;
    const playing = multiple && !paused && !hovered && !focused && !reduced && visible;
    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const motion = () => setReduced(media.matches);
        const visibility = () => setVisible(!document.hidden);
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
        if (!playing) return;
        const timer = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 6500);
        return () => window.clearInterval(timer);
    }, [playing, slides.length, active]);
    const go = (next: number) => {
        setPaused(true);
        setIndex((next + slides.length) % slides.length);
    };
    if (!slides.length) return null;
    return (
        <section
            className="mk-slider"
            aria-label="Marketplace highlights"
            aria-roledescription="carousel"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocusCapture={() => setFocused(true)}
            onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
            }}
            onKeyDown={(e) => {
                if (!multiple || e.target !== e.currentTarget) return;
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    go(active + (e.key === 'ArrowRight' ? 1 : -1));
                }
            }}
            tabIndex={multiple ? 0 : undefined}
            onPointerDown={(e) => {
                swiped.current = false;
                if (e.pointerType === 'touch' || e.pointerType === 'pen') start.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerCancel={() => {
                start.current = null;
            }}
            onPointerUp={(e) => {
                const point = start.current;
                start.current = null;
                if (!point || !multiple) return;
                const x = e.clientX - point.x,
                    y = e.clientY - point.y;
                if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.4) {
                    swiped.current = true;
                    go(active + (x < 0 ? 1 : -1));
                }
            }}
            onClickCapture={(e) => {
                if (swiped.current) {
                    e.preventDefault();
                    e.stopPropagation();
                    swiped.current = false;
                }
            }}
        >
            <div className="mk-slider-stage" aria-live={playing ? 'off' : 'polite'} aria-atomic="false">
                {slides.map((slide, i) => (
                    <div
                        className={`mk-slide ${i === active ? 'is-active' : ''}`}
                        key={`${slide.image}-${i}`}
                        role="group"
                        aria-roledescription="slide"
                        aria-label={`${i + 1} of ${slides.length}`}
                        aria-hidden={i !== active}
                        inert={i !== active}
                    >
                        <div className="mk-container mk-slide-inner">
                            <div className="mk-slide-copy">
                                <p className="mk-eyebrow">Discover independent brands</p>
                                <h1>{slide.heading}</h1>
                                {slide.description && <p className="mk-slide-description">{slide.description}</p>}
                                <Link href={slide.url} className="mk-button mk-button-primary">
                                    {slide.button}
                                    <ArrowRight size={18} aria-hidden="true" />
                                </Link>
                            </div>
                            <div className="mk-slide-media">
                                <picture>
                                    {slide.mobile_image && <source media="(max-width: 600px)" srcSet={slide.mobile_image} />}
                                    <img
                                        src={slide.image}
                                        alt={slide.heading}
                                        fetchPriority={i === 0 ? 'high' : 'auto'}
                                        decoding="async"
                                        draggable={false}
                                    />
                                </picture>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {multiple && (
                <div className="mk-container mk-slider-controls">
                    <div className="mk-slide-dots" aria-label="Choose a slide">
                        {slides.map((slide, i) => (
                            <button
                                key={i}
                                type="button"
                                aria-label={`Show slide ${i + 1}: ${slide.heading}`}
                                aria-current={i === active ? 'true' : undefined}
                                onClick={() => go(i)}
                            >
                                <span />
                            </button>
                        ))}
                    </div>
                    <span className="mk-slide-count" aria-hidden="true">
                        {String(active + 1).padStart(2, '0')}
                        <span>/</span>
                        {String(slides.length).padStart(2, '0')}
                    </span>
                    <div className="mk-slide-buttons">
                        <button type="button" aria-label="Previous slide" onClick={() => go(active - 1)}>
                            <ArrowLeft size={18} />
                        </button>
                        <button
                            type="button"
                            aria-label={paused || reduced ? 'Play slideshow' : 'Pause slideshow'}
                            onClick={() => {
                                setPaused(!(paused || reduced));
                                if (reduced) setReduced(false);
                            }}
                        >
                            {paused || reduced ? <Play size={15} /> : <Pause size={15} />}
                        </button>
                        <button type="button" aria-label="Next slide" onClick={() => go(active + 1)}>
                            <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}
