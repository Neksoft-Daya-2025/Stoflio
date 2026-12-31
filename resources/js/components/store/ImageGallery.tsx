import React, { useEffect, useState } from 'react';
import ProductVideo from './ProductVideo';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';

interface ImageGalleryProps {
  images: string[];
  portrait?: boolean;
  thumbnails?: string[];
  video?: { src: string; poster?: string; name: string };
}

export default function ImageGallery({ images, portrait = false, thumbnails, video }: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const mediaCount = images.length + (video ? 1 : 0);
  const mediaKey = JSON.stringify([images, video?.src]);
  useEffect(() => setActiveIndex(0), [mediaKey]);
  
  if (images.length === 0) {
    return null;
  }
  
  return (
    <div className={portrait ? "relative md:grid md:grid-cols-[3.5rem_minmax(0,1fr)] md:gap-[clamp(24px,5vw,80px)]" : "relative"}>
      {/* Main Image */}
      <div className={portrait ? "relative aspect-[2/3] overflow-hidden md:col-start-2 md:row-start-1" : "aspect-square overflow-hidden"}>
        {video && activeIndex === images.length ? <ProductVideo key={video.src} {...video} autoPlay /> : <img 
          src={images[activeIndex]} 
          alt={`Product image ${activeIndex + 1}`}
          className={portrait ? "w-full h-full object-contain" : "w-full h-full object-cover"}
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://placehold.co/800x800?text=Image+Not+Found";
          }}
        />}
      </div>
      
      {/* Navigation Arrows */}
      {!portrait && mediaCount > 1 && (
        <>
          <button 
            onClick={() => setActiveIndex(prev => (prev === 0 ? mediaCount - 1 : prev - 1))}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow-md hover:bg-white transition-colors"
            aria-label={video ? 'Previous media' : 'Previous image'}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button 
            onClick={() => setActiveIndex(prev => (prev === mediaCount - 1 ? 0 : prev + 1))}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full shadow-md hover:bg-white transition-colors"
            aria-label={video ? 'Next media' : 'Next image'}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
      
      {/* Thumbnail Navigation */}
      {mediaCount > 1 && (
        <div className={portrait ? "mt-3 flex gap-2 overflow-x-auto pb-2 md:col-start-1 md:row-start-1 md:mt-0 md:flex-col md:gap-4 md:overflow-visible" : "mt-4 flex gap-2 overflow-x-auto pb-2"}>
          {images.map((image, index) => (
            <React.Fragment key={index}><button
              type="button"
              aria-label={`Show product image ${index + 1}`}
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
              className={`flex-shrink-0 overflow-hidden border-2 ${portrait ? "w-12 aspect-[2/3] md:w-14" : "w-16 h-16 rounded-md"} ${
                index === activeIndex ? '!border-gray-900' : 'border-transparent'
              }`}
            >
              <img 
                src={thumbnails?.[index] || image}
                loading="lazy"
                decoding="async" 
                alt={`Thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://placehold.co/100x100?text=Thumb";
                }}
              />
            </button>
            {index === 0 && video && <button
            type="button"
            aria-label="Show product video"
            aria-pressed={activeIndex === images.length}
            onClick={() => setActiveIndex(images.length)}
            className={`relative flex-shrink-0 overflow-hidden border-2 ${portrait ? "w-12 aspect-[2/3] md:w-14" : "w-16 h-16 rounded-md"} ${activeIndex === images.length ? '!border-gray-900' : 'border-transparent'}`}
          >
            {(thumbnails?.[0] || video.poster || images[0]) && <img src={thumbnails?.[0] || video.poster || images[0]} alt="" loading="lazy" className="w-full h-full object-cover" />}
            <span className="absolute inset-0 grid place-items-center bg-black/30 text-white"><span className="flex flex-col items-center gap-1"><Play className="h-5 w-5" aria-hidden="true" /><span className="text-[10px] font-medium">Video</span></span></span>
          </button>}
            </React.Fragment>
          ))}

        </div>
      )}
    </div>
  );
}
