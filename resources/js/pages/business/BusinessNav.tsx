import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';

export default function BusinessNav({ active }: { active: string }) {
    return <nav aria-label="Business navigation" className="flex flex-wrap gap-1 border-b pb-3">
        {[['Invoices', '/business/invoice'], ['Suppliers', '/business/supplier'], ['Purchases', '/business/purchase'], ['Stock history', '/business/stock-movement'], ['Accounting', '/business-accounting']].map(([name, href]) =>
            <Button key={href} asChild size="sm" variant={active === href ? 'secondary' : 'ghost'} className="h-10"><Link href={href} aria-current={active === href ? 'page' : undefined}>{name}</Link></Button>)}
    </nav>;
}
