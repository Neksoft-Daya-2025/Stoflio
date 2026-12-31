import { Link } from '@inertiajs/react';
import { PageTemplate } from '@/components/page-template';
export default function BusinessRecord({record}:any){return <PageTemplate title={`${record.label} · original #${record.source_id}`} url={`/business-records/${record.id}`} backUrl={`/business-records?table=${record.table}`}>
 <p>Preserved original record. Fields retain their original names; source references use original IDs.</p>
 {record.native_url&&<Link href={record.native_url} className="underline">Open native Stoflio record</Link>}
 <dl className="rounded border divide-y">{Object.entries(record.payload).map(([name,value])=><div key={name} className="grid gap-2 p-4 md:grid-cols-[220px_minmax(0,1fr)]"><dt className="font-medium break-words">{name}</dt><dd className="whitespace-pre-wrap break-words min-w-0">{typeof value==='object'?JSON.stringify(value,null,2):String(value??'—')}</dd></div>)}</dl>
 </PageTemplate>;}
