import { useForm, Link, usePage } from '@inertiajs/react';
import { PageTemplate } from '@/components/page-template';
const title=(v:string)=>v.replaceAll('-',' ').replace(/\b\w/g,c=>c.toUpperCase());
export default function BusinessAction({action,choices,products}:any){
 const { url }=usePage();
 const requestedInvoice=new URLSearchParams(url.split('?')[1]||'').get('invoice_id');
 const selectedInvoice=action==='invoice-payment' ? choices.invoice.find((invoice:any)=>String(invoice.id)===requestedInvoice) : null;
 const f=useForm<any>({request_id:crypto.randomUUID(),invoice_id:selectedInvoice ? String(selectedInvoice.id) : '',amount:'',method:'bank_transfer',name:'',company_name:'',contact_person:'',email:'',phone:'',billing_address:'',vat_number:'',notes:'',supplier_id:'',product_id:'',variant_name:'',quantity:1,unit_cost:'0.00',reference:'',supplier_invoice_number:'',received_at:new Date().toISOString().slice(0,10),purchase_id:'',reason:'',refund_method:'bank_transfer',returned_at:new Date().toISOString().slice(0,10),note:'',entry_date:new Date().toISOString().slice(0,10),description:'',lines:[{account_id:'',debit:'0',credit:'0',memo:''},{account_id:'',debit:'0',credit:'0',memo:''}],opening_amount:'0.00',register_id:'',closing_amount:'0.00'});
 const input=(key:string,label:string,type='text')=><label className="grid gap-2" key={key}>{label}<input type={type} className="rounded border p-3 bg-background w-full" value={f.data[key]} onChange={e=>f.setData(key,e.target.value)}/></label>;
 const select=(key:string,label:string,items:any[])=><label className="grid gap-2" key={key}>{label}<select className="rounded border p-3 bg-background w-full" value={f.data[key]} onChange={e=>{f.setData(key,e.target.value);if(key==='product_id')f.setData('variant_name','');}}><option value="">Choose…</option>{items.map(i=><option key={i.id} value={i.id}>{i.label||i.name}</option>)}</select></label>;
 const product=products.find((p:any)=>String(p.id)===String(f.data.product_id));
 return <PageTemplate title={title(action)} url={`/business-actions/${action}`} backUrl="/business/invoice"><form className="max-w-3xl space-y-5 rounded border p-5" onSubmit={e=>{e.preventDefault();f.post(`/business-actions/${action}`);}}>
 {action==='invoice-payment'&&<>{select('invoice_id','Invoice',choices.invoice)}{input('amount','Amount actually received (EUR)')}{select('method','Payment method',['cash','card','bank_transfer'].map(v=>({id:v,label:title(v)})))}{input('received_at','Received date','date')}{input('reference','Payment reference')}<p className="text-sm">Record a payment already received. This updates the invoice and posts its accounting journal; it does not charge a card or initiate a bank transfer.</p></>}
 {action==='supplier'&&<>{input('name','Supplier name')}{input('company_name','Company name')}{input('contact_person','Contact person')}{input('email','Email','email')}{input('phone','Phone')}{input('billing_address','Billing address')}{input('vat_number','VAT number')}{input('notes','Notes')}</>}
 {(action==='purchase'||action==='stock-adjustment')&&<>
 {action==='purchase'&&select('supplier_id','Supplier',choices.supplier)}
 {select('product_id','Product',products)}
 {!!product?.variants.length&&select('variant_name','Colour / size',product.variants.map((v:string)=>({id:v,label:v})))}
 {product&&<p className="text-sm">Current total stock: {product.stock}. {action==='stock-adjustment'?'Use a negative quantity to remove stock.':'Receiving this purchase increases stock.'}</p>}
 {input('quantity',action==='purchase'?'Quantity received':'Stock adjustment quantity','number')}
 {action==='purchase'?<>{input('unit_cost','Unit cost (EUR)')}{input('reference','Reference')}{input('supplier_invoice_number','Supplier invoice number')}{input('received_at','Received date','date')}{input('notes','Notes')}<p className="text-sm">This records the purchase and stock receipt. Post its accounting journal separately when appropriate; it does not silently change the ledger.</p></>:input('note','Reason for adjustment')}
 </>}
 {action==='purchase-return'&&<>{select('purchase_id','Purchase',choices.purchase)}{input('quantity','Quantity returned','number')}{input('variant_name','Variant, if applicable')}{input('reason','Reason')}{select('refund_method','Refund method',['cash','bank_transfer','credit_note','other'].map(v=>({id:v,label:title(v)})))}{input('returned_at','Return date','date')}</>}
 {action==='journal'&&<>{input('entry_date','Entry date','date')}{input('reference','Reference')}{input('description','Description')}
 {f.data.lines.map((line:any,n:number)=><fieldset key={n} className="rounded border p-3 space-y-3"><legend>Line {n+1}</legend><label className="grid gap-2">Account<select className="border rounded p-3 bg-background" value={line.account_id} onChange={e=>f.setData('lines',f.data.lines.map((l:any,i:number)=>i===n?{...l,account_id:e.target.value}:l))}><option value="">Choose…</option>{choices.account.map((a:any)=><option key={a.id} value={a.id}>{a.label}</option>)}</select></label>{['debit','credit','memo'].map(k=><label className="grid gap-2" key={k}>{title(k)}<input className="border rounded p-3 bg-background" value={line[k]} onChange={e=>f.setData('lines',f.data.lines.map((l:any,i:number)=>i===n?{...l,[k]:e.target.value}:l))}/></label>)}</fieldset>)}
 <button type="button" className="border rounded px-4 py-2" onClick={()=>f.setData('lines',[...f.data.lines,{account_id:'',debit:'0',credit:'0',memo:''}])}>Add journal line</button><p className="text-sm">Debits and credits must balance exactly. Locked periods cannot be changed.</p></>}
 {action==='register-open'&&<>{input('opening_amount','Opening cash (EUR)')}{input('notes','Notes')}</>}
 {action==='register-close'&&<>{select('register_id','Open register',choices.register.filter((r:any)=>r.status==='open'))}{input('closing_amount','Counted closing cash (EUR)')}</>}
 {Object.entries(f.errors).map(([k,v])=><p role="alert" className="text-red-700" key={k}>{String(v)}</p>)}
 <button type="submit" disabled={f.processing} className="rounded bg-primary text-primary-foreground px-5 py-3 disabled:opacity-50">{f.processing?'Saving…':'Save record'}</button>
 </form></PageTemplate>;
}
