import { useEffect, useRef, useState, type RefObject } from 'react';

/** Use the exact server-rendered PDF template for the on-screen invoice. */
export default function InvoicePreview({ html, number, frame }: { html: string; number: string; frame: RefObject<HTMLIFrameElement | null> }) {
    const viewport = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(794);
    const [height, setHeight] = useState(1123);
    // Keep the same A4 layout as the PDF, fitting the whole sheet to the available width.
    // Reflowing the invoice into mobile columns changes the original stationery.
    useEffect(() => {
        const element = viewport.current;
        if (!element) return;
        const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    const scale = width / 794;
    return (
        <section className="space-y-4">
            <div ref={viewport} className="relative w-full overflow-hidden rounded border bg-white" style={{ height: height * scale }}>
                <iframe
                    ref={frame}
                    title={`Factuur ${number}`}
                    srcDoc={html}
                    sandbox="allow-same-origin allow-modals"
                    className="absolute top-0 left-0 border-0 bg-white"
                    style={{ width: 794, height, transform: `scale(${scale})`, transformOrigin: 'top left' }}
                    onLoad={() => {
                        const el = frame.current;
                        if (el?.contentDocument) setHeight(Math.max(1123, el.contentDocument.body.scrollHeight + 56));
                    }}
                />
            </div>
        </section>
    );
}
