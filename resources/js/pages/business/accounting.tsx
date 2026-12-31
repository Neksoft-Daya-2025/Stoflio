import RecordAction from './RecordAction';
import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Scale, Search, BookOpen, Plus } from 'lucide-react';
import { PageTemplate } from '@/components/page-template';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import BusinessNav from './BusinessNav';

type Account = { id: number; code: string; name: string; type: string; debit: string; credit: string; balance: string };
const money = (value: string | number) => new Intl.NumberFormat('en-NL', { style: 'currency', currency: 'EUR' }).format(Number(value));
const columns = 'xl:grid-cols-[5rem_minmax(0,1.8fr)_minmax(0,1fr)_7rem_7rem_7rem_5.5rem]';
export default function Accounting({ accounts, lineCount }: { accounts: Account[]; lineCount: number }) {
    const [search, setSearch] = useState('');
    const debit = accounts.reduce((sum, account) => sum + Number(account.debit), 0);
    const credit = accounts.reduce((sum, account) => sum + Number(account.credit), 0);
    const difference = debit - credit;
    const balanced = Math.abs(difference) < 0.005;
    const visible = accounts.filter(account => `${account.code} ${account.name} ${account.type}`.toLowerCase().includes(search.trim().toLowerCase()));
    return <PageTemplate title="Accounting" description="Review your trial balance, journal entries and account activity." url="/business-accounting" noPadding>
        <div className="min-w-0 space-y-5">
            <BusinessNav active="/business-accounting" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">{[['Total debit', money(debit)], ['Total credit', money(credit)], ['Difference', money(difference)]].map(([name, value]) => <section key={name} className={`min-w-0 rounded-xl border bg-card p-4 shadow-sm sm:p-5 ${name === 'Difference' ? 'col-span-2 sm:col-span-1' : ''}`}><h2 className="text-xs font-medium text-muted-foreground">{name}</h2><p className="mt-3 break-words text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">{value}</p>{name === 'Difference' && <Badge variant="outline" className={`mt-3 rounded-full ${balanced ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200'}`}>{balanced ? 'Balanced' : 'Review required'}</Badge>}</section>)}</div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" aria-label="Accounting actions"><Button asChild className="col-span-2 h-11 w-full gap-2 sm:w-auto"><Link href="/business-actions/journal"><Plus className="size-4" aria-hidden="true" />New journal entry</Link></Button>{[['Account ledger', '/business-ledger'], ['VAT & banking', '/business-finance'], ['Journal entries', '/business/journal'], ['Journal lines', '/business/journal-line'], ['Chart of accounts', '/business/account'], ['Posting events', '/business/accounting-event']].map(([name, href]) => <Button asChild variant="outline" key={href} className="h-11 w-full sm:w-auto"><Link href={href}>{name}</Link></Button>)}</div>
            <section className="min-w-0 overflow-hidden rounded-xl border bg-card shadow-sm" aria-label="Trial balance">
                <header className="flex flex-col gap-4 border-b px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between"><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-500/10"><Scale className="size-5 text-emerald-600" aria-hidden="true" /></span><div><h2 className="text-base font-semibold">Trial balance</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">{accounts.length} accounts · {lineCount} journal lines. Balances reflect the recorded journal entries.</p></div></div><div className="relative w-full lg:max-w-xs"><Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" aria-hidden="true" /><Input aria-label="Search accounts" placeholder="Search accounts…" value={search} onChange={event => setSearch(event.target.value)} className="h-10 pl-9" /></div></header>
                <div className={`hidden gap-4 border-b bg-muted/60 px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground xl:grid ${columns}`}>{['Code', 'Account', 'Type', 'Debit', 'Credit', 'Balance', 'Actions'].map((text, index) => <span key={text} className={index === 6 ? 'text-center' : index > 2 ? 'text-right' : ''}>{text}</span>)}</div>
                <div className="divide-y">{visible.map(account => <article key={account.id} className="px-4 py-3 transition-colors hover:bg-emerald-500/5 sm:px-6"><dl className={`grid min-w-0 grid-cols-2 items-center gap-x-4 gap-y-3 ${columns}`}>
                    <div><dt className="mb-1 text-[10px] uppercase text-muted-foreground xl:sr-only">Code</dt><dd className="font-mono text-xs font-medium">{account.code}</dd></div>
                    <div className="min-w-0"><dt className="sr-only">Account</dt><dd><Link href={`/business/account/${account.id}`} className="inline-flex items-center gap-1.5 break-words text-sm font-semibold text-emerald-800 dark:text-emerald-300 hover:underline">{account.name}</Link></dd></div>
                    <div><dt className="mb-1 text-[10px] uppercase text-muted-foreground xl:sr-only">Type</dt><dd className="break-words text-xs capitalize text-muted-foreground">{account.type?.replaceAll('_', ' ')}</dd></div>
                    {(['debit', 'credit', 'balance'] as const).map(key => <div key={key} className="xl:text-right"><dt className="mb-1 text-[10px] uppercase text-muted-foreground xl:sr-only">{key}</dt><dd className={`break-words text-sm tabular-nums ${key === 'balance' ? 'font-semibold' : ''}`}>{money(account[key])}</dd></div>)}
                    <div className="col-span-2 border-t border-dashed pt-2 xl:col-span-1 xl:border-0 xl:pt-0">
                        <dt className="sr-only">Actions</dt>
                        <dd className="flex justify-end gap-1.5 xl:justify-center">
                            <RecordAction href={`/business/account/${account.id}`} label={`View account ${account.code}`} />
                            <RecordAction ledger href={`/business-ledger?account=${account.id}`} label={`Open ledger for ${account.code}`} />
                        </dd>
                    </div>
                </dl></article>)}</div>
                {!visible.length && <div className="p-12 text-center"><BookOpen className="mx-auto mb-4 size-8 text-muted-foreground" aria-hidden="true" /><h3 className="font-medium">{search ? 'No matching accounts' : 'No accounts yet'}</h3><p className="mt-2 text-sm text-muted-foreground">{search ? 'Try another account name, code or type.' : 'Accounts will appear when your chart of accounts is set up.'}</p>{search && <Button variant="outline" className="mt-4" onClick={() => setSearch('')}>Clear search</Button>}</div>}
                <footer className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/20 px-5 py-4 sm:px-6"><p className="text-xs text-muted-foreground">Showing {visible.length} of {accounts.length} accounts</p><p className="text-xs text-muted-foreground">Summary totals include all accounts.</p></footer>
            </section>
        </div>
    </PageTemplate>;
}
