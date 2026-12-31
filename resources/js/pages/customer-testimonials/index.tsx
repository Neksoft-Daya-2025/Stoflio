import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Pencil, Plus, Trash2, ExternalLink } from 'lucide-react';
import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

type Story = { gallery:string[]; revision:string; outfit_url?:string|null; photo?:string|null; id:number; name:string; content:string; rating:number; enabled:boolean; sample:boolean };
const empty:Story = { gallery:[],revision:'', id:0, name:'', content:'', rating:5, enabled:false, sample:false };
const url = '/customer-testimonials';
const field = 'w-full rounded-lg border bg-background px-3 py-2 text-sm';
export default function Testimonials({items,editable,visible}:{items:Story[],editable:boolean,visible:boolean}) {
  const [draft,setDraft]=useState(empty);
  const [file,setFile]=useState<File|null>(null);
  const [remove,setRemove]=useState(false);
  const [preview,setPreview]=useState('');
  React.useEffect(()=>{
    if(!file){setPreview('');return}
    const src=URL.createObjectURL(file);setPreview(src);
    return ()=>URL.revokeObjectURL(src);
  },[file]);
  const image=preview || (!remove && draft.photo);
  type Pic={old?:number;file?:File;src:string}
  const [pics,setPics]=useState<Pic[]>([]);
  const urls=React.useRef<string[]>([]);
  const clean=()=>{urls.current.forEach(u=>URL.revokeObjectURL(u));urls.current=[]};
  React.useEffect(()=>clean,[]);
  function move(i:number,delta:number){
    const list=[...pics]; list.splice(i+delta,0,...list.splice(i,1));setPics(list)
  }
  const words = draft.content.match(/\S+/gu)?.length ?? 0;
  const [mode,setMode]=useState('');
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [error,setError]=useState('');
  const [search,setSearch]=useState('');
  const [filter,setFilter]=useState('all');
  const open=(action:string,item=empty)=>{setFile(null);setRemove(false);clean();setPics((item.gallery||[]).map((src,old)=>({old,src})));setDraft(item);setMode(action);setError('');setNotice('')};
  const rows=items.filter(x=>(filter==='all'||(filter==='enabled' ? x.enabled : !x.enabled)) &&
    (x.name+' '+x.content).toLowerCase().includes(search.trim().toLowerCase()));
  function submit(action:string,item:Story) {
    if(busy || (action==='edit' && words>1000))return;
    setBusy(true);setError('');setNotice('');
    router.post(url+(item.id?'/'+item.id:''), {
      ...(action==='edit'?{photo:file,remove_photo:remove,revision:item.revision,layout:JSON.stringify(pics.map(p=>p.old??-1)),uploads:pics.flatMap(p=>p.file?[p.file]:[])}:{}),
      _method: action==='delete'?'DELETE':item.id?'PUT':'POST',
      name:item.name,content:item.content,rating:item.rating,enabled:item.enabled,
    },{preserveScroll:true,onSuccess:()=>{setMode('');setNotice(action==='delete'?'Testimonial deleted.':'Changes saved.')},
      onError:errors=>setError(String(Object.values(errors)[0])),onFinish:()=>setBusy(false)});
  }
  return <PageTemplate title="Customer Testimonials" url={url}
    description="Bobby Suthar · Manage the Stories in style slider on your homepage."
    breadcrumbs={[{title:'Dashboard',href:'/dashboard'},{title:'Customer Testimonials'}]}
    actions={editable?[{label:'Add testimonial',icon:<Plus size={16}/>,onClick:()=>open('edit')}]:[]}>
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{items.length} total · {items.filter(x=>x.enabled).length} enabled · Samples appear only when no published testimonials or approved reviews are available.</p>
        <a className="inline-flex items-center gap-2 text-sm font-medium underline" target="_blank" rel="noopener noreferrer" href="/bobby-suthars-store#bobby-stories">View storefront <ExternalLink size={14}/></a>
      </div>
      {!visible&&<p className="rounded-lg bg-amber-50 p-3 text-amber-900">The slider is hidden in Store Content. Enable Customer testimonials there to display it.</p>}
      {notice&&<p role="status" className="text-emerald-700">{notice}</p>}
      {!mode&&error&&<p role="alert" className="text-red-600">{error}</p>}
      <div className="rounded-xl border bg-card">
        <div className="flex flex-wrap justify-between gap-3 border-b p-4">
          <input type="search" className={field+' max-w-sm'} aria-label="Search testimonials" placeholder="Search by name or quote" value={search} onChange={e=>setSearch(e.target.value)}/>
          <select className="rounded-lg border bg-background px-3 py-2 text-sm" aria-label="Status" value={filter} onChange={e=>setFilter(e.target.value)}>
            <option value="all">All statuses</option><option value="enabled">Enabled</option><option value="disabled">Disabled</option>
          </select>
        </div>
        {rows.map(x=><div key={x.id} className="flex flex-wrap items-center gap-4 border-b p-5 last:border-0">
          <div className="min-w-0 flex-1 basis-72">
            <div className="flex flex-wrap items-center gap-3">{x.outfit_url&&<img alt="Outfit" className="h-20 w-16 rounded-lg object-contain" src={x.outfit_url}/>}{x.photo&&<img className="h-10 w-10 rounded-full object-cover" src={x.photo} alt=""/>}<strong className="break-all">{x.name}</strong>
              <span className="text-amber-600" aria-label={x.rating+' out of 5'}>{'★'.repeat(x.rating)}</span>
              {x.sample&&<span className="rounded bg-muted px-2 py-1 text-xs">Sample</span>}
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-muted-foreground">{x.content}</p>
          </div>
          <div className="flex items-center gap-2">
            <button role="switch" aria-checked={x.enabled} aria-label={'Enable '+x.name} disabled={!editable||busy}
              onClick={()=>submit('toggle',{...x,enabled:!x.enabled})}
              className={'rounded-full px-3 py-1.5 text-xs font-medium '+(x.enabled?'bg-emerald-100 text-emerald-900':'bg-muted text-muted-foreground')}>{x.enabled?'Enabled':'Disabled'}</button>
            {editable&&<><Button variant="ghost" disabled={busy} size="icon" title="Edit" aria-label={'Edit '+x.name} onClick={()=>open('edit',x)}><Pencil size={16}/></Button>
            <Button variant="ghost" disabled={busy} size="icon" title="Delete" aria-label={'Delete '+x.name} onClick={()=>open('delete',x)}><Trash2 className="text-red-600" size={16}/></Button></>}
          </div>
        </div>)}
        {!rows.length&&<p className="p-8 text-center text-muted-foreground">{items.length?'No matching testimonials.':'No testimonials yet.'}</p>}
      </div>
    </div>
    <Dialog open={!!mode} onOpenChange={v=>{if(!busy&&!v)setMode('')}}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{mode==='delete'?'Delete testimonial?':draft.id?'Edit testimonial':'Add testimonial'}</DialogTitle>
          <DialogDescription>{mode==='delete'?'Remove the testimonial by '+draft.name+' permanently?':draft.sample?'This entry will keep its sample label.':'Only publish feedback you have permission to share.'}</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={e=>{e.preventDefault();submit(mode,draft)}}>
          {mode!=='delete'&&<>
            <div className="flex items-center gap-4 rounded-xl border p-3">
              {image?<img src={image} alt="Customer preview" className="h-16 w-16 shrink-0 rounded-full object-cover"/>:<span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-muted text-lg">{draft.name.trim().slice(0,1)||'+'}</span>}
              <div><strong className="text-sm">Profile photo (optional)</strong>
                <p className="text-xs text-muted-foreground">JPG, PNG or WebP · Max 3 MB · Square recommended</p>
                <div className="mt-2 flex flex-wrap gap-3 text-sm">
                  <input id="customer-photo" hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
                    const f=e.target.files?.[0];e.target.value='';if(!f)return;
                    if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>3145728){setError('Choose a JPG, PNG or WebP up to 3 MB.');return}
                    setError('');setRemove(false);setFile(f);
                  }}/>
                  <button type="button" disabled={busy} className="font-medium text-emerald-700" onClick={()=>document.getElementById('customer-photo')?.click()}>{image?'Replace photo':'Upload photo'}</button>
                  {image&&<button type="button" disabled={busy} className="text-red-600" onClick={()=>{setFile(null);setRemove(true);setError('')}}>Remove photo</button>}
                </div>
              </div>
            </div>
            <section className="space-y-3 rounded-xl border p-4">
              <div className="flex items-center justify-between"><strong className="text-sm">Outfit photos · {pics.length}/6</strong>
              <button type="button" disabled={busy||pics.length>=6} className="font-medium text-emerald-700 disabled:opacity-40" onClick={()=>document.getElementById('outfit-photos')?.click()}>+ Add photos</button></div>
              <p className="text-xs text-muted-foreground">Optional · JPG, PNG or WebP · 3 MB each. The first photo is the cover.</p>
              <input hidden id="outfit-photos" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e=>{
                const files=Array.from(e.target.files||[]);e.target.value='';
                if(pics.length+files.length>6)return setError('Choose up to six outfit photos in total.');
                if(files.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>3145728))return setError('Choose JPG, PNG or WebP files up to 3 MB each.');
                setError('');setPics([...pics,...files.map(file=>{const src=URL.createObjectURL(file);urls.current.push(src);return {src,file}})])
              }}/>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{pics.map((pic,i)=><div key={i} className="overflow-hidden rounded-lg border">
                <div className="relative bg-muted"><img className="h-32 w-full object-contain" src={pic.src} alt={'Outfit '+(i+1)}/>
                  {!i&&<span className="absolute left-1 top-1 rounded bg-black/70 px-2 py-1 text-xs text-white">Cover</span>}</div>
                <div className="flex justify-between p-1">
                <button type="button" disabled={!i||busy} aria-label={'Move photo '+(i+1)+' left'} className="p-1 disabled:opacity-25" onClick={()=>move(i,-1)}>←</button>
                <button type="button" disabled={busy} className="text-xs text-red-600" aria-label={'Remove photo '+(i+1)} onClick={()=>{setPics(pics.filter((_,j)=>i!==j));setError('')}}>Remove</button>
                <button type="button" disabled={i===pics.length-1||busy} aria-label={'Move photo '+(i+1)+' right'} className="p-1 disabled:opacity-25" onClick={()=>move(i,1)}>→</button></div></div>)}</div>
            </section>
            <label className="block text-sm">Customer name<input className={field} required maxLength={100} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
            <label className="block text-sm">Rating<select className={field} value={draft.rating} onChange={e=>setDraft({...draft,rating:Number(e.target.value)})}>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n} / 5</option>)}</select></label>
            <label className="block text-sm">Testimonial<textarea className={field} rows={5} required aria-invalid={words>1000} value={draft.content} onChange={e=>setDraft({...draft,content:e.target.value})}/><span className={words>1000?"text-red-600":"text-muted-foreground"}>{words.toLocaleString("en-US")} / 1,000 words {words>1000 && "· Shorten the testimonial to save."}</span></label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.enabled} onChange={e=>setDraft({...draft,enabled:e.target.checked})}/>Enable on homepage</label>
          </>}
          {error&&<p role="alert" className="text-red-600">{error}</p>}
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={busy} onClick={()=>setMode('')}>Cancel</Button><Button type="submit" disabled={busy || (mode!=="delete" && words>1000)} variant={mode==='delete'?'destructive':'default'}>{busy?'Saving…':mode==='delete'?'Delete':'Save testimonial'}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  </PageTemplate>
}
