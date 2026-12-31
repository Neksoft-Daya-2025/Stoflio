import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, Play, Pause, Volume2, VolumeX, X, ShoppingBag } from 'lucide-react';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { getImageUrl } from '@/utils/image-helper';
import { formatCurrency } from '@/utils/currency-formatter';
import type { HeritageHomeProps } from './HeritageHome';
import type { HeritageCardProduct } from './product-card-data';
import { getProductCardData } from './product-card-data';
import reels from './bobby-reels.json';
import './bobby-reels.css';

type Props = Pick<HeritageHomeProps, 'store' | 'storeSettings' | 'currencies'> & { products: HeritageCardProduct[] };
type Reel = typeof reels[number];

const ReelPreview = memo(function ReelPreview({ reel, index, onOpen, onPreview, productCount }: { reel: Reel; index: number; onOpen: (index: number) => void; onPreview: (video: HTMLVideoElement) => void; productCount: number }) {
    const video = useRef<HTMLVideoElement>(null);
    const intent = useRef<ReturnType<typeof setTimeout> | null>(null);
    const [failed, setFailed] = useState(false);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const element = video.current;
        if (!element) return;
        const observer = new IntersectionObserver(entries => {
            if (!entries[0].isIntersecting) {
                if (intent.current) clearTimeout(intent.current);
                element.pause();
                if (element.getAttribute('src')) { element.removeAttribute('src'); element.load(); }
                setReady(false);
            }
        });
        observer.observe(element);
        return () => { observer.disconnect(); if (intent.current) clearTimeout(intent.current); element.pause(); };
    }, []);
    const preview = () => {
        if (failed || !video.current || !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches || (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
        if (intent.current) clearTimeout(intent.current);
        intent.current = setTimeout(() => {
            if (!video.current) return;
            if (!video.current.getAttribute('src')) video.current.src = reel.preview;
            onPreview(video.current);
        }, 120);
    };
    const stop = () => { if (intent.current) clearTimeout(intent.current); video.current?.pause(); };
    return <button type="button" className={'bobby-reel-card' + (ready ? ' is-playing' : '')} onClick={() => { stop(); onOpen(index); }} onMouseEnter={preview} onMouseLeave={stop} onFocus={preview} onBlur={stop} aria-label={`Watch ${reel.title}`}>
        <img className="bobby-reel-poster" src={reel.poster} alt="" loading="lazy" decoding="async" width="360" height="640" />
        <video ref={video} muted loop playsInline preload="none" onPlaying={() => setReady(true)} onError={() => { setFailed(true); setReady(false); }} aria-hidden="true" />
        <span className="bobby-reel-play"><Play aria-hidden="true" /></span>
        <span className="bobby-reel-caption"><span className="bobby-reel-product-count"><ShoppingBag aria-hidden="true" />{productCount ? `${productCount} ${productCount === 1 ? 'Product' : 'Products'}` : 'Discover the Collection'}</span><span className="bobby-reel-title">{reel.title}</span></span>
    </button>;
});

export default function BobbyReels({ store, products, storeSettings, currencies }: Props) {
    const [selected, setSelected] = useState<number | null>(null);
    const [muted, setMuted] = useState(true);
    const [playing, setPlaying] = useState(false);
    const [failed, setFailed] = useState(false);
    const [waiting, setWaiting] = useState(false);
    const dialog = useRef<HTMLDialogElement>(null);
    const player = useRef<HTMLVideoElement>(null);
    const rail = useRef<HTMLDivElement>(null);
    const touchStart = useRef<{ x: number; y: number } | null>(null);
    const previewPlayer = useRef<HTMLVideoElement | null>(null);
    const viewerOpen = selected !== null;
    const custom = store.enable_custom_domain || store.enable_custom_subdomain;
    const url = (name: string, params = {}) => generateStoreUrl('store.' + name + (custom ? '.custom' : ''), store, params);
    const productById = useMemo(() => new Map(products.map(product => [product.id, product])), [products]);
    const related = (reel: Reel) => reel.productIds.flatMap(id => { const product = productById.get(id); return product ? [product] : []; });
    const openReel = useCallback((index: number) => { setMuted(true); setWaiting(true); setSelected(index); }, []);
    const playPreview = useCallback((video: HTMLVideoElement) => {
        if (previewPlayer.current !== video) previewPlayer.current?.pause();
        previewPlayer.current = video;
        void video.play().catch(() => {});
    }, []);
    const active = selected === null ? null : reels[selected];
    const move = (direction: number) => { setWaiting(true); setSelected(index => index === null ? null : (index + direction + reels.length) % reels.length); };
    useEffect(() => {
        if (!viewerOpen) return;
        const modal = dialog.current;
        const overflow = document.body.style.overflow;
        const padding = document.body.style.paddingRight;
        const gutter = window.innerWidth - document.documentElement.clientWidth;
        if (gutter > 0 && gutter < 64) document.body.style.paddingRight = `${parseFloat(getComputedStyle(document.body).paddingRight || '0') + gutter}px`;
        document.body.style.overflow = 'hidden';
        previewPlayer.current?.pause();
        if (modal && !modal.open) modal.showModal();
        return () => { document.body.style.overflow = overflow; document.body.style.paddingRight = padding; };
    }, [viewerOpen]);
    useEffect(() => {
        if (selected === null) return;
        const element = player.current;
        let current = true;
        setFailed(false);
        setPlaying(false);
        setWaiting(true);
        if (element) void element.play().catch(() => { if (current) { setPlaying(false); setWaiting(false); } });
        return () => { current = false; element?.pause(); };
    }, [selected]);
    useEffect(() => {
        const hide = () => { if (document.hidden) { player.current?.pause(); previewPlayer.current?.pause(); } };
        document.addEventListener('visibilitychange', hide);
        return () => document.removeEventListener('visibilitychange', hide);
    }, []);
    const togglePlay = () => {
        if (!player.current) return;
        if (player.current.paused) void player.current.play().catch(() => setPlaying(false));
        else player.current.pause();
    };
    const scroll = (direction: number) => rail.current?.scrollBy({ left: direction * rail.current.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });

    return <>
        <section className="bobby-reels" aria-labelledby="bobby-reels-heading">
            <div className="bobby-reels-heading"><div><p>Occasionwear in motion</p><h2 id="bobby-reels-heading">In the Spotlight</h2></div><div className="bobby-reels-arrows"><button type="button" aria-label="Previous reels" onClick={() => scroll(-1)}><ArrowLeft /></button><button type="button" aria-label="Next reels" onClick={() => scroll(1)}><ArrowRight /></button></div></div>
            <div ref={rail} className="bobby-reels-rail" aria-label="Shoppable reels">{reels.map((reel, index) => <ReelPreview key={reel.id} reel={reel} index={index} productCount={related(reel).length} onOpen={openReel} onPreview={playPreview} />)}</div>
        </section>
        {active && createPortal(<dialog ref={dialog} className="bobby-reference-home bobby-reel-dialog" aria-labelledby="bobby-reel-active-title" onClose={() => setSelected(null)} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }} onKeyDown={event => { if ((event.target as HTMLElement).tagName === 'VIDEO') return; if (event.key === 'ArrowRight') { event.preventDefault(); move(1); } if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); } }}>
            <button className="bobby-reel-close" type="button" aria-label="Close reel viewer" onClick={() => dialog.current?.close()}><X /></button>
            <button className="bobby-reel-previous" type="button" aria-label="Previous reel" onClick={() => move(-1)}><ArrowLeft /></button>
            <img className="bobby-reel-neighbor bobby-reel-neighbor-left" src={reels[(selected! - 1 + reels.length) % reels.length].poster} alt="" aria-hidden="true" />
            <img className="bobby-reel-neighbor bobby-reel-neighbor-right" src={reels[(selected! + 1) % reels.length].poster} alt="" aria-hidden="true" />
            <div className="bobby-reel-viewer" onTouchStart={event => { const touch = event.touches[0]; touchStart.current = { x: touch.clientX, y: touch.clientY }; }} onTouchEnd={event => { const start = touchStart.current; touchStart.current = null; if (!start || (event.target as HTMLElement).closest('.bobby-reel-products')) return; const touch = event.changedTouches[0]; const dx = touch.clientX - start.x; const dy = touch.clientY - start.y; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? -1 : 1); }}>
                <video ref={player} src={active.src} poster={active.poster} muted={muted} loop playsInline preload="metadata" onPlay={() => setPlaying(true)} onPlaying={() => setWaiting(false)} onWaiting={() => setWaiting(true)} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setWaiting(false); }} aria-label={active.title} />
                <div className="bobby-reel-viewer-heading"><h2 id="bobby-reel-active-title">{active.title}</h2><div><button type="button" aria-label={playing ? 'Pause video' : 'Play video'} onClick={togglePlay}>{playing ? <Pause /> : <Play />}</button><button type="button" aria-label={muted ? 'Unmute video' : 'Mute video'} onClick={() => setMuted(!muted)}>{muted ? <VolumeX /> : <Volume2 />}</button></div></div>
                {failed && <p className="bobby-reel-error" role="status">This video couldn’t load. You can still explore the collection below.</p>}
                {waiting && !failed && <span className="bobby-reel-loading" role="status">Loading video…</span>}
                <div className="bobby-reel-products">{related(active).map(product => { const data = getProductCardData(product); return <a key={product.id} href={url('product', { id: product.id })} className="bobby-reel-product"><img src={getImageUrl(`/videos/bobby-reels/product-${product.id}.webp`)} alt={product.name} width="75" height="102" decoding="async" /><span><small>Bobby Suthar</small><strong>{product.name}</strong><span>{formatCurrency(data.sale ?? data.price, storeSettings, currencies)}</span><b>Shop Now <ArrowRight /></b></span></a>; })}{related(active).length === 0 && <a className="bobby-reel-collection" href={url('products')}>Explore the Collection <ArrowRight /></a>}</div>
                <p className="bobby-reel-position" aria-live="polite">{selected! + 1} / {reels.length}</p>
            </div>
            <button className="bobby-reel-next" type="button" aria-label="Next reel" onClick={() => move(1)}><ArrowRight /></button>
        </dialog>, document.body)}
    </>;
}
