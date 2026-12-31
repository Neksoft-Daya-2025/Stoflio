import { Link } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';

interface TemplatesSectionProps {
  settings: any;
  sectionData: any;
  brandColor: string;
}

export default function TemplatesSection({ sectionData, brandColor }: TemplatesSectionProps) {
  return (
    <section className="py-16 sm:py-24" style={{ backgroundColor: sectionData?.background_color || '#f8fafc' }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">A Storefront Made for Fashion</h2>
          <p className="mt-4 text-lg text-gray-600">Start with the included Fashion theme. Bring your clothing collections, brand imagery, and personal style to your own online store.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8 items-center bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
          <img src={getImageUrl('/storage/placeholder/themes/fashion.png')} alt="Preview of the included Fashion storefront theme" className="w-full aspect-[4/3] object-cover object-top" loading="lazy" />
          <div className="p-6 md:p-10">
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: brandColor }}>Clothing &amp; Apparel</p>
            <h3 className="mt-3 text-2xl font-bold text-gray-900">Your brand. Your collections. Your fashion store.</h3>
            <p className="mt-4 text-gray-600">Create a storefront for your clothing label or boutique, organize products into collections, and manage inventory and orders from your STOFLIO dashboard.</p>
            <Link href="/register" className="inline-flex mt-6 px-6 py-3 rounded-md text-white font-semibold hover:opacity-90" style={{ backgroundColor: brandColor }}>Create Your Fashion Store</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
