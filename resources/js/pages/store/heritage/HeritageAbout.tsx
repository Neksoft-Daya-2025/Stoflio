import { Link } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

import { isAboutImage, readAboutContent } from './about-content';

export default function HeritageAbout({ title, content, store, storeContent }: { title: string; content: string; store: any; storeContent: any }) {
  const { subtitle, shopLabel, sections } = readAboutContent(content, storeContent);
  const productsRoute = store?.enable_custom_domain || store?.enable_custom_subdomain
    ? 'store.products.custom'
    : 'store.products';

  return (
    <main className="bg-[#f8f6ed] text-[#171611]">
      <header className="px-5 pb-5 pt-12 text-center">
        <h1 className="text-2xl font-medium uppercase tracking-[.12em]">{title}</h1>
      </header>
      {content?.trimStart().startsWith('<') ? (
        <div dangerouslySetInnerHTML={{ __html: content }} />
      ) : <>
        <p className="mb-12 text-center text-sm uppercase tracking-[.1em]">{subtitle}</p>
      <div className="mx-auto grid max-w-[1920px] gap-8 px-5 md:gap-12 md:px-[3.125%]">
        {sections.map(({ heading, description, image, alt }, index) => (
          <section key={index} className="grid items-center md:grid-cols-2">
            <div className={`aspect-[45/31] overflow-hidden bg-gradient-to-br from-[#e8dbc6] to-[#b19873] ${index % 2 ? 'md:order-2' : ''}`}>
              {isAboutImage(image) && <img src={image} alt={alt} loading={index === 0 ? 'eager' : 'lazy'} className="h-full w-full object-cover" />}
            </div>
            <div className="px-2 py-8 md:px-[11%] md:py-12">
              <h2 className="text-lg font-medium uppercase tracking-[.1em]">{heading}</h2>
              <p className="mt-5 max-w-[65ch] whitespace-pre-line text-sm leading-6">{description}</p>
            </div>
          </section>
        ))}
      </div>
      <div className="px-5 pb-12 pt-12 text-center md:pt-24">
        <Link href={generateStoreUrl(productsRoute, store)} className="inline-block rounded bg-[#cfb354] px-7 py-3 text-xs font-semibold uppercase tracking-[.16em] text-[#171611]">
          {shopLabel}
        </Link>
      </div>
      </>}
    </main>
  );
}
