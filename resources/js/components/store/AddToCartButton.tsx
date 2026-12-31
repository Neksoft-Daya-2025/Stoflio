import React from 'react';
import CatalogPurchase from './CatalogPurchase';
import { usePage } from '@inertiajs/react';
import { ShoppingCart, Settings } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { router } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { toast } from '@/components/custom-toast';

interface AddToCartButtonProps {
  product: {
    id: number;
    name: string;
    price: number;
    sale_price?: number;
    cover_image: string;
    variants?: any;
    stock: number;
    is_active: boolean;
  };
  store: any;
  className?: string;
  isShowOption?: boolean;
  quantity?: number;
  disabled?: boolean;
  iconOnly?: boolean;
}

export default function AddToCartButton({
  product,
  store,
  className = '',
  isShowOption = true,
  quantity = 1,
  disabled = false,
  iconOnly = false
}: AddToCartButtonProps) {
  const { addToCart, loading } = useCart();
  const { catalogMode } = usePage<any>().props;
  if (catalogMode) return <CatalogPurchase productName={product.name} />;

  const parsedVariants = (() => {
    if (!product.variants) return null;
    if (typeof product.variants === 'string') {
      try { return JSON.parse(product.variants); } catch { return product.variants; }
    }
    return product.variants;
  })();

  const hasVariants = parsedVariants && (
    Array.isArray(parsedVariants) ? parsedVariants.length > 0 :
      Object.keys(parsedVariants).length > 0
  );

  const hasSelectedVariants = parsedVariants && !Array.isArray(parsedVariants) &&
    typeof parsedVariants === 'object' && Object.keys(parsedVariants).length > 0 &&
    Object.values(parsedVariants).every(v => v !== null && v !== undefined && v !== '');

  const isOutOfStock = !product.is_active || product.stock <= 0;

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isOutOfStock || disabled) return;
    if (hasVariants && !hasSelectedVariants) {
      if (isShowOption) {
        // Redirect to product page to select variants
        router.visit(generateStoreUrl('store.product', store, { id: product.id }));
      } else {
        // On product page, show alert to select variants
        toast.error('Please select product options before adding to cart.');
      }
      return;
    }
    await addToCart(product, product.variants, quantity);
  };

  if (isOutOfStock) {
    return (
      <button
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
        disabled
        className={`flex items-center justify-center bg-gray-100 text-gray-400 cursor-not-allowed ${className}`}
        title="Out of Stock"
      >
        {iconOnly ? <ShoppingCart className="h-4 w-4" /> : 'Out of Stock'}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading || disabled}
      className={`flex items-center justify-center ${(loading || disabled) ? 'opacity-50' : ''} ${className}`}
      title={hasVariants && !hasSelectedVariants ? 'Select Options' : 'Add to Cart'}
    >
      {hasVariants && !hasSelectedVariants ? (
        <>
          <Settings className={`h-4 w-4 ${iconOnly ? '' : 'mr-2'}`} />
          {!iconOnly && (isShowOption ? 'Select Options' : 'Select Options')}
        </>
      ) : (
        <>
          <ShoppingCart className={`h-4 w-4 ${iconOnly ? '' : 'mr-2'}`} />
          {!iconOnly && 'Add to Cart'}
        </>
      )}
    </button>
  );
}
