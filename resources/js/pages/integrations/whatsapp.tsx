import { Head } from '@inertiajs/react'
import AppLayout from '@/layouts/app-layout'
import { Expand, Shrink } from 'lucide-react'
import { useLayoutEffect, useState, useRef } from 'react'

export default function WhatsApp({scope}:{scope:string}) {
 const [wide,setWide]=useState(false)
 const panel=useRef<HTMLElement>(null)
 useLayoutEffect(()=>{
   const el=panel.current!
   function fit(){el.style.height=Math.max(300,window.innerHeight-el.getBoundingClientRect().top- (wide?0:10))+'px'}
   function escape(e:KeyboardEvent){if(e.key==='Escape')setWide(false)}
   fit()
   window.addEventListener('resize',fit)
   window.addEventListener('keydown',escape)
   return ()=>{window.removeEventListener('resize',fit);window.removeEventListener('keydown',escape)}
 },[wide])
 return <AppLayout breadcrumbs={[{title:'Dashboard',href:route('dashboard')},{title:'WhatsApp',href:'/whatsapp'}]}>
 <Head title="WhatsApp"/>
 <section ref={panel} style={{display:'flex',flexDirection:'column',minWidth:0,background:'var(--background,#f8fafc)',...(wide?{position:'fixed',inset:0,zIndex:110,background:'#f6faf9'}:{margin:'0 clamp(6px,1vw,18px)'})}}>
 <div style={{display:'flex',alignItems:'center',justifyContent:'flex-end',minHeight:44,flexShrink:0,color:wide?'#113a32':undefined}}>
 <button type="button" onClick={()=>setWide(v=>!v)} aria-pressed={wide} style={{display:'flex',gap:7,alignItems:'center',fontSize:13,fontWeight:600,padding:'8px 12px',borderRadius:9,background:'#e1f5ed',color:'#056049',marginRight:wide?14:0}}>{wide?<Shrink size={16}/>:<Expand size={16}/>}{wide?'Exit full view':'Full view'}</button>
 </div>
 <iframe key={scope} src={'/wa-app/'+encodeURIComponent(scope)+'/'} title="WhatsApp workspace" style={{width:'100%',flex:'1 1 0',minHeight:0,background:'white',border:'1px solid #dce6e5',borderRadius:wide?0:14,boxShadow:'0 4px 16px #163c3808'}} allow="microphone; clipboard-write"/>
 </section></AppLayout>
}
