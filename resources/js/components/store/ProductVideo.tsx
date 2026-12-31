import { useState } from 'react';
import { getImageUrl } from '@/utils/image-helper';

export function youtubeId(src: string) {
    const match = src.trim().match(/^https?:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#&]*&)*v=|shorts\/|embed\/|live\/)|(?:www\.)?youtu\.be\/|(?:www\.)?youtube-nocookie\.com\/embed\/)([\w-]{11})\/?(?:[?&#][^\s]*)?$/i);
    return match?.[1];
}

export default function ProductVideo({ src, poster, name, autoPlay = false }: { src: string; poster?: string; name: string; autoPlay?: boolean }) {
    const [failed, setFailed] = useState(false);
    const id = youtubeId(src);
    if (id) return <iframe
        title={name + ' product video on YouTube'}
        src={'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1&rel=0' + (autoPlay ? '&autoplay=1&mute=1' : '')}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
        style={{display:'block',width:'100%',height:'100%',minHeight:200,maxHeight:'70svh',aspectRatio:src.includes('/shorts/')?'9 / 16':'16 / 9',background:'#000',border:0}}
    />;
    return <div className="product-vertical-video" style={{ aspectRatio: '9 / 16', width: '100%', maxWidth: 360, maxHeight: '70svh', background: '#1c1917', display: 'grid', placeItems: 'center', marginInline: 'auto' }}>
        {failed ? <p style={{ color: 'white', padding: 24 }} role="status">Video unavailable. Please try again later.</p> : <video src={getImageUrl(src)} poster={poster ? getImageUrl(poster) : undefined} controls playsInline autoPlay={autoPlay} muted={autoPlay} preload="none" aria-label={name+' product video'} onError={() => setFailed(true)} style={{ width: '100%', height: '100%', maxHeight: '70svh', objectFit: 'contain' }} />}
    </div>;
}
