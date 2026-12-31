import React, { useState, useRef, useEffect } from 'react';
import ProductCard from './ProductCardFixed';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';

interface Product {
  id: number;
  name: string;
  price: number;
  sale_price?: number | null;
  cover_image: string;
  category?: { id: number; name: string };
  stock: number;
  is_active: boolean;
  variants?: Array<{
    name: string;
    values: string[];
  }>;
}

interface ProductSliderProps {
  title?: string;
  subtitle?: string;
  products: Product[];
  viewAllLink?: string;
  viewAllText?: string;
  storeSettings?: any;
  currencies?: any[];
}

export default function ProductSlider({
  title,
  subtitle,
  products = [],
  viewAllLink = '/shop',
  viewAllText = 'View All',
  storeSettings = {},
  currencies = []
}: ProductSliderProps) {
  const { props } = usePage();
  const store = props.store;
  
  const sliderRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  
  const checkScrollButtons = () => {
    if (sliderRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };
  
  useEffect(() => {
    checkScrollButtons();
    window.addEventListener('resize', checkScrollButtons);
    return () => window.removeEventListener('resize', checkScrollButtons);
  }, [products]);
  
  const scroll = (direction: 'left' | 'right') => {
    if (sliderRef.current) {
      const { clientWidth } = sliderRef.current;
      const scrollAmount = clientWidth * 0.8;
      
      sliderRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
      
      setTimeout(checkScrollButtons, 500);
    }
  };

  return (
    <section className="py-24 bg-white border-t border-gray-100">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-4">{title}</h2>
            {subtitle && <p className="text-gray-500 text-lg">{subtitle}</p>}
          </div>
          
          <div className="flex items-center gap-4 mt-6 md:mt-0">
            <div className="flex gap-2">
            </div>
            
            {viewAllLink && (
              <Link 
                href={viewAllLink}
                className="hidden md:inline-flex items-center ml-4 text-sm font-semibold uppercase tracking-widest text-gray-900 hover:text-gray-600 border-b-2 border-gray-900 pb-1"
              >
                {viewAllText}
              </Link>
            )}
          </div>
        </div>
        
        <div 
          ref={sliderRef}
          className="flex overflow-x-auto gap-8 pb-8 snap-x scrollbar-none"
          onScroll={checkScrollButtons}
        >
          {products.map((product) => (
            <div 
              key={product.id} 
              className="min-w-[280px] sm:min-w-[calc(50%-16px)] md:min-w-[calc(33.333%-22px)] lg:min-w-[calc(25%-24px)] snap-start"
            >
              <ProductCard 
                {...product}
                cover_image={product.cover_image ? getImageUrl(product.cover_image) : `https://placehold.co/600x750?text=${encodeURIComponent(product.name)}`}
                storeSettings={storeSettings}
                currencies={currencies}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}