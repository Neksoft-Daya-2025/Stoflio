// Refresh the original theme wording while preserving later editorial changes.
const wording: Record<string, string> = {
    'VICKY FASHION / CLOTHING FOR INDEPENDENT RETAILERS': 'Vicky Fashion — A fresh perspective for independent boutiques',
    'Winter collections / Wholesale clothing for independent retailers': 'Vicky Fashion — A fresh perspective for independent boutiques',
    'VICKY FASHION / WINTER COLLECTION': 'THE WINTER EDIT / VICKY FASHION',
    'New Winter Collection': 'A season of\npossibility.',
    'Warmth, beautifully styled.': 'Warmth with\ncharacter.',
    'Winter, with elegance.': 'The art of\nwinter dressing.',
    'Ontdek onze nieuwe winterjassen. Warm, stijlvol en klaar voor het seizoen.': 'Een winterselectie met karakter. Ontdek stijlvolle jassen voor de volgende collectie van uw boetiek.',
    'Zachte details en een vrouwelijk silhouet. Ontdek jouw favoriete winterjas.': 'Zachte accenten en vrouwelijke silhouetten. Stel een onderscheidende wintercollectie samen voor uw klanten.',
    'Tijdloze zwarte mantels en zachte winterstijlen voor elke dag.': 'Van klassieke zwarte mantels tot moderne winterlooks: ontdek een veelzijdige selectie voor uw winkel.',
    'New Collection - Winter Layers': 'A Study in Layers',
    'New Collection - Statement Jackets': 'Outerwear with Character',
    'Explore Vicky Fashion’s collections and request a wholesale account for your fashion boutique or retail store.': 'Bring your boutique’s vision to life. Explore the Vicky Fashion collection and speak with our team about your next wholesale order.',
    'The Winter\nEdit.': 'A season of\npossibility.',
    'Discover the winter edit for independent boutiques. Thoughtful layers, effortless silhouettes.': 'Considered layers and expressive silhouettes. Discover a new direction for your boutique’s winter collection.',
    'WINTER SALE / VICKY FASHION': 'THE WINTER COLLECTION',
    'Explore Winter Collection': 'Discover the Winter Edit',
    'Layers to\nlive in.': 'Texture with\ncharacter.',
    'Refined textures and everyday pieces for your next collection.': 'Soft textures. Distinctive shapes. Build an everyday edit with a point of view.',
    'Considered.\nCollected.': 'Style with\na point of view.',
    'A new perspective on coordinated dressing, selected for your store.': 'Discover coordinated dressing and versatile pieces for a collection that feels distinctly yours.',
    'EXCLUSIVELY FOR RETAILERS': 'CURATED FOR YOUR BOUTIQUE',
    'The Winter Edit': 'A Study in Layers',
    'Considered layers. Timeless outerwear.': 'Discover expressive silhouettes and considered layers for the season ahead.',
    'Soft by Nature': 'The Texture Edit',
    'Soft textures. Effortless everyday layers.': 'Tactile knits and effortless layers, ready to shape your next edit.',
    'The Latest Edit': 'Fresh Perspectives',
    'New Arrivals': 'Fresh Perspectives',
    'Winter Sale': 'The Sale Edit',
    'New In': 'New Arrivals',
    'All Clothing': 'The Collection',
    'For Retailers': 'Retailer Services',
    'Buying for your boutique?': 'Your boutique. Your point of view.',
    'Let us help you plan your next clothing collection.': 'Tell us what makes your store distinctive. We’ll help you explore the collection and discuss styles, size packs and wholesale terms.',
    'Talk through collections, size packs and wholesale terms with our team.': 'Explore styles, size packs and wholesale terms with a team that understands boutique buying.',
    'Talk to the Wholesale Team': 'Let’s Talk Collections',
    'Talk to our wholesale team': 'Let’s Talk Collections',
    'Your next collection\nstarts with a conversation.': 'A distinctive collection.\nA shared conversation.',
    'For your store. For your customers.': 'A distinctive collection. A shared conversation.',
    'Tell us about your store and the pieces you are looking for. Discuss styles, size packs and wholesale terms with the Vicky Fashion team.': 'Bring your store’s vision to the conversation. Explore the pieces that suit your customers and plan your next wholesale order with Vicky Fashion.',
    'Explore the collection and manage orders through your retailer account. Contact the store to confirm wholesale terms, size packs and availability.': 'Explore the pieces that suit your store, then speak with our team about size packs, availability and wholesale terms.',
    'A COLLECTION. A CONVERSATION.': 'FOR STORES WITH A POINT OF VIEW',
    'Discuss Your Wholesale Order': 'Plan Your Next Collection',
    'Discuss your wholesale order': 'Plan Your Next Collection',
    'Your next collection starts here.': 'Make room for your next great find.',
    'Clothing collections for boutiques and independent retailers. Exclusively B2B.': 'A considered selection of wholesale fashion for independent boutiques. Discover pieces that bring character to your collection.',
    'Clothing collections for boutiques and independent retailers.': 'Wholesale fashion with a fresh perspective, selected for independent boutiques.',
    'Keep your collection current': 'Stay Ahead of the Edit',
    'Subscribe for collection news and new arrivals.': 'New arrivals, collection stories and fresh inspiration for your next buying edit.',
    'CURATED COLLECTIONS': 'A Considered Edit',
    'Explore clothing for your boutique.': 'Discover silhouettes and styles to shape your store’s next chapter.',
    'SIZE & STYLE OPTIONS': 'The Details Matter',
    'Review the details for each garment.': 'Explore garment details, colourways and size options before you choose.',
    'RETAILER ACCOUNTS': 'Your Buying Workspace',
    'Keep your orders in one place.': 'Keep your wholesale orders together in your retailer account.',
    'WHOLESALE CONVERSATIONS': 'Let’s Build Your Edit',
    'Discuss your next collection with us.': 'Speak with our team about styles, size packs and wholesale terms.',
};

export function refineVickyCopy<T>(store: { slug?: string }, content: T): T {
    if (store.slug !== 'vicky-fashion') return content;
    const visit = (value: unknown): unknown => {
        if (typeof value === 'string') return wording[value] ?? value;
        if (Array.isArray(value)) return value.map(visit);
        if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, ['alt_text', 'image_alt_text', 'desktop_image', 'mobile_image', 'image', 'destination_link', 'href', 'category_slug'].includes(key) ? entry : visit(entry)]));
        return value;
    };
    return visit(content) as T;
}
