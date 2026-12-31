import { Link } from '@inertiajs/react';
import { Eye, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function RecordAction({ href, label, ledger = false }: { href: string; label: string; ledger?: boolean }) {
    const Icon = ledger ? BookOpen : Eye;
    const tone = ledger
        ? 'text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950'
        : 'text-sky-700 hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950';
    return <Button asChild size="icon" variant="outline" className={`size-11 shrink-0 rounded-lg shadow-none xl:size-9 ${tone}`}>
        <Link href={href} title={label} aria-label={label}><Icon className="size-4" aria-hidden="true" /></Link>
    </Button>;
}
