export default function RunwayLookbook({ onError }: { onError: () => void }) {
    return (
        <iframe
            src="/runway-lookbook.html"
            title="STOFLIO interactive fashion runway"
            sandbox="allow-scripts"
            className="block h-[max(520px,calc(100svh-4rem))] w-full border-0"
            onError={onError}
        />
    );
}
