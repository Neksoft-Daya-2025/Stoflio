const sections = [
  ['The Brand', 'Bobby Suthar is a fashion label with an eye for Indian occasionwear. Our aesthetic brings traditional ornament and contemporary silhouettes together.'],
  ['Our Story', 'The label takes its cues from the colours, textures and details of Indian dress. Each collection explores how those elements can feel at home in a modern wardrobe.'],
  ['The Details', 'Texture, proportion and colour shape the way an outfit feels. Discover the collection up close, from the silhouette to the finishing details.'],
  ['Dress for the Occasion', 'Explore the collection for festive gatherings, wedding celebrations and the occasions you want to dress up for.'],
];

export function readAboutContent(content: string, storeContent: any) {
  let saved;
  try {
    saved = JSON.parse(content);
  } catch {
    saved = null;
  }

  const slides = storeContent?.hero_slides?.slides;
  const images = Array.isArray(slides)
    ? slides.map(slide => slide?.desktop_image).filter(isAboutImage)
    : [];

  return {
    subtitle: text(saved?.subtitle, 'Indian occasionwear with a contemporary sensibility'),
    shopLabel: text(saved?.shopLabel, 'Back to Shop'),
    sections: sections.map(([heading, description], index) => {
      const row = saved?.sections?.[index];
      return {
        heading: text(row?.heading, heading),
        description: text(row?.description, description),
        image: text(row?.image, images[index] ?? ''),
        alt: text(row?.alt, ''),
      };
    }),
  };
}

function text(value: unknown, fallback: string) {
  return typeof value === 'string' ? value : fallback;
}

export function isAboutImage(value: unknown): value is string {
  if (typeof value !== 'string' || /[\\\s]/.test(value)) return false;
  return /^https?:\/\//i.test(value) || /^\/(?!\/)/.test(value);
}
