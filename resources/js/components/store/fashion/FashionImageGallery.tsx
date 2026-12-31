import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { SyntheticEvent } from 'react';
import { useEffect, useState } from 'react';

interface FashionImageGalleryProps {
    images: string[];
    selectedImage?: number;
    onImageSelect?: (index: number) => void;
}

// Theme Colors
const primaryColor = '#9A3B52';
const minGalleryRatio = 0.92;
const maxGalleryRatio = 1.25;

export default function FashionImageGallery({ images, selectedImage = 0, onImageSelect }: FashionImageGalleryProps) {
    const [activeIndex, setActiveIndex] = useState(selectedImage);
    const [mainImageRatio, setMainImageRatio] = useState('1 / 1');

    const handleImageSelect = (index: number) => {
        setActiveIndex(index);
        if (onImageSelect) {
            onImageSelect(index);
        }
    };

    const handleMainImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
        const { naturalWidth, naturalHeight } = event.currentTarget;

        if (naturalWidth > 0 && naturalHeight > 0) {
            const imageRatio = naturalWidth / naturalHeight;
            const galleryRatio = Math.min(Math.max(imageRatio, minGalleryRatio), maxGalleryRatio);

            setMainImageRatio(`${galleryRatio} / 1`);
        }
    };

    useEffect(() => {
        setActiveIndex(selectedImage);
    }, [selectedImage]);

    if (images.length === 0) {
        return null;
    }

    return (
        <div className="space-y-4">
            {/* Main Image */}
            <div className="relative overflow-hidden rounded-[2rem] bg-[#FCFAF8]" style={{ aspectRatio: mainImageRatio }}>
                <img
                    src={images[activeIndex]}
                    alt={`Product image ${activeIndex + 1}`}
                    className="h-full w-full object-contain transition-opacity duration-300"
                    onLoad={handleMainImageLoad}
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://placehold.co/600x800/fcfaf8/9A3B52?text=Image+Not+Found';
                    }}
                />

                {/* Navigation Arrows */}
                {images.length > 1 && (
                    <>
                        <button
                            onClick={() => handleImageSelect(activeIndex === 0 ? images.length - 1 : activeIndex - 1)}
                            className="absolute top-1/2 left-4 -translate-y-1/2 rounded-full bg-white/90 p-3 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-white"
                            aria-label="Previous image"
                        >
                            <ChevronLeft className="h-5 w-5 text-[#9A3B52]" />
                        </button>
                        <button
                            onClick={() => handleImageSelect(activeIndex === images.length - 1 ? 0 : activeIndex + 1)}
                            className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full bg-white/90 p-3 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-white"
                            aria-label="Next image"
                        >
                            <ChevronRight className="h-5 w-5 text-[#9A3B52]" />
                        </button>
                    </>
                )}

                {/* Image Counter */}
                {images.length > 1 && (
                    <div
                        className="absolute right-4 bottom-4 rounded-full bg-white/90 px-4 py-2 text-sm font-medium shadow-sm backdrop-blur-sm text-[#9A3B52]"
                    >
                        {activeIndex + 1} / {images.length}
                    </div>
                )}
            </div>

            {/* Thumbnail Navigation */}
            {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto px-1 py-2">
                    {images.map((image, index) => (
                        <button
                            key={index}
                            onClick={() => handleImageSelect(index)}
                            className={`aspect-square w-20 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-300 ${
                                index === activeIndex ? 'scale-105 shadow-md border-[#9A3B52]' : 'border-gray-200 hover:scale-105 hover:border-gray-300'
                            }`}
                        >
                            <img
                                src={image}
                                alt={`Thumbnail ${index + 1}`}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://placehold.co/80x80/fcfaf8/9A3B52?text=Thumb';
                                }}
                            />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
