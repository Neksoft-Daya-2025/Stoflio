import HeritageFooter from './HeritageFooter';
import type { HeritageHomeProps } from './HeritageHome';
import './bobby-editorial.css';

export default function BobbyEditorialFooter({ store, content }: Pick<HeritageHomeProps, 'store' | 'content'>) {
    const footer = content.heritage_footer;
    const fields = footer && typeof footer === 'object' && !Array.isArray(footer) ? footer as Record<string, unknown> : {};
    return <div className="bobby-reference-home bobby-reference-footer"><HeritageFooter store={store} content={{ ...content, heritage_footer: { ...fields, heading_4: 'Stay in the Loop' } }} /></div>;
}
