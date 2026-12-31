import MediaPicker from './MediaPicker';
import InputError from './input-error';
import ProductVideo, { youtubeId } from './store/ProductVideo';
import { Youtube } from 'lucide-react';

export default function ProductVideoField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
    const src = (value || '').trim();
    const youtube = youtubeId(src);
    const valid = youtube || /\.(mp4|webm)(?:[?#].*)?$/i.test(src);
    return <div className="grid gap-2 sm:col-span-2">
        <MediaPicker label="Product video (optional)" value={src} onChange={onChange} showPreview={false} mediaType="video" placeholder="Paste a YouTube link or browse videos" />
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Youtube size={18} color="#dc2626" aria-hidden="true" />
            <span>Paste a YouTube video or Shorts link, or upload an MP4 or WebM up to 200 MB.</span>
        </div>
        <InputError message={error || (src && !valid ? 'Enter a valid YouTube link or select an MP4 or WebM file.' : '')} />
        {valid && <div className="max-w-sm overflow-hidden rounded-lg border"><ProductVideo key={src} src={src} name="Preview" /></div>}
    </div>;
}
